// Mirrors the seed data in 004_seed_exercises.sql
// Used for local autocomplete before remote data loads

export const GLOBAL_EXERCISES = [
  // Lower body
  { name: 'Back Squat', muscle_groups: ['quads', 'glutes', 'hamstrings'], equipment: 'barbell' },
  { name: 'Front Squat', muscle_groups: ['quads', 'glutes'], equipment: 'barbell' },
  { name: 'Romanian Deadlift', muscle_groups: ['hamstrings', 'glutes', 'lower_back'], equipment: 'barbell' },
  { name: 'Trap Bar Deadlift', muscle_groups: ['hamstrings', 'glutes', 'quads'], equipment: 'trap_bar' },
  { name: 'Conventional Deadlift', muscle_groups: ['hamstrings', 'glutes', 'lower_back'], equipment: 'barbell' },
  { name: 'Hip Thrust', muscle_groups: ['glutes', 'hamstrings'], equipment: 'barbell' },
  { name: 'Bulgarian Split Squat', muscle_groups: ['quads', 'glutes'], equipment: 'dumbbell' },
  { name: 'Walking Lunges', muscle_groups: ['quads', 'glutes'], equipment: 'dumbbell' },
  { name: 'Leg Press', muscle_groups: ['quads', 'glutes'], equipment: 'machine' },
  { name: 'Nordic Curl', muscle_groups: ['hamstrings'], equipment: 'bodyweight' },
  { name: 'Calf Raise', muscle_groups: ['calves'], equipment: 'machine' },
  { name: 'Box Jump', muscle_groups: ['quads', 'glutes', 'calves'], equipment: 'bodyweight' },
  // Upper push
  { name: 'Bench Press', muscle_groups: ['chest', 'triceps', 'front_delt'], equipment: 'barbell' },
  { name: 'Incline DB Press', muscle_groups: ['upper_chest', 'triceps'], equipment: 'dumbbell' },
  { name: 'Overhead Press', muscle_groups: ['front_delt', 'triceps'], equipment: 'barbell' },
  { name: 'DB Shoulder Press', muscle_groups: ['front_delt', 'triceps'], equipment: 'dumbbell' },
  { name: 'Landmine Press', muscle_groups: ['front_delt', 'upper_chest'], equipment: 'barbell' },
  { name: 'Push-up', muscle_groups: ['chest', 'triceps'], equipment: 'bodyweight' },
  { name: 'Dips', muscle_groups: ['chest', 'triceps'], equipment: 'bodyweight' },
  { name: 'Lateral Raise', muscle_groups: ['side_delt'], equipment: 'dumbbell' },
  // Upper pull
  { name: 'Pull-up', muscle_groups: ['lats', 'biceps'], equipment: 'bodyweight' },
  { name: 'Chin-up', muscle_groups: ['lats', 'biceps'], equipment: 'bodyweight' },
  { name: 'Barbell Row', muscle_groups: ['lats', 'rhomboids', 'biceps'], equipment: 'barbell' },
  { name: 'Cable Row', muscle_groups: ['lats', 'rhomboids'], equipment: 'cable' },
  { name: 'DB Row', muscle_groups: ['lats', 'rhomboids'], equipment: 'dumbbell' },
  { name: 'Lat Pulldown', muscle_groups: ['lats', 'biceps'], equipment: 'cable' },
  { name: 'Face Pull', muscle_groups: ['rear_delt', 'rhomboids'], equipment: 'cable' },
  // Arms
  { name: 'Barbell Curl', muscle_groups: ['biceps'], equipment: 'barbell' },
  { name: 'DB Curl', muscle_groups: ['biceps'], equipment: 'dumbbell' },
  { name: 'Tricep Pushdown', muscle_groups: ['triceps'], equipment: 'cable' },
  { name: 'Skull Crusher', muscle_groups: ['triceps'], equipment: 'barbell' },
  // Core
  { name: 'Pallof Press', muscle_groups: ['core', 'obliques'], equipment: 'cable' },
  { name: 'Ab Wheel Rollout', muscle_groups: ['core'], equipment: 'wheel' },
  { name: 'Hanging Leg Raise', muscle_groups: ['core', 'hip_flexors'], equipment: 'bodyweight' },
  { name: 'Dead Bug', muscle_groups: ['core'], equipment: 'bodyweight' },
  { name: 'Plank', muscle_groups: ['core'], equipment: 'bodyweight' },
  { name: 'Copenhagen Plank', muscle_groups: ['adductors', 'core'], equipment: 'bodyweight' },
] as const

export const MOBILITY_MOVEMENTS = [
  // Hips
  'Pigeon Pose', '90/90 Hip Stretch', 'Lizard Lunge', 'Happy Baby', 'Couch Stretch',
  // Hamstrings
  'Forward Fold', 'Pyramid Pose', 'Supine Hamstring Stretch',
  // Thoracic
  'Cat-Cow', 'Thread the Needle', 'Open Book', 'Thoracic Extension on Roller',
  // Ankles/Calves
  'Downward Dog', 'Wall Ankle Stretch', 'Calf Stretch on Step',
  // Shoulders
  "Child's Pose", 'Cross-Body Shoulder Stretch', 'Wall Angels', 'Banded Shoulder Opener',
  // Full flow
  'Sun Salutation A', 'Warrior I', 'Warrior II', 'Low Lunge Flow',
] as const

export const FOCUS_AREAS = [
  'hips', 'hamstrings', 'quads', 'calves', 'ankles',
  'thoracic', 'lower_back', 'shoulders', 'chest',
  'full_body', 'recovery',
] as const
