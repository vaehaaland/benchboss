import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { EffortSlider } from './EffortSlider'
import { useActiveWorkoutStore } from '../../stores/activeWorkoutStore'
import { workoutService } from '../../services/workoutService'
import { queryKeys } from '../../constants/queryKeys'
import { colors, spacing, typography } from '../../constants/theme'
import type { RunDraft } from '../../types/workout'

export function RunLogForm() {
  const router = useRouter()
  const qc = useQueryClient()
  const { startedAt, notes, perceivedEffort, draft, setNotes, setPerceivedEffort, updateRunDraft, clearWorkout } =
    useActiveWorkoutStore()

  const run = draft as RunDraft
  const [saving, setSaving] = useState(false)

  // Distance input in km
  const [kmText, setKmText] = useState(
    run.distance_meters > 0 ? (run.distance_meters / 1000).toString() : ''
  )
  // Duration in MM:SS
  const [durationText, setDurationText] = useState(
    run.duration_secs > 0
      ? `${Math.floor(run.duration_secs / 60)}:${String(run.duration_secs % 60).padStart(2, '0')}`
      : ''
  )

  function parseDuration(text: string): number {
    const parts = text.split(':').map(Number)
    if (parts.length === 2) return (parts[0] * 60 + parts[1])
    if (parts.length === 3) return (parts[0] * 3600 + parts[1] * 60 + parts[2])
    return parseInt(text) * 60 || 0
  }

  async function handleSave() {
    const distance_meters = parseFloat(kmText) * 1000
    const duration_secs = parseDuration(durationText)

    if (!distance_meters || distance_meters <= 0) {
      Alert.alert('Missing distance', 'Enter the distance you ran.')
      return
    }
    if (!duration_secs || duration_secs <= 0) {
      Alert.alert('Missing duration', 'Enter the run duration.')
      return
    }

    setSaving(true)
    try {
      await workoutService.saveRunSession(
        { sessionType: 'run', startedAt: startedAt!, notes, perceivedEffort },
        { distance_meters, duration_secs, elevation_gain_m: null, route_name: null }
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
      <Text style={styles.heading}>Run</Text>

      <Input
        label="Distance"
        placeholder="0.0"
        suffix="km"
        keyboardType="decimal-pad"
        value={kmText}
        onChangeText={setKmText}
      />

      <Input
        label="Duration"
        placeholder="MM:SS or H:MM:SS"
        keyboardType="numbers-and-punctuation"
        value={durationText}
        onChangeText={setDurationText}
        hint="e.g. 25:30 or 1:02:45"
      />

      <EffortSlider value={perceivedEffort} onChange={setPerceivedEffort} />

      <Input
        label="Notes (optional)"
        placeholder="Route, conditions, how it felt…"
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={3}
        style={styles.notesInput}
      />

      <View style={styles.actions}>
        <Button label="Discard" variant="ghost" onPress={() => { clearWorkout(); router.back() }} />
        <Button label="Save Run" onPress={handleSave} loading={saving} style={styles.saveBtn} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.lg },
  heading: {
    fontSize: typography.xl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  notesInput: { minHeight: 80, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  saveBtn: { flex: 1 },
})
