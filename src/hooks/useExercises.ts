import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { queryKeys } from '../constants/queryKeys'
import type { Exercise } from '../types/workout'

export function useExercises() {
  return useQuery({
    queryKey: queryKeys.exercises.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .order('name', { ascending: true })
      if (error) throw error
      return data as Exercise[]
    },
    staleTime: 1000 * 60 * 30, // exercises rarely change
  })
}

export function useExerciseSearch(query: string) {
  return useQuery({
    queryKey: queryKeys.exercises.search(query),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .ilike('name', `%${query}%`)
        .order('name', { ascending: true })
        .limit(20)
      if (error) throw error
      return data as Exercise[]
    },
    enabled: query.length >= 1,
    staleTime: 1000 * 60 * 5,
  })
}
