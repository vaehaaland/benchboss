import React from 'react'
import { View, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WorkoutTypePicker } from '../../src/components/log/WorkoutTypePicker'
import { RunLogForm } from '../../src/components/log/RunLogForm'
import { LiftLogForm } from '../../src/components/log/LiftLogForm'
import { MobilityLogForm } from '../../src/components/log/MobilityLogForm'
import { useActiveWorkoutStore } from '../../src/stores/activeWorkoutStore'
import { colors, spacing } from '../../src/constants/theme'
import type { SessionType } from '../../src/types/workout'

export default function LogScreen() {
  const { sessionType, startWorkout } = useActiveWorkoutStore()

  function handleTypeSelect(type: SessionType) {
    startWorkout(type)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {!sessionType && (
        <View style={styles.picker}>
          <WorkoutTypePicker onSelect={handleTypeSelect} />
        </View>
      )}
      {sessionType === 'run' && <RunLogForm />}
      {sessionType === 'lift' && <LiftLogForm />}
      {sessionType === 'mobility' && <MobilityLogForm />}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  picker: { flex: 1, padding: spacing.lg },
})
