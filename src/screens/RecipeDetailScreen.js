import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { useRatings } from '../context/RatingsContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { useHistory } from '../context/HistoryContext';
import { useMealPlanner } from '../context/MealPlannerContext';


function formatAmount(n) {
  if (n >= 20) return String(Math.round(n));
  const whole = Math.floor(n);
  const frac = n - whole;
  const fractions = [
    [0, ''],
    [0.25, '1/4'],
    [0.33, '1/3'],
    [0.5, '1/2'],
    [0.66, '2/3'],
    [0.75, '3/4'],
    [1, ''],
  ];
  let best = fractions[0];
  for (const f of fractions) if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f;
  if (best[0] === 1) return String(whole + 1);
  if (best[0] === 0) return whole === 0 ? String(Math.round(n * 100) / 100) : String(whole);
  return whole > 0 ? `${whole} ${best[1]}` : best[1];
}

function StarRow({ value, onChange, size = 28 }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange && onChange(star)} activeOpacity={0.7}>
          <Text style={{ fontSize: size, color: star <= value ? '#FFB703' : '#D0C4B0' }}>
            {star <= value ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function RecipeDetailScreen({ route, navigation }) {
  const recipe = route.params?.recipe;
  const { colors, shadow, difficultyColor } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { getRating, addReview } = useRatings();
  const { addItems } = useShoppingList();
  const { viewRecipe, markCooked, getCooked } = useHistory();
  const { days, addToDay } = useMealPlanner();

  const [servings, setServings] = useState(recipe?.servings ?? 1);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [doneSteps, setDoneSteps] = useState({});
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState('');
  const [photoUri, setPhotoUri] = useState(null);
  const [timerSecs, setTimerSecs] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    if (recipe?.id) viewRecipe(recipe.id);
  }, [recipe?.id]);

  useEffect(() => {
    if (timerRunning && timerSecs > 0) {
      intervalRef.current = setInterval(() => {
        setTimerSecs((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setTimerRunning(false);
            Alert.alert('⏰ Timer done!', timerLabel || 'Time is up!');
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [timerRunning]);

  const startTimer = (minutes, label = '') => {
    setTimerSecs(Math.round(minutes * 60));
    setTimerLabel(label);
    setTimerRunning(true);
  };

  const stopTimer = () => {
    setTimerRunning(false);
    clearInterval(intervalRef.current);
  };

  const ratingInfo = recipe ? getRating(recipe.id) : { average: 0, count: 0, reviews: [] };
  const cookedInfo = recipe ? getCooked(recipe.id) : { count: 0 };

  const pickPhoto = async () => {
    const url =
      typeof window !== 'undefined'
        ? window.prompt('Paste an image URL (or leave empty):')
        : null;
    if (url && url.trim()) setPhotoUri(url.trim());
  };

  const takePhoto = async () => {
    // Same as gallery on web / when camera unavailable
    pickPhoto();
  };

  const submitReview = () => {
    if (userRating < 1) {
      Alert.alert('Rating required', 'Please select a star rating (1–5).');
      return;
    }
    addReview(recipe.id, {
      rating: userRating,
      comment: comment.trim(),
      photoUri: photoUri || null,
    });
    setUserRating(0);
    setComment('');
    setPhotoUri(null);
    Alert.alert('Thanks!', 'Your rating has been saved.');
  };

  const addToShopping = () => {
    const scale = servings / (recipe.servings || 1);
    const selected = recipe.ingredients
      .map((ing, idx) => ({ ...ing, idx }))
      .filter((ing) => checkedIngredients[ing.idx] !== false); // all by default, or only checked
    // Prefer only checked if any are checked; otherwise all
    const anyChecked = Object.values(checkedIngredients).some(Boolean);
    const toAdd = (anyChecked
      ? recipe.ingredients.filter((_, i) => checkedIngredients[i])
      : recipe.ingredients
    ).map((ing) => ({
      name: ing.name,
      amount: formatAmount((ing.amount || 1) * scale),
      unit: ing.unit || '',
      recipeName: recipe.name,
      recipeId: recipe.id,
    }));
    addItems(toAdd);
    Alert.alert('Added!', `${toAdd.length} ingredient(s) added to your shopping list.`);
  };

  const shareRecipe = async () => {
    const scale = servings / (recipe.servings || 1);
    const ings = recipe.ingredients
      .map((i) => `• ${formatAmount((i.amount || 1) * scale)} ${i.unit || ''} ${i.name}`.trim())
      .join('\n');
    const steps = recipe.instructions.map((s, i) => `${i + 1}. ${s}`).join('\n');
    const msg = `${recipe.emoji || '🍽️'} ${recipe.name}\n\n${recipe.description}\n\n⏱ ${recipe.prepTime} min · ${recipe.difficulty} · ${servings} servings\n\nIngredients:\n${ings}\n\nSteps:\n${steps}\n\n— Bachelor Cooking`;
    try {
      await Share.share({ message: msg, title: recipe.name });
    } catch (_) {}
  };

  const onMarkCooked = () => {
    markCooked(recipe.id);
    Alert.alert('Nice!', 'Marked as cooked. Keep it up!');
  };

  const addToPlan = () => {
    Alert.alert(
      'Add to meal plan',
      'Which day?',
      days.map((d) => ({
        text: d,
        onPress: () => {
          addToDay(d, recipe.id);
          Alert.alert('Done', `Added to ${d}.`);
        },
      })).concat([{ text: 'Cancel', style: 'cancel' }])
    );
  };

  if (!recipe || !Array.isArray(recipe.ingredients) || !Array.isArray(recipe.instructions)) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.errorBox}>
          <Text style={{ fontSize: 48 }}>😕</Text>
          <Text style={[styles.errorTitle, { color: colors.text }]}>Recipe not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const scale = servings / (recipe.servings || 1);
  const totalSteps = recipe.instructions.length;
  const stepsDone = Object.values(doneSteps).filter(Boolean).length;
  const progress = totalSteps ? stepsDone / totalSteps : 0;
  const fav = isFavorite(recipe.id);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]} numberOfLines={1}>
          Details
        </Text>
        <TouchableOpacity onPress={shareRecipe}>
          <Text style={{ fontSize: 20 }}>📤</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: colors.primary }, shadow]}>
          <Text style={styles.heroEmoji}>{recipe.emoji || '🍽️'}</Text>
          <Text style={styles.name}>{recipe.name}</Text>
          <Text style={[styles.desc, { color: colors.heroText }]}>{recipe.description}</Text>
          <View style={styles.badgeRow}>
            {recipe.diet === 'halal' && (
              <View style={[styles.heroBadge, { backgroundColor: '#2A9D8F' }]}>
                <Text style={styles.heroBadgeText}>Halal</Text>
              </View>
            )}
            {recipe.diet === 'vegetarian' && (
              <View style={[styles.heroBadge, { backgroundColor: '#52B788' }]}>
                <Text style={styles.heroBadgeText}>Vegetarian</Text>
              </View>
            )}
            {recipe.diet === 'non-halal' && (
              <View style={[styles.heroBadge, { backgroundColor: '#D00000' }]}>
                <Text style={styles.heroBadgeText}>Non-Halal</Text>
              </View>
            )}
          </View>
          {ratingInfo.count > 0 && (
            <View style={styles.avgRow}>
              <StarRow value={Math.round(ratingInfo.average)} size={20} />
              <Text style={{ color: '#fff', marginLeft: 8 }}>
                {ratingInfo.average.toFixed(1)} ({ratingInfo.count})
              </Text>
            </View>
          )}
          {cookedInfo.count > 0 && (
            <Text style={{ color: colors.heroText, marginTop: 6, fontSize: 13 }}>
              🍳 Cooked {cookedInfo.count} time{cookedInfo.count !== 1 ? 's' : ''}
            </Text>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: fav ? colors.primary : colors.card, borderColor: colors.border }]}
            onPress={() => toggleFavorite(recipe.id)}
          >
            <Text style={{ color: fav ? '#fff' : colors.text, fontWeight: '700' }}>
              {fav ? '❤️ Saved' : '🤍 Save'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={addToShopping}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>🛒 Shop</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={onMarkCooked}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>🍳 Cooked</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={addToPlan}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>📅 Plan</Text>
          </TouchableOpacity>
        </View>

        {/* Info + servings */}
        <View style={styles.infoRow}>
          <View style={[styles.infoBox, { backgroundColor: colors.card }, shadow]}>
            <Text style={styles.infoIcon}>⏱</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{recipe.prepTime} min</Text>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Prep</Text>
          </View>
          <View style={[styles.infoBox, { backgroundColor: colors.card }, shadow]}>
            <Text style={styles.infoIcon}>🔥</Text>
            <Text style={[styles.infoValue, { color: difficultyColor[recipe.difficulty] || colors.text }]}>
              {recipe.difficulty}
            </Text>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Level</Text>
          </View>
          <View style={[styles.infoBox, { backgroundColor: colors.card }, shadow]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                onPress={() => setServings((s) => Math.max(1, s - 1))}
                style={[styles.servBtn, { backgroundColor: colors.bg }]}
              >
                <Text style={{ fontWeight: '900', color: colors.text }}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.infoValue, { color: colors.text }]}>{servings}</Text>
              <TouchableOpacity
                onPress={() => setServings((s) => s + 1)}
                style={[styles.servBtn, { backgroundColor: colors.bg }]}
              >
                <Text style={{ fontWeight: '900', color: colors.text }}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Servings</Text>
          </View>
        </View>

        {/* Timer */}
        <View style={[styles.timerCard, { backgroundColor: colors.card }, shadow]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>⏱ Cooking Timer</Text>
          {timerRunning || timerSecs > 0 ? (
            <View style={{ alignItems: 'center' }}>
              <Text style={[styles.timerDisplay, { color: colors.primary }]}>{formatTime(timerSecs)}</Text>
              {!!timerLabel && <Text style={{ color: colors.muted }}>{timerLabel}</Text>}
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                {timerRunning ? (
                  <TouchableOpacity onPress={stopTimer}>
                    <Text style={{ color: colors.danger, fontWeight: '800' }}>Pause</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => setTimerRunning(true)}>
                    <Text style={{ color: colors.success, fontWeight: '800' }}>Resume</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => {
                    stopTimer();
                    setTimerSecs(0);
                  }}
                >
                  <Text style={{ color: colors.muted, fontWeight: '700' }}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.timerBtns}>
              {[1, 3, 5, 10, 15, 30].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.timerChip, { backgroundColor: colors.bg, borderColor: colors.border }]}
                  onPress={() => startTimer(m, `${m} min timer`)}
                >
                  <Text style={{ color: colors.text, fontWeight: '700' }}>{m}m</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Ingredients */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card }, shadow]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Ingredients</Text>
            <TouchableOpacity onPress={addToShopping}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>+ List</Text>
            </TouchableOpacity>
          </View>
          {recipe.ingredients.map((ing, idx) => {
            const checked = !!checkedIngredients[idx];
            return (
              <TouchableOpacity
                key={idx}
                style={styles.checkRow}
                onPress={() => setCheckedIngredients((p) => ({ ...p, [idx]: !p[idx] }))}
              >
                <Text style={{ fontSize: 20 }}>{checked ? '✅' : '⬜'}</Text>
                <Text
                  style={[
                    styles.ingText,
                    { color: colors.text },
                    checked && { textDecorationLine: 'line-through', opacity: 0.5 },
                  ]}
                >
                  {formatAmount((ing.amount || 1) * scale)} {ing.unit} {ing.name}
                  {ing.mykasih ? '  🛒' : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Steps + progress */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card }, shadow]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Steps ({stepsDone}/{totalSteps})
          </Text>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%`, backgroundColor: colors.success },
              ]}
            />
          </View>
          {recipe.instructions.map((step, idx) => {
            const done = !!doneSteps[idx];
            return (
              <TouchableOpacity
                key={idx}
                style={styles.checkRow}
                onPress={() => setDoneSteps((p) => ({ ...p, [idx]: !p[idx] }))}
              >
                <Text style={{ fontSize: 20 }}>{done ? '✅' : '⬜'}</Text>
                <Text
                  style={[
                    styles.stepText,
                    { color: colors.text },
                    done && { textDecorationLine: 'line-through', opacity: 0.5 },
                  ]}
                >
                  <Text style={{ fontWeight: '800' }}>{idx + 1}. </Text>
                  {step}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Rate */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card }, shadow]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Rate this recipe</Text>
          <StarRow value={userRating} onChange={setUserRating} />
          <TextInput
            style={[
              styles.commentInput,
              { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border },
            ]}
            placeholder="Write a comment (optional)"
            placeholderTextColor={colors.muted}
            value={comment}
            onChangeText={setComment}
            multiline
          />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <TouchableOpacity
              style={[styles.photoBtn, { borderColor: colors.border }]}
              onPress={pickPhoto}
            >
              <Text style={{ color: colors.text }}>🖼️ Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.photoBtn, { borderColor: colors.border }]}
              onPress={takePhoto}
            >
              <Text style={{ color: colors.text }}>📷 Camera</Text>
            </TouchableOpacity>
          </View>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.preview} />
          ) : null}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={submitReview}
          >
            <Text style={styles.submitText}>Submit rating</Text>
          </TouchableOpacity>
        </View>

        {/* Existing reviews */}
        {ratingInfo.reviews?.length > 0 && (
          <View style={[styles.sectionCard, { backgroundColor: colors.card }, shadow]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Reviews ({ratingInfo.count})
            </Text>
            {ratingInfo.reviews.slice(0, 10).map((rev) => (
              <View key={rev.id} style={[styles.review, { borderColor: colors.border }]}>
                <StarRow value={rev.rating} size={16} />
                {!!rev.comment && (
                  <Text style={{ color: colors.text, marginTop: 4 }}>{rev.comment}</Text>
                )}
                {!!rev.photoUri && (
                  <Image source={{ uri: rev.photoUri }} style={styles.reviewPhoto} />
                )}
                <Text style={{ color: colors.muted, fontSize: 11, marginTop: 4 }}>
                  {new Date(rev.createdAt).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        )}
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
  screenTitle: { fontSize: 18, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 50 },
  hero: { borderRadius: 24, padding: 22, alignItems: 'center', marginBottom: 14 },
  heroEmoji: { fontSize: 56 },
  name: { fontSize: 24, fontWeight: '900', color: '#fff', textAlign: 'center', marginTop: 6 },
  desc: { fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, justifyContent: 'center' },
  heroBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  heroBadgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  avgRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  actionChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  infoBox: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  infoIcon: { fontSize: 18 },
  infoValue: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  infoLabel: { fontSize: 11, marginTop: 2 },
  servBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCard: { borderRadius: 16, padding: 14, marginBottom: 14 },
  timerDisplay: { fontSize: 42, fontWeight: '900', fontVariant: ['tabular-nums'] },
  timerBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timerChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  sectionCard: { borderRadius: 16, padding: 14, marginBottom: 14 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  ingText: { flex: 1, fontSize: 15, lineHeight: 22 },
  stepText: { flex: 1, fontSize: 15, lineHeight: 22 },
  progressBar: { height: 6, borderRadius: 3, marginBottom: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  commentInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  photoBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  preview: { width: '100%', height: 160, borderRadius: 12, marginTop: 10 },
  submitBtn: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  review: { borderTopWidth: 1, paddingTop: 10, marginTop: 10 },
  reviewPhoto: { width: 120, height: 90, borderRadius: 8, marginTop: 6 },
  errorBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '800', marginTop: 8 },
});
