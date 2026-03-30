export interface CoachingMessage {
  id?: string
  role: 'user' | 'assistant'
  content: string
  created_at?: string
}

export interface CoachingConversation {
  id: string
  user_id: string
  title: string | null
  created_at: string
  updated_at: string
}

export interface CoachRequestPayload {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
  conversationId: string | null
}

export interface CoachSSEEvent {
  text?: string
  done?: boolean
  error?: string
  usage?: {
    input_tokens: number
    output_tokens: number
    cache_read_input_tokens?: number
    cache_creation_input_tokens?: number
  }
}
