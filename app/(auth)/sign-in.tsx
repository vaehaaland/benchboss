import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Input } from '../../src/components/ui/Input'
import { Button } from '../../src/components/ui/Button'
import { supabase } from '../../src/lib/supabase'
import { colors, spacing, typography } from '../../src/constants/theme'

export default function SignInScreen() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Enter your email and password.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      Alert.alert('Sign in failed', error.message)
    } else {
      router.replace('/(tabs)/')
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>BenchBoss</Text>
          <Text style={styles.tagline}>Track. Lift. Run. Improve.</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
          />
          <Button label="Sign In" onPress={handleSignIn} loading={loading} fullWidth />
        </View>

        <Pressable onPress={() => router.push('/(auth)/sign-up')}>
          <Text style={styles.link}>No account? <Text style={styles.linkAccent}>Sign up</Text></Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  header: { gap: spacing.sm, alignItems: 'center' },
  logo: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: { fontSize: typography.base, color: colors.textSecondary },
  form: { gap: spacing.lg },
  link: { textAlign: 'center', fontSize: typography.sm, color: colors.textSecondary },
  linkAccent: { color: colors.accent, fontWeight: typography.semibold },
})
