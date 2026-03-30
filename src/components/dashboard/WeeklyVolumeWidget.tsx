import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Card } from '../ui/Card'
import { useVolumeByDay } from '../../hooks/useProgress'
import { colors, spacing, typography } from '../../constants/theme'

// Simple bar chart using View widths — no chart lib dependency on dashboard
export function WeeklyVolumeWidget() {
  const { data, isLoading } = useVolumeByDay('7d')

  // Aggregate by day of week (lift volume only for bar size)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const now = new Date()
  const weekData = days.map((_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - ((d.getDay() + 6 - i) % 7))
    const iso = d.toISOString().slice(0, 10)
    const vol = data?.find(v => v.day === iso)?.total_volume ?? 0
    return { label: days[i], volume: vol }
  })

  const maxVol = Math.max(...weekData.map(d => d.volume), 1)

  return (
    <Card>
      <Text style={styles.title}>This Week</Text>
      {isLoading ? (
        <Text style={styles.loading}>Loading…</Text>
      ) : (
        <View style={styles.bars}>
          {weekData.map(({ label, volume }) => (
            <View key={label} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: `${Math.max(4, (volume / maxVol) * 100)}%` },
                    volume > 0 && styles.barActive,
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{label}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  title: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  loading: { color: colors.textTertiary, fontSize: typography.sm },
  bars: {
    flexDirection: 'row',
    gap: spacing.sm,
    height: 64,
    alignItems: 'flex-end',
  },
  barCol: { flex: 1, alignItems: 'center', gap: spacing.xs },
  barTrack: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  barActive: { backgroundColor: colors.accent },
  dayLabel: {
    fontSize: typography.xs,
    color: colors.textTertiary,
  },
})
