import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { useUserRecipes } from '../context/UserRecipesContext';
import { ALL_RECIPES } from '../data/recipes';
import { difficultyColor } from '../theme';

export default function FavouritesScreen({ navigation }) {
  const { colors, shadow } = useTheme();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const { userRecipes } = useUserRecipes();

  const recipes = useMemo(() => {
    const all = [...ALL_RECIPES, ...userRecipes];
    return favorites
      .map((id) => all.find((r) => r.id === id))
      .filter(Boolean);
  }, [favorites, userRecipes]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }, shadow]}
      activeOpacity={0.85}
      onPress={() => navigation.navigate('RecipeDetail', { recipe: item })}
    >
      <Text style={styles.emoji}>{item.emoji || '🍽️'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.meta, { color: colors.muted }]}>
          ⏱ {item.prepTime} min · {item.difficulty}
        </Text>
      </View>
      <TouchableOpacity onPress={() => toggleFavorite(item.id)} hitSlop={10}>
        <Text style={{ fontSize: 22 }}>{isFavorite(item.id) ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Favourites</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>❤️ Favourites</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>
          {recipes.length} saved recipe{recipes.length !== 1 ? 's' : ''}
        </Text>
      </View>
      <FlatList
        data={recipes}
        keyExtractor={(r) => r.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🤍</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              No favourites yet.{'\n'}Tap the heart on any recipe to save it.
            </Text>
          </View>
        }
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
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backText: { fontWeight: '800', fontSize: 16 },
  screenTitle: { fontSize: 18, fontWeight: '900' },
  header: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '900' },
  sub: { fontSize: 14, marginTop: 2 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    gap: 12,
  },
  emoji: { fontSize: 32 },
  name: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 13, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 30 },
  emptyText: { textAlign: 'center', marginTop: 12, fontSize: 15, lineHeight: 22 },
});
