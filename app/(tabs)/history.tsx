import React, { useState } from 'react'
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SessionListItem } from '../../src/components/history/SessionListItem'
import { SessionDetailSheet } from '../../src/components/history/SessionDetailSheet'
import { useSessionsInfinite } from '../../src/hooks/useWorkoutSessions'
import { colors, spacing, typography, radius } from '../../src/constants/theme'
import type { SessionType, WorkoutSession } from '../../src/types/workout'

const FILTERS: Array<{ label: string; value: SessionType | undefined }> = [
  { label: 'All', value: undefined },
  { label: 'Lift', value: 'lift' },
  { label: 'Run', value: 'run' },
  { label: 'Mobility', value: 'mobility' },
]

export default function HistoryScreen() {
  const [filter, setFilter] = useState<SessionType | undefined>(undefined)
  const [selected, setSelected] = useState<WorkoutSession | null>(null)
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useSessionsInfinite(filter)

  const sessions = data?.pages.flat() ?? []

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <View style={styles.filterRow}>
          {FILTERS.map(f => (
            <Pressable
              key={f.label}
              style={[styles.filterPill, filter === f.value && styles.filterActive]}
              onPress={() => setFilter(f.value)}
            >
              <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={s => s.id}
        renderItem={({ item }) => (
          <SessionListItem session={item} onPress={() => setSelected(item)} />
        )}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions yet.</Text>
        }
      />

      {selected && (
        <SessionDetailSheet session={selected} onClose={() => setSelected(null)} />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: spacing.lg, gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  filterRow: { flexDirection: 'row', gap: spacing.sm },
  filterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterActive: { backgroundColor: colors.accentDim, borderColor: colors.accent },
  filterText: { fontSize: typography.sm, color: colors.textSecondary },
  filterTextActive: { color: colors.accent, fontWeight: typography.medium },
  empty: {
    textAlign: 'center',
    color: colors.textTertiary,
    fontSize: typography.sm,
    marginTop: spacing.xxl,
  },
})
