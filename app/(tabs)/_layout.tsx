import { Tabs } from 'expo-router'
import { View, Text, StyleSheet } from 'react-native'
import { colors, typography } from '../../src/constants/theme'

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: '⊞',
    Log: '＋',
    History: '≡',
    Progress: '↗',
    Coach: '◉',
  }
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>{icons[label] ?? label[0]}</Text>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
    </View>
  )
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 60,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Home" focused={focused} /> }}
      />
      <Tabs.Screen
        name="log"
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Log" focused={focused} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="History" focused={focused} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Progress" focused={focused} /> }}
      />
      <Tabs.Screen
        name="coach"
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Coach" focused={focused} /> }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', gap: 2, paddingTop: 6 },
  icon: { fontSize: 20, color: colors.textTertiary },
  iconFocused: { color: colors.accent },
  label: { fontSize: 9, color: colors.textTertiary },
  labelFocused: { color: colors.accent, fontWeight: typography.semibold },
})
