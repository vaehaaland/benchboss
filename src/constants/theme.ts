export const colors = {
  // Backgrounds
  bg: '#0a0a0a',
  surface: '#141414',
  surfaceElevated: '#1e1e1e',
  border: '#2a2a2a',
  borderLight: '#333333',

  // Text
  textPrimary: '#f5f5f5',
  textSecondary: '#a3a3a3',
  textTertiary: '#666666',

  // Accent (primary)
  accent: '#6366f1',       // indigo
  accentDim: '#312e81',

  // Session type colors
  strength: '#6366f1',     // indigo
  strengthDim: 'rgba(99,102,241,0.15)',
  run: '#10b981',          // emerald
  runDim: 'rgba(16,185,129,0.15)',
  mobility: '#f59e0b',     // amber
  mobilityDim: 'rgba(245,158,11,0.15)',

  // Status
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',

  // PR highlight
  pr: '#facc15',           // gold
  prDim: 'rgba(250,204,21,0.15)',
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
} as const

export const typography = {
  // Font sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 30,
  xxxl: 36,

  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const

export const sessionTypeColor = (type: 'run' | 'lift' | 'mobility') => ({
  run: colors.run,
  lift: colors.strength,
  mobility: colors.mobility,
}[type])

export const sessionTypeDimColor = (type: 'run' | 'lift' | 'mobility') => ({
  run: colors.runDim,
  lift: colors.strengthDim,
  mobility: colors.mobilityDim,
}[type])
