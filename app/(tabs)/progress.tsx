import React, { useState } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { VolumeChart } from '../../src/components/progress/VolumeChart'
import { RunPaceTrendChart } from '../../src/components/progress/RunPaceTrendChart'
import { PRHistoryList } from '../../src/components/progress/PRHistoryList'
import { colors, spacing, typography, radius } from '../../src/constants/theme'
import type { TimeRange } from '../../src/types/workout'

type ProgressTab = 'volume' | 'prs' | 'runs'

const TABS: Array<{ id: ProgressTab; label: string }> = [
  { id: 'volume', label: 'Volume' },
  { id: 'prs', label: 'PRs' },
  { id: 'runs', label: 'Runs' },
]

const RANGES: Array<{ value: TimeRange; label: string }> = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: '1y', label: '1Y' },
]

export default function ProgressScreen() {
  const [tab, setTab] = useState<ProgressTab>('volume')
  const [range, setRange] = useState<TimeRange>('30d')

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
        {/* Tab switcher */}
        <View style={styles.tabs}>
          {TABS.map(t => (
            <Pressable
              key={t.id}
              style={[styles.tab, tab === t.id && styles.tabActive]}
              onPress={() => setTab(t.id)}
            >
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>
        {/* Time range picker — not shown for PRs */}
        {tab !== 'prs' && (
          <View style={styles.rangeRow}>
            {RANGES.map(r => (
              <Pressable
                key={r.value}
                style={[styles.rangePill, range === r.value && styles.rangePillActive]}
                onPress={() => setRange(r.value)}
              >
                <Text style={[styles.rangeText, range === r.value && styles.rangeTextActive]}>
                  {r.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'volume' && <VolumeChart range={range} />}
        {tab === 'prs' && <PRHistoryList />}
        {tab === 'runs' && <RunPaceTrendChart range={range} />}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: spacing.lg,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  tabActive: { backgroundColor: colors.bg },
  tabText: { fontSize: typography.sm, color: colors.textSecondary, fontWeight: typography.medium },
  tabTextActive: { color: colors.textPrimary, fontWeight: typography.semibold },
  rangeRow: { flexDirection: 'row', gap: spacing.sm },
  rangePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rangePillActive: { backgroundColor: colors.accentDim, borderColor: colors.accent },
  rangeText: { fontSize: typography.sm, color: colors.textSecondary },
  rangeTextActive: { color: colors.accent, fontWeight: typography.medium },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
})
