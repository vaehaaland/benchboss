import React from 'react'
import { ScrollView, View, Text, StyleSheet, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { PRBannerAlert } from '../../src/components/dashboard/PRBannerAlert'
import { WeeklyVolumeWidget } from '../../src/components/dashboard/WeeklyVolumeWidget'
import { RecentWorkoutCard } from '../../src/components/dashboard/RecentWorkoutCard'
import { useRecentSessions } from '../../src/hooks/useWorkoutSessions'
import { colors, spacing, typography } from '../../src/constants/theme'
import { supabase } from '../../src/lib/supabase'

export default function DashboardScreen() {
  const router = useRouter()
  const { data: sessions } = useRecentSessions(3)

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>BenchBoss</Text>
          <Pressable onPress={() => supabase.auth.signOut()}>
            <Text style={styles.signOut}>Sign out</Text>
          </Pressable>
        </View>

        <PRBannerAlert />
        <WeeklyVolumeWidget />

        {sessions && sessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent</Text>
            {sessions.map(s => (
              <RecentWorkoutCard key={s.id} session={s} />
            ))}
          </View>
        )}

        {(!sessions || sessions.length === 0) && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No workouts yet.</Text>
            <Pressable onPress={() => router.push('/(tabs)/log')}>
              <Text style={styles.emptyAction}>Log your first session →</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  signOut: { fontSize: typography.sm, color: colors.textTertiary },
  section: { gap: spacing.sm },
  sectionTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyText: { fontSize: typography.base, color: colors.textSecondary },
  emptyAction: { fontSize: typography.base, color: colors.accent, fontWeight: typography.medium },
})
