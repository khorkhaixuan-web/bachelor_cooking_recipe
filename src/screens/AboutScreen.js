import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const FEATURES = [
  ['📖', 'Simple recipes with ingredients and step-by-step instructions'],
  ['🔍', 'Search + filter by category, diet, prep time & difficulty'],
  ['🥗', 'Diet filters: Halal, Non-Halal, Vegetarian'],
  ['🛒', 'Shopping list — add from recipes or type your own items'],
  ['⭐', 'Rate recipes, comments & camera/gallery photos'],
  ['❤️', 'Favourites saved on your device'],
  ['👥', 'Servings adjuster scales ingredient amounts'],
  ['✅', 'Tick-off checklist for ingredients & steps'],
  ['⏱', 'Built-in cooking timers'],
  ['📅', 'Weekly meal planner'],
  ['✍️', 'Add your own custom recipes'],
  ['🌙', 'Light / Dark / System theme'],
  ['📤', 'Share any recipe'],
  ['🍳', 'Track “I cooked this” history'],
];

export default function AboutScreen({ navigation }) {
  const { colors, shadow } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>About</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: colors.primary }, shadow]}>
          <Text style={styles.emoji}>🍳</Text>
          <Text style={styles.appName}>Bachelor Cooking Recipes</Text>
          <Text style={{ color: colors.heroText }}>Version 2.0.0</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }, shadow]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>About the app</Text>
          <Text style={[styles.body, { color: colors.text }]}>
            Bachelor Cooking helps beginners and busy people cook simple meals. Browse recipes,
            plan your week, build a shopping list, time your steps, and save favourites — all offline
            on your phone.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }, shadow]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>What you can do</Text>
          {FEATURES.map(([icon, text]) => (
            <View key={text} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{icon}</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.footer, { color: colors.muted }]}>
          © 2026 Bachelor Cooking. All rights reserved.
        </Text>
        <Text style={[styles.footer, { color: colors.muted, marginTop: 4 }]}>
          Made with ❤️ using React Native & Expo
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backText: { fontWeight: '800', fontSize: 16 },
  screenTitle: { fontSize: 20, fontWeight: '900' },
  scroll: { padding: 16, paddingBottom: 40 },
  hero: {
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  emoji: { fontSize: 56 },
  appName: { fontSize: 22, fontWeight: '900', color: '#fff', textAlign: 'center', marginTop: 6 },
  card: { borderRadius: 20, padding: 16, marginBottom: 14 },
  cardTitle: { fontSize: 17, fontWeight: '900', marginBottom: 8 },
  body: { fontSize: 15, lineHeight: 23 },
  featureRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  featureIcon: { fontSize: 20, width: 34 },
  featureText: { flex: 1, fontSize: 14, lineHeight: 20 },
  footer: { textAlign: 'center', marginTop: 4 },
});
