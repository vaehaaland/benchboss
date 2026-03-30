import React, { useState } from 'react'
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native'
import { useExerciseSearch } from '../../hooks/useExercises'
import { SetRow } from './SetRow'
import type { SetDraft } from '../../types/workout'
import { colors, spacing, typography, radius } from '../../constants/theme'

interface Props {
  exerciseName: string
  exerciseId: string
  sets: SetDraft[]
  onUpdateSet: (setId: string, updates: Partial<SetDraft>) => void
  onRemoveSet: (setId: string) => void
  onAddSet: () => void
  onChangeExercise: (exerciseId: string, exerciseName: string) => void
}

export function ExerciseBlock({
  exerciseName,
  sets,
  onUpdateSet,
  onRemoveSet,
  onAddSet,
  onChangeExercise,
}: Props) {
  const [searchText, setSearchText] = useState(exerciseName)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const { data: suggestions } = useExerciseSearch(
    showSuggestions && searchText.length >= 1 ? searchText : ''
  )

  return (
    <View style={styles.block}>
      {/* Exercise name / search */}
      <View>
        <TextInput
          style={styles.exerciseInput}
          value={searchText}
          onChangeText={text => { setSearchText(text); setShowSuggestions(true) }}
          placeholder="Exercise name…"
          placeholderTextColor={colors.textTertiary}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        />
        {showSuggestions && suggestions && suggestions.length > 0 && (
          <View style={styles.dropdown}>
            {suggestions.slice(0, 6).map(ex => (
              <Pressable
                key={ex.id}
                style={styles.suggestion}
                onPress={() => {
                  setSearchText(ex.name)
                  setShowSuggestions(false)
                  onChangeExercise(ex.id, ex.name)
                }}
              >
                <Text style={styles.suggestionText}>{ex.name}</Text>
                {ex.muscle_groups && (
                  <Text style={styles.suggestionMeta}>{ex.muscle_groups.slice(0, 2).join(', ')}</Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Set header */}
      <View style={styles.setHeader}>
        <Text style={styles.setHeaderText}>W</Text>
        <Text style={styles.setHeaderNum}>#</Text>
        <Text style={styles.setHeaderCell}>Weight</Text>
        <Text style={styles.setHeaderCell}>Reps</Text>
        <Text style={styles.setHeaderRpe}>RPE</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Sets */}
      {sets.map(s => (
        <SetRow
          key={s.id}
          set={s}
          onUpdate={updates => onUpdateSet(s.id, updates)}
          onRemove={() => onRemoveSet(s.id)}
        />
      ))}

      <Pressable style={styles.addSetBtn} onPress={onAddSet}>
        <Text style={styles.addSetText}>+ Add set</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exerciseInput: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 100,
    marginTop: 2,
  },
  suggestion: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionText: { fontSize: typography.sm, color: colors.textPrimary },
  suggestionMeta: { fontSize: typography.xs, color: colors.textTertiary },
  setHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  setHeaderText: { width: 24, fontSize: typography.xs, color: colors.textTertiary, textAlign: 'center' },
  setHeaderNum: { width: 20, fontSize: typography.xs, color: colors.textTertiary, textAlign: 'center' },
  setHeaderCell: { flex: 1, fontSize: typography.xs, color: colors.textTertiary, textAlign: 'center' },
  setHeaderRpe: { width: 72, fontSize: typography.xs, color: colors.textTertiary, textAlign: 'center' },
  addSetBtn: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addSetText: { fontSize: typography.sm, color: colors.accent, fontWeight: typography.medium },
})
