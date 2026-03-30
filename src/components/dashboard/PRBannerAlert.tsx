import React from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { useRecentPRs } from '../../hooks/usePersonalRecords'
import { colors, spacing, typography, radius } from '../../constants/theme'

export function PRBannerAlert() {
  const { data: prs } = useRecentPRs(24)

  if (!prs || prs.length === 0) return null

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏆 New PR{prs.length > 1 ? 's' : ''} today!</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {prs.map(pr => (
          <View key={pr.id} style={styles.chip}>
            <Text style={styles.chipName}>{pr.exercises?.name}</Text>
            <Text style={styles.chipValue}>
              {pr.weight_kg}kg × {pr.reps}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.prDim,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.pr,
    gap: spacing.sm,
  },
  title: {
    fontSize: typography.sm,
    fontWeight: typography.bold,
    color: colors.pr,
  },
  scroll: { flexGrow: 0 },
  chip: {
    backgroundColor: 'rgba(250,204,21,0.08)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(250,204,21,0.3)',
  },
  chipName: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    fontWeight: typography.medium,
  },
  chipValue: {
    fontSize: typography.sm,
    color: colors.pr,
    fontWeight: typography.bold,
  },
})
