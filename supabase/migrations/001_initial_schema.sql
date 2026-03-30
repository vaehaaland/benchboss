-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name  TEXT,
  units         TEXT NOT NULL DEFAULT 'metric' CHECK (units IN ('imperial', 'metric')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- TRAINING PROGRAMS (Phase 2, defined first to allow FK)
-- ============================================================
CREATE TABLE training_programs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  description     TEXT,
  duration_weeks  SMALLINT,
  goal            TEXT CHECK (goal IN ('strength', 'endurance', 'hybrid', 'cut', 'build')),
  is_active       BOOLEAN NOT NULL DEFAULT false,
  starts_at       DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE program_weeks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id      UUID NOT NULL REFERENCES training_programs(id) ON DELETE CASCADE,
  week_number     SMALLINT NOT NULL,
  theme           TEXT CHECK (theme IN ('accumulation', 'intensification', 'peak', 'deload')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE program_days (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id         UUID NOT NULL REFERENCES program_weeks(id) ON DELETE CASCADE,
  day_of_week     SMALLINT CHECK (day_of_week BETWEEN 0 AND 6),
  session_type    TEXT CHECK (session_type IN ('run', 'lift', 'mobility', 'rest')),
  template        JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- WORKOUT SESSIONS (parent for all activity types)
-- ============================================================
CREATE TABLE workout_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  session_type      TEXT NOT NULL CHECK (session_type IN ('run', 'lift', 'mobility')),
  started_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at          TIMESTAMPTZ,
  notes             TEXT,
  perceived_effort  SMALLINT CHECK (perceived_effort BETWEEN 1 AND 10),
  program_week_id   UUID REFERENCES program_weeks(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- RUN LOGS
-- ============================================================
CREATE TABLE run_logs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  distance_meters     NUMERIC(10,2) NOT NULL,
  duration_secs       INTEGER NOT NULL,
  pace_secs_per_km    NUMERIC(8,2) GENERATED ALWAYS AS
                        (duration_secs / NULLIF(distance_meters / 1000.0, 0)) STORED,
  elevation_gain_m    NUMERIC(8,2),
  route_name          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- EXERCISES (global library + user-custom)
-- ============================================================
CREATE TABLE exercises (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  muscle_groups   TEXT[],
  equipment       TEXT,
  is_bilateral    BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

-- ============================================================
-- LIFT SESSIONS & SETS
-- ============================================================
CREATE TABLE lift_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE lift_sets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lift_session_id   UUID NOT NULL REFERENCES lift_sessions(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  exercise_id       UUID NOT NULL REFERENCES exercises(id),
  set_number        SMALLINT NOT NULL,
  reps              SMALLINT,
  weight_kg         NUMERIC(8,3),
  duration_secs     INTEGER,
  rpe               NUMERIC(3,1) CHECK (rpe BETWEEN 1 AND 10),
  is_warmup         BOOLEAN NOT NULL DEFAULT false,
  superset_group_id UUID,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- PERSONAL RECORDS
-- ============================================================
CREATE TABLE personal_records (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  exercise_id   UUID NOT NULL REFERENCES exercises(id),
  weight_kg     NUMERIC(8,3) NOT NULL,
  reps          SMALLINT NOT NULL,
  achieved_at   TIMESTAMPTZ NOT NULL,
  lift_set_id   UUID REFERENCES lift_sets(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, exercise_id, reps)
);

-- PR auto-detection trigger
CREATE OR REPLACE FUNCTION check_and_update_pr()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  existing_weight NUMERIC;
BEGIN
  IF NEW.weight_kg IS NULL OR NEW.reps IS NULL OR NEW.is_warmup THEN
    RETURN NEW;
  END IF;

  SELECT weight_kg INTO existing_weight
  FROM personal_records
  WHERE user_id = NEW.user_id
    AND exercise_id = NEW.exercise_id
    AND reps = NEW.reps;

  IF existing_weight IS NULL OR NEW.weight_kg > existing_weight THEN
    INSERT INTO personal_records (user_id, exercise_id, weight_kg, reps, achieved_at, lift_set_id)
    VALUES (NEW.user_id, NEW.exercise_id, NEW.weight_kg, NEW.reps, now(), NEW.id)
    ON CONFLICT (user_id, exercise_id, reps)
    DO UPDATE SET
      weight_kg   = EXCLUDED.weight_kg,
      achieved_at = EXCLUDED.achieved_at,
      lift_set_id = EXCLUDED.lift_set_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER lift_set_pr_check
  AFTER INSERT ON lift_sets
  FOR EACH ROW EXECUTE FUNCTION check_and_update_pr();

-- ============================================================
-- MOBILITY LOGS
-- ============================================================
CREATE TABLE mobility_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  duration_secs   INTEGER NOT NULL,
  focus_areas     TEXT[],
  movements       JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- AI COACHING
-- ============================================================
CREATE TABLE coaching_conversations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE coaching_messages (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id     UUID NOT NULL REFERENCES coaching_conversations(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role                TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content             TEXT NOT NULL,
  cache_read_tokens   INTEGER,
  cache_write_tokens  INTEGER,
  input_tokens        INTEGER,
  output_tokens       INTEGER,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
