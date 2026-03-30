import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import type { SessionType } from '../../types/workout'
import { colors, spacing, typography, radius } from '../../constants/theme'

interface Props {
  onSelect: (type: SessionType) => void
}

const TYPES: Array<{ type: SessionType; label: string; description: string; color: string }> = [
  { type: 'lift', label: 'Lift', description: 'Strength training', color: colors.strength },
  { type: 'run', label: 'Run', description: 'Cardio & intervals', color: colors.run },
  { type: 'mobility', label: 'Mobility', description: 'Stretching & flow', color: colors.mobility },
]

export function WorkoutTypePicker({ onSelect }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Log Workout</Text>
      <View style={styles.grid}>
        {TYPES.map(({ type, label, description, color }) => (
          <Pressable
            key={type}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={() => onSelect(type)}
          >
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.description}>{description}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  heading: {
    fontSize: typography.xl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  grid: { gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  pressed: { opacity: 0.7, borderColor: colors.accent },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  label: {
    fontSize: typography.lg,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  description: {
    fontSize: typography.sm,
    color: colors.textSecondary,
  },
})
