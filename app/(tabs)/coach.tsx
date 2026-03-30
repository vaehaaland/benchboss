import React, { useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, StyleSheet, Pressable, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CoachMessageBubble } from '../../src/components/coach/CoachMessageBubble'
import { CoachInputBar } from '../../src/components/coach/CoachInputBar'
import { ThinkingIndicator } from '../../src/components/coach/ThinkingIndicator'
import {
  useCoachStream,
  useCoachMessages,
  useCreateConversation,
} from '../../src/hooks/useCoach'
import { colors, spacing, typography } from '../../src/constants/theme'

export default function CoachScreen() {
  const [conversationId, setConversationId] = useState<string | null>(null)
  const { localMessages, setLocalMessages, isStreaming, sendMessage } = useCoachStream(conversationId)
  const { data: persistedMessages } = useCoachMessages(conversationId)
  const createConversation = useCreateConversation()
  const listRef = useRef<FlatList>(null)

  // Merge persisted messages with local streaming state
  // Local takes precedence (contains streaming text)
  const displayMessages = localMessages.length > 0 ? localMessages : (persistedMessages ?? [])

  useEffect(() => {
    if (displayMessages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [displayMessages.length])

  async function handleSend(text: string) {
    // Create a conversation on first message
    let convId = conversationId
    if (!convId) {
      try {
        const conv = await createConversation.mutateAsync(text.slice(0, 60))
        convId = conv.id
        setConversationId(convId)
      } catch {
        Alert.alert('Error', 'Could not start conversation.')
        return
      }
    }
    sendMessage(text)
  }

  function handleNewChat() {
    setConversationId(null)
    setLocalMessages([])
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Coach</Text>
        {conversationId && (
          <Pressable onPress={handleNewChat}>
            <Text style={styles.newChat}>New chat</Text>
          </Pressable>
        )}
      </View>

      {/* Context indicator */}
      <View style={styles.contextChip}>
        <Text style={styles.contextText}>Using your last 14 days of training</Text>
      </View>

      {/* Message list */}
      <FlatList
        ref={listRef}
        data={displayMessages}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => <CoachMessageBubble message={item} />}
        contentContainerStyle={styles.messages}
        ListEmptyComponent={
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>Your hybrid athlete coach</Text>
            <Text style={styles.welcomeText}>
              I know your recent workouts. Ask me anything — training adjustments, recovery,
              why your bench is stalling, or how to peak for a race.
            </Text>
          </View>
        }
        ListFooterComponent={isStreaming ? <ThinkingIndicator /> : null}
      />

      {/* Input */}
      <CoachInputBar onSend={handleSend} disabled={isStreaming} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  newChat: { fontSize: typography.sm, color: colors.accent, fontWeight: typography.medium },
  contextChip: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 100,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  contextText: { fontSize: typography.xs, color: colors.textTertiary },
  messages: { padding: spacing.lg, gap: 0, paddingBottom: spacing.sm, flexGrow: 1 },
  welcome: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingTop: spacing.xxl,
  },
  welcomeTitle: { fontSize: typography.lg, fontWeight: typography.semibold, color: colors.textPrimary },
  welcomeText: { fontSize: typography.base, color: colors.textSecondary, lineHeight: 22 },
})
