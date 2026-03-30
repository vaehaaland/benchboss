import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { queryKeys } from '../constants/queryKeys'
import type { PersonalRecord } from '../types/workout'

export function usePersonalRecords() {
  return useQuery({
    queryKey: queryKeys.personalRecords.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('personal_records')
        .select('*, exercises(id, name, muscle_groups, equipment)')
        .order('achieved_at', { ascending: false })
      if (error) throw error
      return data as PersonalRecord[]
    },
  })
}

export function usePRsByExercise(exerciseId: string) {
  return useQuery({
    queryKey: queryKeys.personalRecords.byExercise(exerciseId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('personal_records')
        .select('*, exercises(id, name)')
        .eq('exercise_id', exerciseId)
        .order('reps', { ascending: true })
      if (error) throw error
      return data as PersonalRecord[]
    },
    enabled: !!exerciseId,
  })
}

// PRs achieved in last 24 hours — used for the dashboard banner
export function useRecentPRs(hours = 24) {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
  return useQuery({
    queryKey: queryKeys.personalRecords.recent(since),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('personal_records')
        .select('*, exercises(id, name)')
        .gte('achieved_at', since)
        .order('achieved_at', { ascending: false })
      if (error) throw error
      return data as PersonalRecord[]
    },
  })
}
