import React, { useState } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native'
import { usePersonalRecords } from '../../hooks/usePersonalRecords'
import { usePRsByExercise } from '../../hooks/usePersonalRecords'
import { colors, spacing, typography, radius } from '../../constants/theme'

export function PRHistoryList() {
  const { data: allPRs } = usePersonalRecords()
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null)
  const { data: exercisePRs } = usePRsByExercise(selectedExerciseId ?? '')

  // Get unique exercises that have PRs
  const exercisesWithPRs = allPRs
    ? [...new Map(allPRs.map(pr => [pr.exercise_id, pr.exercises])).entries()].map(
        ([id, ex]) => ({ id, name: ex?.name ?? 'Unknown' })
      )
    : []

  const selected = selectedExerciseId
    ? exercisesWithPRs.find(e => e.id === selectedExerciseId)
    : null

  return (
    <View style={styles.container}>
      {/* Exercise picker */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.picker}>
        {exercisesWithPRs.map(ex => (
          <Pressable
            key={ex.id}
            style={[styles.pill, selectedExerciseId === ex.id && styles.pillActive]}
            onPress={() => setSelectedExerciseId(ex.id === selectedExerciseId ? null : ex.id)}
          >
            <Text style={[styles.pillText, selectedExerciseId === ex.id && styles.pillTextActive]}>
              {ex.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* PR table */}
      {selectedExerciseId && exercisePRs ? (
        <View style={styles.table}>
          <Text style={styles.tableTitle}>{selected?.name}</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.headerCell]}>Reps</Text>
            <Text style={[styles.cell, styles.headerCell]}>Weight</Text>
            <Text style={[styles.cell, styles.headerCell]}>Date</Text>
          </View>
          {exercisePRs.map(pr => (
            <View key={pr.id} style={styles.tableRow}>
              <Text style={styles.cell}>{pr.reps} rep{pr.reps !== 1 ? 's' : ''}</Text>
              <Text style={[styles.cell, styles.weightCell]}>{pr.weight_kg} kg</Text>
              <Text style={[styles.cell, styles.dateCell]}>
                {new Date(pr.achieved_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        !selectedExerciseId && allPRs && allPRs.length > 0 && (
          <Text style={styles.hint}>Select an exercise to view PR history</Text>
        )
      )}

      {(!allPRs || allPRs.length === 0) && (
        <Text style={styles.empty}>No PRs yet — start lifting!</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  picker: { flexGrow: 0 },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  pillActive: { backgroundColor: colors.strengthDim, borderColor: colors.strength },
  pillText: { fontSize: typography.sm, color: colors.textSecondary },
  pillTextActive: { color: colors.strength, fontWeight: typography.medium },
  table: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    gap: 0,
  },
  tableTitle: {
    fontSize: typography.base,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cell: { flex: 1, fontSize: typography.sm, color: colors.textPrimary },
  headerCell: { color: colors.textTertiary, fontWeight: typography.medium, textTransform: 'uppercase', fontSize: typography.xs },
  weightCell: { fontWeight: typography.semibold, color: colors.strength },
  dateCell: { color: colors.textSecondary },
  hint: { fontSize: typography.sm, color: colors.textTertiary, textAlign: 'center', marginTop: spacing.lg },
  empty: { fontSize: typography.sm, color: colors.textTertiary, textAlign: 'center', marginTop: spacing.lg },
})
