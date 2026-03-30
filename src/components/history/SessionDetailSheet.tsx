import React, { useCallback, useMemo, useRef } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert, Pressable } from 'react-native'
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import type { WorkoutSession } from '../../types/workout'
import { colors, spacing, typography, radius } from '../../constants/theme'
import { workoutService } from '../../services/workoutService'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../constants/queryKeys'

interface Props {
  session: WorkoutSession | null
  onClose: () => void
}

function formatPace(secs: number | null): string {
  if (!secs) return '—'
  const m = Math.floor(secs / 60)
  const s = Math.round(secs % 60)
  return `${m}:${s.toString().padStart(2, '0')}/km`
}

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  if (h > 0) return `${h}h ${m}m`
  return `${m}m ${s}s`
}

export function SessionDetailSheet({ session, onClose }: Props) {
  const sheetRef = useRef<BottomSheet>(null)
  const snapPoints = useMemo(() => ['60%', '92%'], [])
  const qc = useQueryClient()

  const handleClose = useCallback(() => {
    sheetRef.current?.close()
    onClose()
  }, [onClose])

  async function handleDelete() {
    if (!session) return
    Alert.alert(
      'Delete session',
      'This will permanently remove this workout. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await workoutService.deleteSession(session.id)
            qc.invalidateQueries({ queryKey: queryKeys.sessions.all })
            handleClose()
          },
        },
      ]
    )
  }

  if (!session) return null

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      onClose={onClose}
      backgroundStyle={styles.bg}
      handleIndicatorStyle={styles.handle}
      enablePanDownToClose
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Badge
            label={session.session_type}
            variant={session.session_type === 'lift' ? 'lift' : session.session_type === 'run' ? 'run' : 'mobility'}
          />
          <Text style={styles.date}>
            {new Date(session.started_at).toLocaleDateString('en-GB', {
              weekday: 'long', day: 'numeric', month: 'long',
            })}
          </Text>
        </View>

        {session.perceived_effort && (
          <Text style={styles.rpe}>RPE {session.perceived_effort}/10</Text>
        )}

        {/* Run detail */}
        {session.session_type === 'run' && session.run_logs?.[0] && (() => {
          const r = session.run_logs[0]
          return (
            <View style={styles.statsGrid}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{(r.distance_meters / 1000).toFixed(2)}</Text>
                <Text style={styles.statLabel}>km</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{formatDuration(r.duration_secs)}</Text>
                <Text style={styles.statLabel}>Duration</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{formatPace(r.pace_secs_per_km)}</Text>
                <Text style={styles.statLabel}>Avg pace</Text>
              </View>
            </View>
          )
        })()}

        {/* Lift detail */}
        {session.session_type === 'lift' && session.lift_sessions?.[0] && (() => {
          const sets = session.lift_sessions[0].lift_sets ?? []
          const byExercise = sets.reduce<Record<string, typeof sets>>((acc, s) => {
            const name = s.exercises?.name ?? 'Unknown'
            if (!acc[name]) acc[name] = []
            acc[name].push(s)
            return acc
          }, {})

          return (
            <View style={styles.liftDetail}>
              {Object.entries(byExercise).map(([name, exSets]) => (
                <View key={name} style={styles.exerciseGroup}>
                  <Text style={styles.exerciseName}>{name}</Text>
                  {exSets.map((s, i) => (
                    <View key={s.id} style={styles.setLine}>
                      <Text style={styles.setLineText}>
                        {s.is_warmup ? '(W) ' : ''}{s.set_number}.{' '}
                        {s.weight_kg ? `${s.weight_kg}kg` : 'BW'} × {s.reps ?? '—'} reps
                        {s.rpe ? ` @ RPE ${s.rpe}` : ''}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          )
        })()}

        {/* Mobility detail */}
        {session.session_type === 'mobility' && session.mobility_logs?.[0] && (() => {
          const m = session.mobility_logs[0]
          return (
            <View style={styles.mobilityDetail}>
              <Text style={styles.statValue}>{Math.round(m.duration_secs / 60)} min</Text>
              {m.focus_areas && m.focus_areas.length > 0 && (
                <Text style={styles.mobilityMeta}>
                  Focus: {m.focus_areas.map(a => a.replace('_', ' ')).join(', ')}
                </Text>
              )}
              {m.movements && m.movements.length > 0 && (
                <View style={styles.movementList}>
                  {m.movements.map((mov, i) => (
                    <Text key={i} style={styles.movementItem}>· {mov.name}</Text>
                  ))}
                </View>
              )}
            </View>
          )
        })()}

        {session.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Notes</Text>
            <Text style={styles.notesText}>{session.notes}</Text>
          </View>
        )}

        <Button
          label="Delete Session"
          variant="danger"
          onPress={handleDelete}
          style={styles.deleteBtn}
        />
      </BottomSheetScrollView>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  bg: { backgroundColor: colors.surface },
  handle: { backgroundColor: colors.border },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
  header: { gap: spacing.sm },
  date: { fontSize: typography.lg, fontWeight: typography.semibold, color: colors.textPrimary },
  rpe: { fontSize: typography.sm, color: colors.textSecondary },
  statsGrid: { flexDirection: 'row', gap: spacing.md },
  stat: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  statLabel: { fontSize: typography.xs, color: colors.textSecondary },
  liftDetail: { gap: spacing.md },
  exerciseGroup: { gap: spacing.xs },
  exerciseName: { fontSize: typography.base, fontWeight: typography.semibold, color: colors.textPrimary },
  setLine: {},
  setLineText: { fontSize: typography.sm, color: colors.textSecondary },
  mobilityDetail: { gap: spacing.sm },
  mobilityMeta: { fontSize: typography.sm, color: colors.textSecondary },
  movementList: { gap: 2 },
  movementItem: { fontSize: typography.sm, color: colors.textSecondary },
  notes: { gap: spacing.xs },
  notesLabel: { fontSize: typography.sm, fontWeight: typography.medium, color: colors.textTertiary },
  notesText: { fontSize: typography.sm, color: colors.textPrimary },
  deleteBtn: { marginTop: spacing.lg },
})
