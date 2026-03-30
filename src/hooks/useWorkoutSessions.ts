import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { queryKeys } from '../constants/queryKeys'
import type { SessionType, WorkoutSession } from '../types/workout'

const SESSION_WITH_DETAILS = `
  id, user_id, session_type, started_at, ended_at, notes, perceived_effort, created_at,
  run_logs(id, distance_meters, duration_secs, pace_secs_per_km, elevation_gain_m, route_name),
  lift_sessions(
    id,
    lift_sets(id, exercise_id, set_number, reps, weight_kg, rpe, is_warmup, superset_group_id, exercises(id, name, muscle_groups, equipment))
  ),
  mobility_logs(id, duration_secs, focus_areas, movements)
` as const

export function useRecentSessions(limit = 10) {
  return useQuery({
    queryKey: queryKeys.sessions.recent(limit),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workout_sessions')
        .select(SESSION_WITH_DETAILS)
        .order('started_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return data as WorkoutSession[]
    },
  })
}

const PAGE_SIZE = 20

export function useSessionsInfinite(type?: SessionType) {
  return useInfiniteQuery({
    queryKey: queryKeys.sessions.list({ type }),
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('workout_sessions')
        .select(SESSION_WITH_DETAILS)
        .order('started_at', { ascending: false })
        .range(pageParam * PAGE_SIZE, (pageParam + 1) * PAGE_SIZE - 1)

      if (type) query = query.eq('session_type', type)

      const { data, error } = await query
      if (error) throw error
      return data as WorkoutSession[]
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === PAGE_SIZE ? pages.length : undefined,
  })
}

export function useSession(id: string) {
  return useQuery({
    queryKey: queryKeys.sessions.detail(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workout_sessions')
        .select(SESSION_WITH_DETAILS)
        .eq('id', id)
        .single()
      if (error) throw error
      return data as WorkoutSession
    },
    enabled: !!id,
  })
}
