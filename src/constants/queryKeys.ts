import type { SessionType, TimeRange } from '../types/workout'

export const queryKeys = {
  sessions: {
    all: ['sessions'] as const,
    list: (filters?: { type?: SessionType; limit?: number }) =>
      ['sessions', 'list', filters] as const,
    detail: (id: string) => ['sessions', 'detail', id] as const,
    recent: (limit: number) => ['sessions', 'recent', limit] as const,
  },

  liftSessions: {
    detail: (sessionId: string) => ['lift-sessions', 'detail', sessionId] as const,
    sets: (liftSessionId: string) => ['lift-sets', liftSessionId] as const,
  },

  runLogs: {
    detail: (sessionId: string) => ['run-logs', 'detail', sessionId] as const,
  },

  mobilityLogs: {
    detail: (sessionId: string) => ['mobility-logs', 'detail', sessionId] as const,
  },

  personalRecords: {
    all: ['prs'] as const,
    byExercise: (exerciseId: string) => ['prs', 'exercise', exerciseId] as const,
    recent: (since: string) => ['prs', 'recent', since] as const,
  },

  exercises: {
    all: ['exercises'] as const,
    search: (q: string) => ['exercises', 'search', q] as const,
  },

  progress: {
    volume: (range: TimeRange) => ['progress', 'volume', range] as const,
    pace: (range: TimeRange) => ['progress', 'pace', range] as const,
  },

  coaching: {
    conversations: ['coaching', 'conversations'] as const,
    messages: (conversationId: string) =>
      ['coaching', 'messages', conversationId] as const,
  },

  profile: ['profile'] as const,
}
