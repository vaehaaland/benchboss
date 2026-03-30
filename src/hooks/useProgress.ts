import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { queryKeys } from '../constants/queryKeys'
import type { TimeRange, VolumeByDay, RunPaceEntry } from '../types/workout'

function sinceFromRange(range: TimeRange): string {
  const days = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }[range]
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}

export function useVolumeByDay(range: TimeRange) {
  const since = sinceFromRange(range)
  return useQuery({
    queryKey: queryKeys.progress.volume(range),
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_volume_by_day', {
        p_user_id: (await supabase.auth.getUser()).data.user!.id,
        p_since: since,
      })
      if (error) throw error
      return data as VolumeByDay[]
    },
  })
}

export function useRunPaceHistory(range: TimeRange) {
  const since = sinceFromRange(range)
  return useQuery({
    queryKey: queryKeys.progress.pace(range),
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_run_pace_history', {
        p_user_id: (await supabase.auth.getUser()).data.user!.id,
        p_since: since,
      })
      if (error) throw error
      return data as RunPaceEntry[]
    },
  })
}
