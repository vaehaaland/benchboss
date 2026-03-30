import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import type { CoachingMessage } from '../../types/coach'
import { colors, spacing, typography, radius } from '../../constants/theme'

interface Props {
  message: CoachingMessage
}

export function CoachMessageBubble({ message }: Props) {
  const isUser = message.role === 'user'
  return (
    <View style={[styles.wrapper, isUser ? styles.userWrapper : styles.assistantWrapper]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text style={[styles.text, isUser ? styles.userText : styles.assistantText]}>
          {message.content}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { maxWidth: '85%', marginBottom: spacing.sm },
  userWrapper: { alignSelf: 'flex-end' },
  assistantWrapper: { alignSelf: 'flex-start' },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  userBubble: { backgroundColor: colors.accent, borderBottomRightRadius: 4 },
  assistantBubble: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  text: { fontSize: typography.base, lineHeight: 22 },
  userText: { color: colors.textPrimary },
  assistantText: { color: colors.textPrimary },
})
