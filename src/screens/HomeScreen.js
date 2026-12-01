import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { useHistory } from '../context/HistoryContext';
import { useUserRecipes } from '../context/UserRecipesContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { ALL_RECIPES, findRecipeById, CATEGORIES } from '../data/recipes';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { colors, shadow, shadowSm, isDark } = useTheme();
  const { favorites } = useFavorites();
  const { recent } = useHistory();
  const { userRecipes } = useUserRecipes();
  const { items } = useShoppingList();

  const allRecipes = useMemo(() => [...ALL_RECIPES, ...userRecipes], [userRecipes]);
  const recentRecipes = useMemo(
    () =>
      recent
        .map((id) => allRecipes.find((r) => r.id === id) || findRecipeById(id))
        .filter(Boolean)
        .slice(0, 4),
    [recent, allRecipes]
  );

  const surpriseMe = () => {
    const pool = allRecipes.length ? allRecipes : ALL_RECIPES;
    const recipe = pool[Math.floor(Math.random() * pool.length)];
    navigation.navigate('RecipeDetail', { recipe });
  };

  const toBuy = items.filter((i) => !i.checked).length;

  // Fresh palette for this screen (teal + cream, independent of global primary orange)
  const c = {
    bg: isDark ? '#0F1419' : '#F7F4EF',
    surface: isDark ? '#1A222D' : '#FFFFFF',
    surface2: isDark ? '#243040' : '#EEF6F4',
    ink: isDark ? '#F0F4F8' : '#1A2B2E',
    muted: isDark ? '#8B9AAB' : '#6B7C85',
    brand: isDark ? '#2DD4BF' : '#0D9488',
    brandDark: isDark ? '#14B8A6' : '#0F766E',
    brandSoft: isDark ? '#134E4A' : '#CCFBF1',
    accent: isDark ? '#FBBF24' : '#F59E0B',
    accentSoft: isDark ? '#422006' : '#FEF3C7',
    coral: isDark ? '#FB7185' : '#E11D48',
    line: isDark ? '#2A3544' : '#E5EDE9',
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={c.bg} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Top bar */}
        <View style={styles.topRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.greeting, { color: c.muted }]}>Welcome to Bachelor Cooking! 👋</Text>
            <Text style={[styles.appName, { color: c.ink }]} numberOfLines={1} adjustsFontSizeToFit>Bachelor Cooking Recipes</Text>
          </View>
          <TouchableOpacity
            style={[styles.settingsBtn, { backgroundColor: c.surface, borderColor: c.line }]}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={{ fontSize: 18 }}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Banner strip — different pattern: left text + right emoji card */}
        <View style={[styles.banner, { backgroundColor: c.brand }]}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerKicker}>TODAY</Text>
            <Text style={styles.bannerTitle}>What are we{'\n'}cooking?</Text>
            <TouchableOpacity
              style={styles.bannerCta}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('RecipesTab')}
            >
              <Text style={[styles.bannerCtaText, { color: c.brandDark }]}>View Recipes</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.bannerRight}>
            <Text style={styles.bannerEmoji}>🥗</Text>
          </View>
          {/* decorative circles */}
          <View style={[styles.blob, styles.blob1]} />
          <View style={[styles.blob, styles.blob2]} />
        </View>

        {/* Stats as horizontal pills — new pattern */}
        <View style={styles.pillRow}>
          {[
            { icon: '📖', value: allRecipes.length, label: 'recipes' },
            { icon: '❤️', value: favorites.length, label: 'saved' },
            { icon: '🛒', value: toBuy, label: 'to buy' },
          ].map((s) => (
            <View
              key={s.label}
              style={[styles.pill, { backgroundColor: c.surface, borderColor: c.line }]}
            >
              <Text style={styles.pillIcon}>{s.icon}</Text>
              <Text style={[styles.pillValue, { color: c.ink }]}>{s.value}</Text>
              <Text style={[styles.pillLabel, { color: c.muted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Two big action tiles */}
        <View style={styles.tileRow}>
          <TouchableOpacity
            style={[styles.tile, styles.tileMain, { backgroundColor: c.brand }]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('RecipesTab')}
          >
            <Text style={styles.tileEmoji}>🍽️</Text>
            <Text style={styles.tileTitle}>Browse</Text>
            <Text style={styles.tileSub}>All recipes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tile, { backgroundColor: c.accentSoft, borderColor: c.accent, borderWidth: 1.5 }]}
            activeOpacity={0.9}
            onPress={surpriseMe}
          >
            <Text style={styles.tileEmoji}>🎲</Text>
            <Text style={[styles.tileTitleDark, { color: c.ink }]}>Surprise</Text>
            <Text style={[styles.tileSubDark, { color: c.muted }]}>Random pick</Text>
          </TouchableOpacity>
        </View>

        {/* Category shortcuts — horizontal cards */}
        <Text style={[styles.sectionLabel, { color: c.ink }]}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catCard, { backgroundColor: cat.color }]}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('RecipesTab')}
            >
              <Text style={styles.catEmoji}>{cat.emoji}</Text>
              <Text style={styles.catTitle}>{cat.title}</Text>
              <Text style={styles.catCount}>{cat.recipes.length} recipes</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Shortcut row */}
        <Text style={[styles.sectionLabel, { color: c.ink }]}>Tools</Text>
        <View style={styles.toolGrid}>
          {[
            { icon: '✍️', label: 'Add recipe', route: 'AddRecipe', bg: c.brandSoft },
            { icon: '📅', label: 'Meal plan', route: 'MealPlanner', bg: c.accentSoft },
            { icon: '🛒', label: 'Shopping', route: 'Shopping', bg: isDark ? '#1E3A5F' : '#DBEAFE' },
            { icon: '❤️', label: 'Favourites', route: 'Favourites', bg: isDark ? '#3F1D2E' : '#FCE7F3' },
            { icon: 'ℹ️', label: 'About Us', route: 'About', bg: c.surface2 },
          ].map((t) => (
            <TouchableOpacity
              key={t.label}
              style={[styles.toolCard, { backgroundColor: t.bg, borderColor: c.line }]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(t.route)}
            >
              <Text style={styles.toolIcon}>{t.icon}</Text>
              <Text style={[styles.toolLabel, { color: c.ink }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent */}
        {recentRecipes.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { color: c.ink }]}>Recently viewed</Text>
            {recentRecipes.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.recentRow, { backgroundColor: c.surface, borderColor: c.line }]}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('RecipeDetail', { recipe: r })}
              >
                <View style={[styles.recentAvatar, { backgroundColor: c.surface2 }]}>
                  <Text style={{ fontSize: 24 }}>{r.emoji || '🍽️'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.recentName, { color: c.ink }]} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <Text style={[styles.recentMeta, { color: c.muted }]}>
                    {r.prepTime} min · {r.difficulty}
                  </Text>
                </View>
                <Text style={{ color: c.brand, fontWeight: '800', fontSize: 18 }}>›</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  greeting: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  appName: { fontSize: 24, fontWeight: '900', letterSpacing: -0.4 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },

  banner: {
    borderRadius: 24,
    padding: 22,
    minHeight: 160,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 16,
  },
  bannerLeft: { flex: 1, justifyContent: 'center', zIndex: 2 },
  bannerKicker: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 32,
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  bannerCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  bannerCtaText: { fontWeight: '800', fontSize: 14 },
  bannerRight: {
    width: 90,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  bannerEmoji: { fontSize: 64 },
  blob: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  blob1: { width: 120, height: 120, top: -30, right: -20 },
  blob2: { width: 70, height: 70, bottom: -20, left: 40 },

  pillRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  pillIcon: { fontSize: 14 },
  pillValue: { fontSize: 16, fontWeight: '900' },
  pillLabel: { fontSize: 11, fontWeight: '600' },

  tileRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  tile: {
    flex: 1,
    borderRadius: 20,
    padding: 18,
    minHeight: 120,
    justifyContent: 'flex-end',
  },
  tileMain: {},
  tileEmoji: { fontSize: 28, marginBottom: 10 },
  tileTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  tileSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2, fontWeight: '600' },
  tileTitleDark: { fontSize: 18, fontWeight: '900' },
  tileSubDark: { fontSize: 12, marginTop: 2, fontWeight: '600' },

  sectionLabel: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    marginBottom: 12,
  },

  catScroll: { marginBottom: 22, flexGrow: 0 },
  catCard: {
    width: 130,
    borderRadius: 18,
    padding: 16,
    marginRight: 12,
    minHeight: 110,
    justifyContent: 'flex-end',
  },
  catEmoji: { fontSize: 28, marginBottom: 8 },
  catTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  catCount: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2, fontWeight: '600' },

  toolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 22,
  },
  toolCard: {
    width: (width - 40 - 10) / 2,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  toolIcon: { fontSize: 24, marginBottom: 8 },
  toolLabel: { fontSize: 14, fontWeight: '750', fontWeight: '700' },

  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    gap: 12,
  },
  recentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentName: { fontSize: 15, fontWeight: '700' },
  recentMeta: { fontSize: 12, marginTop: 2, fontWeight: '500' },
});
