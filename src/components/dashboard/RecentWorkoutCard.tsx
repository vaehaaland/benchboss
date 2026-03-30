import React from 'react'
import { Pressable, View, Text, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import type { WorkoutSession } from '../../types/workout'
import { colors, spacing, typography } from '../../constants/theme'

interface Props {
  session: WorkoutSession
}

function formatDuration(startedAt: string, endedAt: string | null) {
  if (!endedAt) return '—'
  const mins = Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000)
  if (mins < 60) return `${mins}m`
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

function sessionSummary(session: WorkoutSession): string {
  if (session.session_type === 'run' && session.run_logs?.[0]) {
    const r = session.run_logs[0]
    const km = (r.distance_meters / 1000).toFixed(1)
    const paceMin = r.pace_secs_per_km ? Math.floor(r.pace_secs_per_km / 60) : 0
    const paceSec = r.pace_secs_per_km ? Math.round(r.pace_secs_per_km % 60) : 0
    return `${km}km · ${paceMin}:${paceSec.toString().padStart(2, '0')}/km`
  }
  if (session.session_type === 'lift' && session.lift_sessions?.[0]) {
    const sets = session.lift_sessions[0].lift_sets ?? []
    const exercises = [...new Set(sets.filter(s => !s.is_warmup).map(s => s.exercises?.name).filter(Boolean))]
    return exercises.slice(0, 3).join(', ') + (exercises.length > 3 ? '...' : '')
  }
  if (session.session_type === 'mobility' && session.mobility_logs?.[0]) {
    const mins = Math.round(session.mobility_logs[0].duration_secs / 60)
    return `${mins} min`
  }
  return ''
}

export function RecentWorkoutCard({ session }: Props) {
  const router = useRouter()
  const date = new Date(session.started_at)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const duration = formatDuration(session.started_at, session.ended_at)

  return (
    <Pressable onPress={() => router.push(`/history/${session.id}` as never)}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Badge
            label={session.session_type}
            variant={session.session_type === 'lift' ? 'lift' : session.session_type === 'run' ? 'run' : 'mobility'}
          />
          <Text style={styles.date}>{dateStr}</Text>
        </View>
        <Text style={styles.summary} numberOfLines={1}>
          {sessionSummary(session)}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.meta}>{duration}</Text>
          {session.perceived_effort && (
            <Text style={styles.meta}>RPE {session.perceived_effort}/10</Text>
          )}
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: { fontSize: typography.sm, color: colors.textSecondary },
  summary: {
    fontSize: typography.base,
    color: colors.textPrimary,
    fontWeight: typography.medium,
  },
  footer: { flexDirection: 'row', gap: spacing.md },
  meta: { fontSize: typography.sm, color: colors.textTertiary },
})
