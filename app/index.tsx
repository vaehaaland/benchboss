import { Redirect } from 'expo-router'
import { useAuth } from '../src/hooks/useAuth'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { colors } from '../src/constants/theme'

export default function Index() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    )
  }

  return session ? <Redirect href="/(tabs)/" /> : <Redirect href="/(auth)/sign-in" />
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
})
