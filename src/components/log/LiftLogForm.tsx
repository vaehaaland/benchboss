import React, { useState } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { ExerciseBlock } from './ExerciseBlock'
import { EffortSlider } from './EffortSlider'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useActiveWorkoutStore } from '../../stores/activeWorkoutStore'
import { workoutService } from '../../services/workoutService'
import { queryKeys } from '../../constants/queryKeys'
import { colors, spacing, typography } from '../../constants/theme'
import type { LiftDraft, SetDraft } from '../../types/workout'

function newSet(exerciseId: string, exerciseName: string, setNum: number): SetDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    exercise_id: exerciseId,
    exercise_name: exerciseName,
    set_number: setNum,
    reps: null,
    weight_kg: null,
    rpe: null,
    is_warmup: false,
    superset_group_id: null,
  }
}

export function LiftLogForm() {
  const router = useRouter()
  const qc = useQueryClient()
  const { startedAt, notes, perceivedEffort, draft, setNotes, setPerceivedEffort, addSet, updateSet, removeSet, clearWorkout } =
    useActiveWorkoutStore()

  const lift = draft as LiftDraft
  const [saving, setSaving] = useState(false)

  // Group sets by exercise
  const exerciseMap = new Map<string, { id: string; name: string; sets: SetDraft[] }>()
  for (const s of lift.sets) {
    if (!exerciseMap.has(s.exercise_id)) {
      exerciseMap.set(s.exercise_id, { id: s.exercise_id, name: s.exercise_name, sets: [] })
    }
    exerciseMap.get(s.exercise_id)!.sets.push(s)
  }
  const exercises = [...exerciseMap.values()]

  function handleAddExercise() {
    const placeholder = `Exercise ${exercises.length + 1}`
    // create placeholder — user will search and replace name
    const tempId = `new-${Date.now()}`
    addSet({
      id: `${Date.now()}`,
      exercise_id: tempId,
      exercise_name: placeholder,
      set_number: 1,
      reps: null,
      weight_kg: null,
      rpe: null,
      is_warmup: false,
      superset_group_id: null,
    })
  }

  function handleAddSet(exerciseId: string) {
    const ex = exerciseMap.get(exerciseId)!
    addSet(newSet(exerciseId, ex.name, ex.sets.length + 1))
  }

  function handleChangeExercise(oldExerciseId: string, newExId: string, newExName: string) {
    for (const s of lift.sets.filter(s => s.exercise_id === oldExerciseId)) {
      updateSet(s.id, { exercise_id: newExId, exercise_name: newExName })
    }
  }

  async function handleSave() {
    if (lift.sets.filter(s => !s.is_warmup).length === 0) {
      Alert.alert('No sets', 'Add at least one working set before saving.')
      return
    }
    // Validate all sets have exercise IDs resolved (not temp placeholder)
    const unresolved = lift.sets.filter(s => s.exercise_id.startsWith('new-'))
    if (unresolved.length > 0) {
      Alert.alert('Incomplete', 'Some exercises have no name selected.')
      return
    }
    setSaving(true)
    try {
      await workoutService.saveLiftSession(
        { sessionType: 'lift', startedAt: startedAt!, notes, perceivedEffort },
        lift
      )
      qc.invalidateQueries({ queryKey: queryKeys.sessions.all })
      qc.invalidateQueries({ queryKey: queryKeys.personalRecords.all })
      clearWorkout()
      router.replace('/(tabs)/')
    } catch (e) {
      Alert.alert('Error', (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Lift</Text>

      {exercises.map(ex => (
        <ExerciseBlock
          key={ex.id}
          exerciseName={ex.name}
          exerciseId={ex.id}
          sets={ex.sets}
          onUpdateSet={(setId, updates) => updateSet(setId, updates)}
          onRemoveSet={setId => removeSet(setId)}
          onAddSet={() => handleAddSet(ex.id)}
          onChangeExercise={(newId, newName) => handleChangeExercise(ex.id, newId, newName)}
        />
      ))}

      <Pressable style={styles.addExerciseBtn} onPress={handleAddExercise}>
        <Text style={styles.addExerciseText}>+ Add Exercise</Text>
      </Pressable>

      <EffortSlider value={perceivedEffort} onChange={setPerceivedEffort} />

      <Input
        label="Notes (optional)"
        placeholder="How did it feel, what to adjust…"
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
  heading: {
    fontSize: typography.xl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  addExerciseBtn: {
    padding: spacing.lg,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addExerciseText: { fontSize: typography.base, color: colors.accent, fontWeight: typography.medium },
  notesInput: { minHeight: 80, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  saveBtn: { flex: 1 },
})
