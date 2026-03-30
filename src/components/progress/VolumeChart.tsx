import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useVolumeByDay } from '../../hooks/useProgress'
import { Card } from '../ui/Card'
import { colors, spacing, typography } from '../../constants/theme'
import type { TimeRange } from '../../types/workout'

interface Props {
  range: TimeRange
}

// Simple sparkline-style bar chart using Views
// Replace with VictoryBar from victory-native for richer charts
export function VolumeChart({ range }: Props) {
  const { data, isLoading } = useVolumeByDay(range)

  const liftData = data?.filter(d => d.session_type === 'lift') ?? []
  const maxVol = Math.max(...liftData.map(d => Number(d.total_volume)), 1)
  const totalVol = liftData.reduce((sum, d) => sum + Number(d.total_volume), 0)

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>Lift Volume</Text>
        {totalVol > 0 && (
          <Text style={styles.total}>{(totalVol / 1000).toFixed(1)}t total</Text>
        )}
      </View>

      {isLoading ? (
        <Text style={styles.loading}>Loading…</Text>
      ) : liftData.length === 0 ? (
        <Text style={styles.empty}>No lift sessions in this range</Text>
      ) : (
        <View style={styles.chart}>
          {liftData.map(d => (
            <View key={d.day} style={styles.barCol}>
              <Text style={styles.barValue}>
                {Number(d.total_volume) >= 1000
                  ? `${(Number(d.total_volume) / 1000).toFixed(1)}k`
                  : `${Math.round(Number(d.total_volume))}`}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: `${Math.max(4, (Number(d.total_volume) / maxVol) * 100)}%` },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>
                {new Date(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  title: { fontSize: typography.sm, fontWeight: typography.semibold, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  total: { fontSize: typography.sm, color: colors.strength, fontWeight: typography.semibold },
  loading: { color: colors.textTertiary, fontSize: typography.sm },
  empty: { color: colors.textTertiary, fontSize: typography.sm, textAlign: 'center', paddingVertical: spacing.lg },
  chart: { flexDirection: 'row', gap: spacing.xs, height: 100, alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barValue: { fontSize: 9, color: colors.textTertiary },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 3, backgroundColor: colors.strength },
  barLabel: { fontSize: 9, color: colors.textTertiary },
})
