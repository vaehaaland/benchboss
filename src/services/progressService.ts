import { supabase } from '../lib/supabase'
import type { TimeRange } from '../types/workout'

export function timeRangeToSince(range: TimeRange): string {
  const days = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }[range]
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}

export const progressService = {
  async getVolumeByDay(range: TimeRange) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase.rpc('get_volume_by_day', {
      p_user_id: user.id,
      p_since: timeRangeToSince(range),
    })
    if (error) throw error
    return data
  },

  async getRunPaceHistory(range: TimeRange) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase.rpc('get_run_pace_history', {
      p_user_id: user.id,
      p_since: timeRangeToSince(range),
    })
    if (error) throw error
    return data
  },
}
