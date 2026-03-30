import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Card } from '../ui/Card'
import { useRunPaceHistory } from '../../hooks/useProgress'
import { colors, spacing, typography } from '../../constants/theme'
import type { TimeRange } from '../../types/workout'

interface Props {
  range: TimeRange
}

function formatPace(secs: number) {
  const m = Math.floor(secs / 60)
  const s = Math.round(secs % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function RunPaceTrendChart({ range }: Props) {
  const { data, isLoading } = useRunPaceHistory(range)

  if (isLoading) {
    return <Card><Text style={styles.loading}>Loading…</Text></Card>
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <Text style={styles.title}>Run Pace</Text>
        <Text style={styles.empty}>No runs in this range</Text>
      </Card>
    )
  }

  const paces = data.map(d => d.pace_secs_per_km)
  const minPace = Math.min(...paces)
  const maxPace = Math.max(...paces)
  const range_ = maxPace - minPace || 1

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>Run Pace</Text>
        <Text style={styles.best}>Best: {formatPace(minPace)}/km</Text>
      </View>

      {/* Dot plot — lower pace = higher bar (faster) */}
      <View style={styles.chart}>
        {data.map((d, i) => {
          const heightPct = ((maxPace - d.pace_secs_per_km) / range_) * 80 + 10
          return (
            <View key={i} style={[styles.dotCol, { height: `${heightPct}%` }]}>
              <View style={styles.dot} />
            </View>
          )
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerLabel}>
          {new Date(data[0].run_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
        </Text>
        <Text style={styles.footerLabel}>
          {new Date(data[data.length - 1].run_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
        </Text>
      </View>

      {/* Recent runs list */}
      <View style={styles.list}>
        {data.slice(-5).reverse().map((d, i) => (
          <View key={i} style={styles.listRow}>
            <Text style={styles.listDate}>
              {new Date(d.run_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </Text>
            <Text style={styles.listKm}>{d.distance_km.toFixed(1)} km</Text>
            <Text style={styles.listPace}>{formatPace(d.pace_secs_per_km)}/km</Text>
          </View>
        ))}
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  loading: { color: colors.textTertiary, fontSize: typography.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  title: { fontSize: typography.sm, fontWeight: typography.semibold, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  best: { fontSize: typography.sm, color: colors.run, fontWeight: typography.semibold },
  empty: { color: colors.textTertiary, fontSize: typography.sm, textAlign: 'center', paddingVertical: spacing.lg },
  chart: {
    height: 80,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  dotCol: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.run },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  footerLabel: { fontSize: typography.xs, color: colors.textTertiary },
  list: { gap: spacing.xs, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  listRow: { flexDirection: 'row', justifyContent: 'space-between' },
  listDate: { flex: 1, fontSize: typography.sm, color: colors.textSecondary },
  listKm: { flex: 1, fontSize: typography.sm, color: colors.textPrimary, textAlign: 'center' },
  listPace: { flex: 1, fontSize: typography.sm, color: colors.run, textAlign: 'right', fontWeight: typography.medium },
})
