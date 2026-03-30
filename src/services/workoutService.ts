import { supabase } from '../lib/supabase'
import type { RunDraft, LiftDraft, MobilityDraft, SessionType } from '../types/workout'

interface SessionMeta {
  sessionType: SessionType
  startedAt: string
  notes: string
  perceivedEffort: number | null
}

export const workoutService = {
  async saveRunSession(meta: SessionMeta, run: RunDraft) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // 1. Insert parent session
    const { data: session, error: sessionErr } = await supabase
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        session_type: 'run',
        started_at: meta.startedAt,
        ended_at: new Date().toISOString(),
        notes: meta.notes || null,
        perceived_effort: meta.perceivedEffort,
      })
      .select()
      .single()
    if (sessionErr) throw sessionErr

    // 2. Insert run log
    const { error: runErr } = await supabase.from('run_logs').insert({
      session_id: session.id,
      user_id: user.id,
      distance_meters: run.distance_meters,
      duration_secs: run.duration_secs,
      elevation_gain_m: run.elevation_gain_m,
      route_name: run.route_name,
    })
    if (runErr) throw runErr

    return session.id
  },

  async saveLiftSession(meta: SessionMeta, lift: LiftDraft) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    if (lift.sets.length === 0) throw new Error('No sets to save')

    // 1. Parent session
    const { data: session, error: sessionErr } = await supabase
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        session_type: 'lift',
        started_at: meta.startedAt,
        ended_at: new Date().toISOString(),
        notes: meta.notes || null,
        perceived_effort: meta.perceivedEffort,
      })
      .select()
      .single()
    if (sessionErr) throw sessionErr

    // 2. Lift session
    const { data: liftSession, error: liftErr } = await supabase
      .from('lift_sessions')
      .insert({ session_id: session.id, user_id: user.id })
      .select()
      .single()
    if (liftErr) throw liftErr

    // 3. All sets in one insert (trigger handles PR detection per-row)
    const setRows = lift.sets.map(s => ({
      lift_session_id: liftSession.id,
      user_id: user.id,
      exercise_id: s.exercise_id,
      set_number: s.set_number,
      reps: s.reps,
      weight_kg: s.weight_kg,
      rpe: s.rpe,
      is_warmup: s.is_warmup,
      superset_group_id: s.superset_group_id,
    }))

    const { error: setsErr } = await supabase.from('lift_sets').insert(setRows)
    if (setsErr) throw setsErr

    return session.id
  },

  async saveMobilitySession(meta: SessionMeta, mobility: MobilityDraft) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // 1. Parent session
    const { data: session, error: sessionErr } = await supabase
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        session_type: 'mobility',
        started_at: meta.startedAt,
        ended_at: new Date().toISOString(),
        notes: meta.notes || null,
        perceived_effort: meta.perceivedEffort,
      })
      .select()
      .single()
    if (sessionErr) throw sessionErr

    // 2. Mobility log
    const { error: mobErr } = await supabase.from('mobility_logs').insert({
      session_id: session.id,
      user_id: user.id,
      duration_secs: mobility.duration_secs,
      focus_areas: mobility.focus_areas,
      movements: mobility.movements,
    })
    if (mobErr) throw mobErr

    return session.id
  },

  async deleteSession(sessionId: string) {
    // Cascades to run_logs, lift_sessions (and lift_sets), mobility_logs
    const { error } = await supabase
      .from('workout_sessions')
      .delete()
      .eq('id', sessionId)
    if (error) throw error
  },

  async ensureExerciseExists(name: string): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Check if exercise exists (global or user-owned)
    const { data: existing } = await supabase
      .from('exercises')
      .select('id')
      .ilike('name', name)
      .or(`user_id.is.null,user_id.eq.${user.id}`)
      .limit(1)
      .single()

    if (existing) return existing.id

    // Create user-owned exercise
    const { data: created, error } = await supabase
      .from('exercises')
      .insert({ user_id: user.id, name })
      .select('id')
      .single()
    if (error) throw error
    return created.id
  },
}
