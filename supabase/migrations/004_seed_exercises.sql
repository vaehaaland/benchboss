-- Global exercise library (user_id IS NULL = available to all users)
-- Lower body
INSERT INTO exercises (name, muscle_groups, equipment, is_bilateral) VALUES
  ('Back Squat',              ARRAY['quads','glutes','hamstrings'],     'barbell',    true),
  ('Front Squat',             ARRAY['quads','glutes'],                   'barbell',    true),
  ('Romanian Deadlift',       ARRAY['hamstrings','glutes','lower_back'], 'barbell',    true),
  ('Trap Bar Deadlift',       ARRAY['hamstrings','glutes','quads'],      'trap_bar',   true),
  ('Conventional Deadlift',   ARRAY['hamstrings','glutes','lower_back'], 'barbell',    true),
  ('Hip Thrust',              ARRAY['glutes','hamstrings'],              'barbell',    true),
  ('Bulgarian Split Squat',   ARRAY['quads','glutes'],                   'dumbbell',   false),
  ('Walking Lunges',          ARRAY['quads','glutes'],                   'dumbbell',   false),
  ('Leg Press',               ARRAY['quads','glutes'],                   'machine',    true),
  ('Nordic Curl',             ARRAY['hamstrings'],                       'bodyweight', true),
  ('Calf Raise',              ARRAY['calves'],                           'machine',    true),
  ('Box Jump',                ARRAY['quads','glutes','calves'],          'bodyweight', true),
-- Upper body push
  ('Bench Press',             ARRAY['chest','triceps','front_delt'],     'barbell',    true),
  ('Incline DB Press',        ARRAY['upper_chest','triceps'],            'dumbbell',   true),
  ('Overhead Press',          ARRAY['front_delt','triceps'],             'barbell',    true),
  ('DB Shoulder Press',       ARRAY['front_delt','triceps'],             'dumbbell',   true),
  ('Landmine Press',          ARRAY['front_delt','upper_chest'],         'barbell',    false),
  ('Push-up',                 ARRAY['chest','triceps'],                  'bodyweight', true),
  ('Dips',                    ARRAY['chest','triceps'],                  'bodyweight', true),
  ('Lateral Raise',           ARRAY['side_delt'],                        'dumbbell',   true),
-- Upper body pull
  ('Pull-up',                 ARRAY['lats','biceps'],                    'bodyweight', true),
  ('Chin-up',                 ARRAY['lats','biceps'],                    'bodyweight', true),
  ('Barbell Row',             ARRAY['lats','rhomboids','biceps'],        'barbell',    true),
  ('Cable Row',               ARRAY['lats','rhomboids'],                 'cable',      true),
  ('DB Row',                  ARRAY['lats','rhomboids'],                 'dumbbell',   false),
  ('Lat Pulldown',            ARRAY['lats','biceps'],                    'cable',      true),
  ('Face Pull',               ARRAY['rear_delt','rhomboids'],            'cable',      true),
-- Arms
  ('Barbell Curl',            ARRAY['biceps'],                           'barbell',    true),
  ('DB Curl',                 ARRAY['biceps'],                           'dumbbell',   true),
  ('Tricep Pushdown',         ARRAY['triceps'],                          'cable',      true),
  ('Skull Crusher',           ARRAY['triceps'],                          'barbell',    true),
-- Core
  ('Pallof Press',            ARRAY['core','obliques'],                  'cable',      false),
  ('Ab Wheel Rollout',        ARRAY['core'],                             'wheel',      true),
  ('Hanging Leg Raise',       ARRAY['core','hip_flexors'],               'bodyweight', true),
  ('Dead Bug',                ARRAY['core'],                             'bodyweight', true),
  ('Plank',                   ARRAY['core'],                             'bodyweight', true),
  ('Copenhagen Plank',        ARRAY['adductors','core'],                 'bodyweight', false)
ON CONFLICT DO NOTHING;
