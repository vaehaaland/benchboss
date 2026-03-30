import React from 'react'
import { View, TextInput, Text, Pressable, StyleSheet } from 'react-native'
import type { SetDraft } from '../../types/workout'
import { colors, spacing, typography, radius } from '../../constants/theme'

interface Props {
  set: SetDraft
  onUpdate: (updates: Partial<SetDraft>) => void
  onRemove: () => void
}

export function SetRow({ set, onUpdate, onRemove }: Props) {
  return (
    <View style={styles.row}>
      {/* Warmup toggle */}
      <Pressable
        style={[styles.warmupBtn, set.is_warmup && styles.warmupBtnActive]}
        onPress={() => onUpdate({ is_warmup: !set.is_warmup })}
      >
        <Text style={[styles.warmupText, set.is_warmup && styles.warmupTextActive]}>W</Text>
      </Pressable>

      {/* Set number */}
      <Text style={styles.setNum}>{set.set_number}</Text>

      {/* Weight */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="—"
          placeholderTextColor={colors.textTertiary}
          keyboardType="decimal-pad"
          value={set.weight_kg != null ? String(set.weight_kg) : ''}
          onChangeText={v => onUpdate({ weight_kg: v === '' ? null : parseFloat(v) })}
          selectTextOnFocus
        />
        <Text style={styles.unit}>kg</Text>
      </View>

      {/* Reps */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="—"
          placeholderTextColor={colors.textTertiary}
          keyboardType="number-pad"
          value={set.reps != null ? String(set.reps) : ''}
          onChangeText={v => onUpdate({ reps: v === '' ? null : parseInt(v) })}
          selectTextOnFocus
        />
        <Text style={styles.unit}>reps</Text>
      </View>

      {/* RPE */}
      <View style={[styles.inputWrap, styles.rpeWrap]}>
        <TextInput
          style={styles.input}
          placeholder="—"
          placeholderTextColor={colors.textTertiary}
          keyboardType="decimal-pad"
          value={set.rpe != null ? String(set.rpe) : ''}
          onChangeText={v => onUpdate({ rpe: v === '' ? null : parseFloat(v) })}
          selectTextOnFocus
        />
        <Text style={styles.unit}>rpe</Text>
      </View>

      {/* Remove */}
      <Pressable onPress={onRemove} style={styles.removeBtn} hitSlop={8}>
        <Text style={styles.removeText}>✕</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  warmupBtn: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warmupBtnActive: { backgroundColor: colors.mobilityDim, borderColor: colors.mobility },
  warmupText: { fontSize: typography.xs, color: colors.textTertiary, fontWeight: typography.bold },
  warmupTextActive: { color: colors.mobility },
  setNum: { width: 20, fontSize: typography.sm, color: colors.textTertiary, textAlign: 'center' },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 2,
  },
  rpeWrap: { maxWidth: 72 },
  input: {
    flex: 1,
    fontSize: typography.sm,
    color: colors.textPrimary,
    minWidth: 28,
    textAlign: 'center',
  },
  unit: { fontSize: 10, color: colors.textTertiary },
  removeBtn: { padding: spacing.xs },
  removeText: { fontSize: typography.sm, color: colors.textTertiary },
})
