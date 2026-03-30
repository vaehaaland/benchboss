import React from 'react'
import { View, Text, StyleSheet, type ViewStyle } from 'react-native'
import { colors, radius, spacing, typography } from '../../constants/theme'

type BadgeVariant = 'run' | 'lift' | 'mobility' | 'pr' | 'default'

interface BadgeProps {
  label: string
  variant?: BadgeVariant
  style?: ViewStyle
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  run: { bg: colors.runDim, text: colors.run },
  lift: { bg: colors.strengthDim, text: colors.strength },
  mobility: { bg: colors.mobilityDim, text: colors.mobility },
  pr: { bg: colors.prDim, text: colors.pr },
  default: { bg: colors.surfaceElevated, text: colors.textSecondary },
}

export function Badge({ label, variant = 'default', style }: BadgeProps) {
  const { bg, text } = variantColors[variant]
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: typography.xs,
    fontWeight: typography.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
})
