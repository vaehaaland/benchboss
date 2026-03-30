import React, { forwardRef } from 'react'
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native'
import { colors, radius, spacing, typography } from '../../constants/theme'

interface InputProps extends TextInputProps {
  label?: string
  error?: string
  hint?: string
  containerStyle?: ViewStyle
  suffix?: string
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, hint, containerStyle, suffix, style, ...rest },
  ref
) {
  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputRow}>
        <TextInput
          ref={ref}
          style={[
            styles.input,
            error ? styles.inputError : null,
            suffix ? styles.inputWithSuffix : null,
            style,
          ]}
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.accent}
          {...rest}
        />
        {suffix && <Text style={styles.suffix}>{suffix}</Text>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  )
})

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
    color: colors.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.base,
    color: colors.textPrimary,
    minHeight: 44,
  },
  inputError: { borderColor: colors.error },
  inputWithSuffix: { paddingRight: 0 },
  suffix: {
    paddingRight: spacing.md,
    paddingLeft: spacing.xs,
    fontSize: typography.sm,
    color: colors.textSecondary,
  },
  error: { fontSize: typography.xs, color: colors.error },
  hint: { fontSize: typography.xs, color: colors.textTertiary },
})
