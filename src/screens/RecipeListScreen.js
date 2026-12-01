import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, DIET_FILTERS } from '../data/recipes';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { useRatings } from '../context/RatingsContext';
import { useUserRecipes } from '../context/UserRecipesContext';

const TIME_FILTERS = [
  { id: 'all', label: 'Any time' },
  { id: '15', label: '≤ 15 min' },
  { id: '30', label: '≤ 30 min' },
];
const DIFF_FILTERS = [
  { id: 'all', label: 'Any' },
  { id: 'Easy', label: 'Easy' },
  { id: 'Medium', label: 'Medium' },
  { id: 'Hard', label: 'Hard' },
];

export default function RecipeListScreen({ navigation }) {
  const { colors, shadow, shadowSm, difficultyColor } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { getRating } = useRatings();
  const { userRecipes } = useUserRecipes();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeDiet, setActiveDiet] = useState('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [timeFilter, setTimeFilter] = useState('all');
  const [diffFilter, setDiffFilter] = useState('all');

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const builtIn = CATEGORIES.filter((c) => activeCategory === 'all' || c.id === activeCategory).map(
      (c) => ({
        ...c,
        recipes: c.recipes.filter((r) => match(r, q)),
      })
    );

    let userSection = null;
    if (activeCategory === 'all' || activeCategory === 'user') {
      const filtered = userRecipes.filter((r) => match(r, q));
      if (filtered.length > 0) {
        userSection = {
          id: 'user',
          title: 'My Recipes',
          emoji: '✍️',
          color: '#7C3AED',
          recipes: filtered,
        };
      }
    }

    const result = builtIn.filter((c) => c.recipes.length > 0);
    if (userSection) result.unshift(userSection);
    return result;

    function match(r, q) {
      const matchQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      const matchDiet = activeDiet === 'all' || r.diet === activeDiet;
      const matchFav = !onlyFavs || isFavorite(r.id);
      const matchTime = timeFilter === 'all' || (r.prepTime || 99) <= parseInt(timeFilter, 10);
      const matchDiff = diffFilter === 'all' || r.difficulty === diffFilter;
      return matchQuery && matchDiet && matchFav && matchTime && matchDiff;
    }
  }, [query, activeCategory, activeDiet, onlyFavs, timeFilter, diffFilter, isFavorite, userRecipes]);

  const Chip = ({ active, onPress, label, activeColor }) => (
    <TouchableOpacity
      style={[
        styles.chip,
        { backgroundColor: colors.chipBg, borderColor: colors.border },
        active && {
          backgroundColor: activeColor || colors.primary,
          borderColor: activeColor || colors.primary,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.chipText, { color: colors.text }, active && { color: '#fff' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderRecipe = (recipe) => {
    const ratingInfo = getRating(recipe.id);
    return (
      <TouchableOpacity
        key={recipe.id}
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
          shadowSm,
        ]}
        activeOpacity={0.88}
        onPress={() => navigation.navigate('RecipeDetail', { recipe })}
      >
        <View style={[styles.emojiBox, { backgroundColor: colors.primarySoft }]}>
          <Text style={styles.emoji}>{recipe.emoji || '🍽️'}</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={[styles.recipeName, { color: colors.text }]} numberOfLines={1}>
            {recipe.name}
          </Text>
          <Text style={[styles.recipeDesc, { color: colors.muted }]} numberOfLines={2}>
            {recipe.description}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.metaPill, { backgroundColor: colors.bgAlt || colors.bg }]}>
              <Text style={[styles.metaPillText, { color: colors.textSecondary || colors.muted }]}>
                ⏱ {recipe.prepTime}m
              </Text>
            </View>
            <View
              style={[
                styles.metaPill,
                { backgroundColor: (difficultyColor[recipe.difficulty] || colors.teal) + '22' },
              ]}
            >
              <Text
                style={[
                  styles.metaPillText,
                  { color: difficultyColor[recipe.difficulty] || colors.teal },
                ]}
              >
                {recipe.difficulty}
              </Text>
            </View>
            {recipe.diet === 'halal' && (
              <View style={[styles.metaPill, { backgroundColor: colors.tealSoft }]}>
                <Text style={[styles.metaPillText, { color: colors.teal }]}>Halal</Text>
              </View>
            )}
            {recipe.diet === 'vegetarian' && (
              <View style={[styles.metaPill, { backgroundColor: '#D1FAE5' }]}>
                <Text style={[styles.metaPillText, { color: '#059669' }]}>Veg</Text>
              </View>
            )}
            {recipe.isUser && (
              <View style={[styles.metaPill, { backgroundColor: colors.purpleSoft }]}>
                <Text style={[styles.metaPillText, { color: colors.purple }]}>Mine</Text>
              </View>
            )}
          </View>
          {ratingInfo.count > 0 && (
            <Text style={[styles.ratingLine, { color: colors.star || colors.accent }]}>
              ★ {ratingInfo.average.toFixed(1)}
              <Text style={{ color: colors.muted }}> ({ratingInfo.count})</Text>
            </Text>
          )}
        </View>
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation?.();
            toggleFavorite(recipe.id);
          }}
          hitSlop={12}
        >
          <Text style={styles.heart}>{isFavorite(recipe.id) ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const header = (
    <View>
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: colors.inputBg, borderColor: colors.border },
          shadowSm,
        ]}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search recipe or ingredient..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          clearButtonMode="while-editing"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {[{ id: 'all', title: 'All' }, ...CATEGORIES, { id: 'user', title: 'My Recipes' }].map(
          (c) => (
            <Chip
              key={c.id}
              label={c.title}
              active={activeCategory === c.id}
              onPress={() => setActiveCategory(c.id)}
            />
          )
        )}
        <Chip label="❤️ Favs" active={onlyFavs} onPress={() => setOnlyFavs((v) => !v)} />
      </ScrollView>

      <Text style={[styles.filterLabel, { color: colors.muted }]}>DIET</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {DIET_FILTERS.map((d) => (
          <Chip
            key={d.id}
            label={d.label}
            active={activeDiet === d.id}
            onPress={() => setActiveDiet(d.id)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.filterLabel, { color: colors.muted }]}>PREP TIME</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {TIME_FILTERS.map((t) => (
          <Chip
            key={t.id}
            label={t.label}
            active={timeFilter === t.id}
            onPress={() => setTimeFilter(t.id)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.filterLabel, { color: colors.muted }]}>DIFFICULTY</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {DIFF_FILTERS.map((d) => (
          <Chip
            key={d.id}
            label={d.label}
            active={diffFilter === d.id}
            onPress={() => setDiffFilter(d.id)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.screenTitle, { color: colors.text }]}>Recipes</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddRecipe')}
        >
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.section}>
            <View style={[styles.sectionHeader, { backgroundColor: item.color }]}>
              <Text style={styles.sectionTitle}>
                {item.emoji}  {item.title}
              </Text>
              <View style={styles.countPill}>
                <Text style={styles.countText}>{item.recipes.length}</Text>
              </View>
            </View>
            {item.recipes.map(renderRecipe)}
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🍳</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No recipes found</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Try clearing filters or searching something else
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  screenTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  addBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  listContent: { paddingHorizontal: 16, paddingBottom: 40 },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    fontWeight: '500',
  },

  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
    marginLeft: 2,
    marginTop: 2,
  },
  chipRow: { marginBottom: 12, flexGrow: 0 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 8,
  },
  chipText: { fontWeight: '700', fontSize: 13 },

  section: { marginBottom: 22 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#fff' },
  countPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  countText: { color: '#fff', fontWeight: '800', fontSize: 12 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  emojiBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emoji: { fontSize: 28 },
  cardBody: { flex: 1 },
  recipeName: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  recipeDesc: { fontSize: 12, marginTop: 3, lineHeight: 16 },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 8,
    alignItems: 'center',
  },
  metaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  metaPillText: { fontSize: 10, fontWeight: '700' },
  ratingLine: { fontSize: 12, marginTop: 5, fontWeight: '700' },
  heart: { fontSize: 18, marginLeft: 6 },

  empty: { alignItems: 'center', marginTop: 48, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20 },
});
