-- Enable RLS on all user-owned tables
ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE run_logs               ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises              ENABLE ROW LEVEL SECURITY;
ALTER TABLE lift_sessions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE lift_sets              ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_records       ENABLE ROW LEVEL SECURITY;
ALTER TABLE mobility_logs          ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_messages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_programs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_weeks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_days           ENABLE ROW LEVEL SECURITY;

-- Profiles: own row only
CREATE POLICY "profiles_self_select" ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "profiles_self_insert" ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_self_update" ON profiles FOR UPDATE USING (id = auth.uid());

-- Generic own-data helper macro applied to each table
-- workout_sessions
CREATE POLICY "own_data" ON workout_sessions
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- run_logs
CREATE POLICY "own_data" ON run_logs
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- lift_sessions
CREATE POLICY "own_data" ON lift_sessions
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- lift_sets
CREATE POLICY "own_data" ON lift_sets
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- personal_records
CREATE POLICY "own_data" ON personal_records
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- mobility_logs
CREATE POLICY "own_data" ON mobility_logs
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- coaching_conversations
CREATE POLICY "own_data" ON coaching_conversations
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- coaching_messages
CREATE POLICY "own_data" ON coaching_messages
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- training_programs
CREATE POLICY "own_data" ON training_programs
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- program_weeks (access through program ownership)
CREATE POLICY "own_data" ON program_weeks
  USING (program_id IN (
    SELECT id FROM training_programs WHERE user_id = auth.uid()
  ));

-- program_days (access through program_week → program ownership)
CREATE POLICY "own_data" ON program_days
  USING (week_id IN (
    SELECT pw.id FROM program_weeks pw
    JOIN training_programs tp ON pw.program_id = tp.id
    WHERE tp.user_id = auth.uid()
  ));

-- Exercises: own + global (user_id IS NULL = seeded library)
CREATE POLICY "exercises_read" ON exercises FOR SELECT
  USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "exercises_insert" ON exercises FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "exercises_update" ON exercises FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "exercises_delete" ON exercises FOR DELETE
  USING (user_id = auth.uid());
