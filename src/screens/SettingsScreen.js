import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const MODES = [
  { id: 'system', label: 'System', icon: '📱', desc: 'Match device' },
  { id: 'light', label: 'Light', icon: '☀️', desc: 'Bright & clean' },
  { id: 'dark', label: 'Dark', icon: '🌙', desc: 'Easy on eyes' },
];

export default function SettingsScreen({ navigation }) {
  const { colors, mode, setThemeMode, isDark, shadow, shadowSm } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Appearance & shortcuts
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, shadowSm]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance</Text>
          <Text style={[styles.hint, { color: colors.muted }]}>
            Currently using {isDark ? 'dark' : 'light'} mode
          </Text>
          <View style={styles.modeRow}>
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[
                    styles.modeBtn,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primarySoft : colors.bg,
                    },
                  ]}
                  onPress={() => setThemeMode(m.id)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modeIcon}>{m.icon}</Text>
                  <Text
                    style={[
                      styles.modeLabel,
                      { color: active ? colors.primary : colors.text },
                    ]}
                  >
                    {m.label}
                  </Text>
                  <Text style={[styles.modeDesc, { color: colors.muted }]}>{m.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, shadowSm]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Shortcuts</Text>
          {[
            { icon: 'ℹ️', label: 'About the app', route: 'About' },
            { icon: '✍️', label: 'Add your own recipe', route: 'AddRecipe' },
            { icon: '📅', label: 'Meal planner', route: 'MealPlanner' },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.linkRow,
                i < arr.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.divider || colors.border,
                },
              ]}
              onPress={() => navigation.navigate(item.route)}
              activeOpacity={0.7}
            >
              <Text style={styles.linkIcon}>{item.icon}</Text>
              <Text style={[styles.linkText, { color: colors.text }]}>{item.label}</Text>
              <Text style={{ color: colors.muted, fontWeight: '700' }}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.footerCard, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.footerTitle, { color: colors.primary }]}>Bachelor Cooking</Text>
          <Text style={[styles.footerSub, { color: colors.muted }]}>
            v2.0 · All data stays on this device
          </Text>
          <Text style={[styles.footerSub, { color: colors.muted, marginTop: 6 }]}>
            © 2026 Bachelor Cooking. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, marginBottom: 20, fontWeight: '500' },
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  hint: { fontSize: 13, marginBottom: 14 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  modeIcon: { fontSize: 24, marginBottom: 6 },
  modeLabel: { fontWeight: '800', fontSize: 13 },
  modeDesc: { fontSize: 10, marginTop: 2, fontWeight: '500' },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  linkIcon: { fontSize: 20 },
  linkText: { flex: 1, fontSize: 15, fontWeight: '600' },
  footerCard: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  footerTitle: { fontSize: 15, fontWeight: '800' },
  footerSub: { fontSize: 12, marginTop: 4 },
});
