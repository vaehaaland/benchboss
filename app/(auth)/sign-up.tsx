import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Input } from '../../src/components/ui/Input'
import { Button } from '../../src/components/ui/Button'
import { supabase } from '../../src/lib/supabase'
import { colors, spacing, typography } from '../../src/constants/theme'

export default function SignUpScreen() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignUp() {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Fill in all required fields.')
      return
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName || null } },
    })
    setLoading(false)
    if (error) {
      Alert.alert('Sign up failed', error.message)
    } else {
      Alert.alert(
        'Check your email',
        'We sent you a confirmation link. Click it to activate your account.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/sign-in') }]
      )
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.sub}>Join BenchBoss</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Name (optional)"
            placeholder="Alex"
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
          />
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button label="Create Account" onPress={handleSignUp} loading={loading} fullWidth />
        </View>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Already have an account? <Text style={styles.linkAccent}>Sign in</Text></Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xxl },
  header: { gap: spacing.sm },
  title: { fontSize: typography.xxl, fontWeight: typography.bold, color: colors.textPrimary },
  sub: { fontSize: typography.base, color: colors.textSecondary },
  form: { gap: spacing.lg },
  link: { textAlign: 'center', fontSize: typography.sm, color: colors.textSecondary },
  linkAccent: { color: colors.accent, fontWeight: typography.semibold },
})
