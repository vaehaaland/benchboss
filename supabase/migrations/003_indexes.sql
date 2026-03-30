-- Sessions: most common query — user's sessions in reverse-chrono order
CREATE INDEX idx_workout_sessions_user_date
  ON workout_sessions(user_id, started_at DESC);

CREATE INDEX idx_workout_sessions_type
  ON workout_sessions(user_id, session_type, started_at DESC);

-- Lift sets: PR detection and history queries
CREATE INDEX idx_lift_sets_exercise_user
  ON lift_sets(user_id, exercise_id, created_at DESC);

CREATE INDEX idx_lift_sets_session
  ON lift_sets(lift_session_id);

-- Personal records
CREATE INDEX idx_personal_records_user_exercise
  ON personal_records(user_id, exercise_id);

CREATE INDEX idx_personal_records_recent
  ON personal_records(user_id, achieved_at DESC);

-- Run logs
CREATE INDEX idx_run_logs_user_date
  ON run_logs(user_id, created_at DESC);

-- Coaching messages
CREATE INDEX idx_coaching_messages_conversation
  ON coaching_messages(conversation_id, created_at ASC);

-- Mobility logs
CREATE INDEX idx_mobility_logs_user_date
  ON mobility_logs(user_id, created_at DESC);

-- ============================================================
-- Volume aggregation RPC
-- Called by progressService to avoid pulling all sets to client
-- ============================================================
CREATE OR REPLACE FUNCTION get_volume_by_day(
  p_user_id UUID,
  p_since   TIMESTAMPTZ
)
RETURNS TABLE (
  day         DATE,
  session_type TEXT,
  total_volume NUMERIC
) LANGUAGE sql STABLE AS $$
  SELECT
    DATE(ws.started_at) AS day,
    ws.session_type,
    COALESCE(SUM(ls.weight_kg * ls.reps), 0) AS total_volume
  FROM workout_sessions ws
  LEFT JOIN lift_sessions lses ON lses.session_id = ws.id
  LEFT JOIN lift_sets ls ON ls.lift_session_id = lses.id AND NOT ls.is_warmup
  WHERE ws.user_id = p_user_id
    AND ws.started_at >= p_since
  GROUP BY DATE(ws.started_at), ws.session_type
  ORDER BY day ASC;
$$;

-- Run pace history for progress chart
CREATE OR REPLACE FUNCTION get_run_pace_history(
  p_user_id UUID,
  p_since   TIMESTAMPTZ
)
RETURNS TABLE (
  run_date          DATE,
  distance_km       NUMERIC,
  pace_secs_per_km  NUMERIC,
  duration_secs     INTEGER
) LANGUAGE sql STABLE AS $$
  SELECT
    DATE(ws.started_at)   AS run_date,
    rl.distance_meters / 1000.0 AS distance_km,
    rl.pace_secs_per_km,
    rl.duration_secs
  FROM run_logs rl
  JOIN workout_sessions ws ON ws.id = rl.session_id
  WHERE rl.user_id = p_user_id
    AND ws.started_at >= p_since
  ORDER BY ws.started_at ASC;
$$;
