export type SessionType = 'run' | 'lift' | 'mobility'
export type Units = 'metric' | 'imperial'

export interface Profile {
  id: string
  display_name: string | null
  units: Units
  created_at: string
  updated_at: string
}

export interface WorkoutSession {
  id: string
  user_id: string
  session_type: SessionType
  started_at: string
  ended_at: string | null
  notes: string | null
  perceived_effort: number | null
  program_week_id: string | null
  created_at: string
  // Joined
  run_logs?: RunLog[]
  lift_sessions?: LiftSession[]
  mobility_logs?: MobilityLog[]
}

export interface RunLog {
  id: string
  session_id: string
  user_id: string
  distance_meters: number
  duration_secs: number
  pace_secs_per_km: number | null
  elevation_gain_m: number | null
  route_name: string | null
  created_at: string
}

export interface Exercise {
  id: string
  user_id: string | null
  name: string
  muscle_groups: string[] | null
  equipment: string | null
  is_bilateral: boolean
  created_at: string
}

export interface LiftSession {
  id: string
  session_id: string
  user_id: string
  created_at: string
  lift_sets?: LiftSet[]
}

export interface LiftSet {
  id: string
  lift_session_id: string
  user_id: string
  exercise_id: string
  set_number: number
  reps: number | null
  weight_kg: number | null
  duration_secs: number | null
  rpe: number | null
  is_warmup: boolean
  superset_group_id: string | null
  created_at: string
  // Joined
  exercises?: Exercise
}

export interface PersonalRecord {
  id: string
  user_id: string
  exercise_id: string
  weight_kg: number
  reps: number
  achieved_at: string
  lift_set_id: string | null
  created_at: string
  // Joined
  exercises?: Exercise
}

export interface MobilityLog {
  id: string
  session_id: string
  user_id: string
  duration_secs: number
  focus_areas: string[] | null
  movements: MobilityMovement[] | null
  created_at: string
}

export interface MobilityMovement {
  name: string
  duration_secs?: number
  reps?: number
}

// ── Draft types for in-progress workouts ──────────────────────

export interface RunDraft {
  distance_meters: number
  duration_secs: number
  elevation_gain_m: number | null
  route_name: string | null
}

export interface SetDraft {
  id: string // client-side temp id
  exercise_id: string
  exercise_name: string
  set_number: number
  reps: number | null
  weight_kg: number | null
  rpe: number | null
  is_warmup: boolean
  superset_group_id: string | null
}

export interface LiftDraft {
  sets: SetDraft[]
}

export interface MobilityDraft {
  duration_secs: number
  focus_areas: string[]
  movements: MobilityMovement[]
}

export type WorkoutDraft = RunDraft | LiftDraft | MobilityDraft

// ── Progress types ─────────────────────────────────────────────

export interface VolumeByDay {
  day: string // ISO date string
  session_type: SessionType
  total_volume: number
}

export interface RunPaceEntry {
  run_date: string
  distance_km: number
  pace_secs_per_km: number
  duration_secs: number
}

export type TimeRange = '7d' | '30d' | '90d' | '1y'
