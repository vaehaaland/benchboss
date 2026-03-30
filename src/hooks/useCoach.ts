import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { queryKeys } from '../constants/queryKeys'
import type { CoachingMessage, CoachingConversation, CoachSSEEvent } from '../types/coach'

export function useCoachConversations() {
  return useQuery({
    queryKey: queryKeys.coaching.conversations,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coaching_conversations')
        .select('*')
        .order('updated_at', { ascending: false })
      if (error) throw error
      return data as CoachingConversation[]
    },
  })
}

export function useCreateConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (title?: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      const { data, error } = await supabase
        .from('coaching_conversations')
        .insert({ user_id: user!.id, title: title ?? null })
        .select()
        .single()
      if (error) throw error
      return data as CoachingConversation
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.coaching.conversations }),
  })
}

export function useCoachMessages(conversationId: string | null) {
  return useQuery({
    queryKey: queryKeys.coaching.messages(conversationId ?? ''),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coaching_messages')
        .select('id, role, content, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
      if (error) throw error
      return data as CoachingMessage[]
    },
    enabled: !!conversationId,
  })
}

export function useCoachStream(conversationId: string | null) {
  const [localMessages, setLocalMessages] = useState<CoachingMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const qc = useQueryClient()

  const sendMessage = useCallback(async (userText: string) => {
    const userMsg: CoachingMessage = { role: 'user', content: userText }
    setLocalMessages(prev => [...prev, userMsg])

    const supabaseSession = (await supabase.auth.getSession()).data.session
    if (!supabaseSession) throw new Error('Not authenticated')

    setIsStreaming(true)
    // Placeholder for streaming response
    setLocalMessages(prev => [...prev, { role: 'assistant', content: '' }])

    let assistantContent = ''

    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/coach`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${supabaseSession.access_token}`,
          },
          body: JSON.stringify({
            messages: [...localMessages, userMsg].map(m => ({
              role: m.role,
              content: m.content,
            })),
            conversationId,
          }),
        }
      )

      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      if (!response.body) throw new Error('No response body')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

        for (const line of lines) {
          const payload: CoachSSEEvent = JSON.parse(line.slice(6))
          if (payload.error) throw new Error(payload.error)

          if (payload.done) {
            setIsStreaming(false)
            // Refresh persisted messages from DB
            if (conversationId) {
              qc.invalidateQueries({ queryKey: queryKeys.coaching.messages(conversationId) })
            }
          } else if (payload.text) {
            assistantContent += payload.text
            setLocalMessages(prev => {
              const updated = [...prev]
              updated[updated.length - 1] = { role: 'assistant', content: assistantContent }
              return updated
            })
          }
        }
      }
    } catch (err) {
      setIsStreaming(false)
      setLocalMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I ran into an error. Please try again.',
        }
        return updated
      })
    }
  }, [localMessages, conversationId, qc])

  return { localMessages, setLocalMessages, isStreaming, sendMessage }
}
