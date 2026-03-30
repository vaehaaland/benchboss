import React, { useState } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { EffortSlider } from './EffortSlider'
import { useActiveWorkoutStore } from '../../stores/activeWorkoutStore'
import { workoutService } from '../../services/workoutService'
import { queryKeys } from '../../constants/queryKeys'
import { FOCUS_AREAS, MOBILITY_MOVEMENTS } from '../../constants/exercises'
import { colors, spacing, typography, radius } from '../../constants/theme'
import type { MobilityDraft } from '../../types/workout'

export function MobilityLogForm() {
  const router = useRouter()
  const qc = useQueryClient()
  const { startedAt, notes, perceivedEffort, draft, setNotes, setPerceivedEffort, updateMobilityDraft, clearWorkout } =
    useActiveWorkoutStore()

  const mobility = draft as MobilityDraft
  const [saving, setSaving] = useState(false)
  const [durationText, setDurationText] = useState(
    mobility.duration_secs > 0 ? String(Math.round(mobility.duration_secs / 60)) : ''
  )

  function toggleFocusArea(area: string) {
    const current = mobility.focus_areas ?? []
    const updated = current.includes(area)
      ? current.filter(a => a !== area)
      : [...current, area]
    updateMobilityDraft({ focus_areas: updated })
  }

  function toggleMovement(name: string) {
    const current = mobility.movements ?? []
    const updated = current.some(m => m.name === name)
      ? current.filter(m => m.name !== name)
      : [...current, { name }]
    updateMobilityDraft({ movements: updated })
  }

  async function handleSave() {
    const duration_secs = parseInt(durationText) * 60
    if (!duration_secs || duration_secs <= 0) {
      Alert.alert('Missing duration', 'Enter how long the session lasted.')
      return
    }
    setSaving(true)
    try {
      await workoutService.saveMobilitySession(
        { sessionType: 'mobility', startedAt: startedAt!, notes, perceivedEffort },
        { duration_secs, focus_areas: mobility.focus_areas, movements: mobility.movements }
      )
      qc.invalidateQueries({ queryKey: queryKeys.sessions.all })
      clearWorkout()
      router.replace('/(tabs)/')
    } catch (e) {
      Alert.alert('Error', (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Mobility</Text>

      <Input
        label="Duration"
        placeholder="15"
        suffix="min"
        keyboardType="number-pad"
        value={durationText}
        onChangeText={setDurationText}
      />

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Focus Areas</Text>
        <View style={styles.chips}>
          {FOCUS_AREAS.map(area => {
            const active = mobility.focus_areas?.includes(area)
            return (
              <Pressable
                key={area}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleFocusArea(area)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {area.replace('_', ' ')}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Movements</Text>
        <View style={styles.chips}>
          {MOBILITY_MOVEMENTS.map(mov => {
            const active = mobility.movements?.some(m => m.name === mov)
            return (
              <Pressable
                key={mov}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleMovement(mov)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{mov}</Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      <EffortSlider value={perceivedEffort} onChange={setPerceivedEffort} />

      <Input
        label="Notes (optional)"
        placeholder="How did it feel, anything tight…"
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={3}
        style={styles.notesInput}
      />

      <View style={styles.actions}>
        <Button label="Discard" variant="ghost" onPress={() => { clearWorkout(); router.back() }} />
        <Button label="Save Session" onPress={handleSave} loading={saving} style={styles.saveBtn} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
  heading: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  section: { gap: spacing.sm },
  sectionLabel: { fontSize: typography.sm, fontWeight: typography.medium, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.mobilityDim, borderColor: colors.mobility },
  chipText: { fontSize: typography.sm, color: colors.textSecondary },
  chipTextActive: { color: colors.mobility, fontWeight: typography.medium },
  notesInput: { minHeight: 80, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  saveBtn: { flex: 1 },
})
