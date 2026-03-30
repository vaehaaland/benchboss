import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { colors, spacing, typography, radius } from '../../constants/theme'

interface Props {
  value: number | null
  onChange: (rpe: number | null) => void
}

const RPE_LABELS: Record<number, string> = {
  1: 'Very easy',
  2: 'Easy',
  3: 'Light',
  4: 'Moderate',
  5: 'Somewhat hard',
  6: 'Hard',
  7: 'Very hard',
  8: 'Extremely hard',
  9: 'Near max',
  10: 'Max effort',
}

export function EffortSlider({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Effort (RPE)</Text>
        {value && (
          <Text style={styles.selected}>
            {value}/10 — {RPE_LABELS[value]}
          </Text>
        )}
      </View>
      <View style={styles.grid}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
          <Pressable
            key={n}
            style={[styles.chip, value === n && styles.chipActive]}
            onPress={() => onChange(value === n ? null : n)}
          >
            <Text style={[styles.chipText, value === n && styles.chipTextActive]}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: typography.sm, fontWeight: typography.medium, color: colors.textSecondary },
  selected: { fontSize: typography.sm, color: colors.accent },
  grid: { flexDirection: 'row', gap: spacing.xs },
  chip: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 36,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: typography.sm, color: colors.textSecondary, fontWeight: typography.medium },
  chipTextActive: { color: colors.textPrimary, fontWeight: typography.bold },
})
