import React from 'react'
import { Pressable, View, Text, StyleSheet } from 'react-native'
import { Badge } from '../ui/Badge'
import type { WorkoutSession } from '../../types/workout'
import { colors, spacing, typography } from '../../constants/theme'

interface Props {
  session: WorkoutSession
  onPress: () => void
}

function sessionMeta(session: WorkoutSession): string {
  if (session.session_type === 'run' && session.run_logs?.[0]) {
    const r = session.run_logs[0]
    const km = (r.distance_meters / 1000).toFixed(1)
    return `${km} km`
  }
  if (session.session_type === 'lift' && session.lift_sessions?.[0]) {
    const sets = session.lift_sessions[0].lift_sets ?? []
    const working = sets.filter(s => !s.is_warmup)
    const exercises = [...new Set(working.map(s => s.exercises?.name).filter(Boolean))]
    return `${exercises.length} exercise${exercises.length !== 1 ? 's' : ''} · ${working.length} sets`
  }
  if (session.session_type === 'mobility' && session.mobility_logs?.[0]) {
    return `${Math.round(session.mobility_logs[0].duration_secs / 60)} min`
  }
  return ''
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  })
}

export function SessionListItem({ session, onPress }: Props) {
  return (
    <Pressable style={({ pressed }) => [styles.item, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.left}>
        <Badge
          label={session.session_type}
          variant={session.session_type === 'lift' ? 'lift' : session.session_type === 'run' ? 'run' : 'mobility'}
        />
        <Text style={styles.meta}>{sessionMeta(session)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.date}>{formatDate(session.started_at)}</Text>
        {session.perceived_effort && (
          <Text style={styles.rpe}>RPE {session.perceived_effort}</Text>
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surface },
  left: { gap: spacing.xs },
  right: { alignItems: 'flex-end', gap: spacing.xs },
  meta: { fontSize: typography.sm, color: colors.textPrimary },
  date: { fontSize: typography.sm, color: colors.textSecondary },
  rpe: { fontSize: typography.xs, color: colors.textTertiary },
})
