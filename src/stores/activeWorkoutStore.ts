import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { storage } from '../lib/mmkv'
import type { SessionType, WorkoutDraft, RunDraft, LiftDraft, MobilityDraft, SetDraft } from '../types/workout'

interface ActiveWorkoutState {
  sessionType: SessionType | null
  startedAt: string | null
  notes: string
  perceivedEffort: number | null
  draft: WorkoutDraft | null

  // Actions
  startWorkout: (type: SessionType) => void
  setNotes: (notes: string) => void
  setPerceivedEffort: (rpe: number | null) => void
  updateRunDraft: (updates: Partial<RunDraft>) => void
  updateMobilityDraft: (updates: Partial<MobilityDraft>) => void
  addSet: (set: SetDraft) => void
  updateSet: (setId: string, updates: Partial<SetDraft>) => void
  removeSet: (setId: string) => void
  clearWorkout: () => void
}

const initialState = {
  sessionType: null,
  startedAt: null,
  notes: '',
  perceivedEffort: null,
  draft: null,
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>()(
  persist(
    (set, get) => ({
      ...initialState,

      startWorkout: (type) =>
        set({
          sessionType: type,
          startedAt: new Date().toISOString(),
          notes: '',
          perceivedEffort: null,
          draft:
            type === 'run'
              ? ({ distance_meters: 0, duration_secs: 0, elevation_gain_m: null, route_name: null } as RunDraft)
              : type === 'lift'
              ? ({ sets: [] } as LiftDraft)
              : ({ duration_secs: 0, focus_areas: [], movements: [] } as MobilityDraft),
        }),

      setNotes: (notes) => set({ notes }),
      setPerceivedEffort: (perceivedEffort) => set({ perceivedEffort }),

      updateRunDraft: (updates) =>
        set({ draft: { ...(get().draft as RunDraft), ...updates } }),

      updateMobilityDraft: (updates) =>
        set({ draft: { ...(get().draft as MobilityDraft), ...updates } }),

      addSet: (newSet) => {
        const current = get().draft as LiftDraft
        set({ draft: { sets: [...current.sets, newSet] } })
      },

      updateSet: (setId, updates) => {
        const current = get().draft as LiftDraft
        set({
          draft: {
            sets: current.sets.map(s => s.id === setId ? { ...s, ...updates } : s),
          },
        })
      },

      removeSet: (setId) => {
        const current = get().draft as LiftDraft
        set({ draft: { sets: current.sets.filter(s => s.id !== setId) } })
      },

      clearWorkout: () => set(initialState),
    }),
    {
      name: 'active-workout',
      storage: createJSONStorage(() => ({
        getItem: (key) => storage.getString(key) ?? null,
        setItem: (key, value) => storage.set(key, value),
        removeItem: (key) => storage.delete(key),
      })),
    }
  )
)
