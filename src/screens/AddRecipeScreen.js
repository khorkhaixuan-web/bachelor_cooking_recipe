import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useUserRecipes } from '../context/UserRecipesContext';

const DIETS = [
  { id: 'halal', label: 'Halal' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'non-halal', label: 'Non-Halal' },
];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const EMOJIS = ['🍳', '🍝', '🥗', '🍲', '🍜', '🍛', '🥪', '🥞', '🍕', '🥘'];

export default function AddRecipeScreen({ navigation }) {
  const { colors, shadow } = useTheme();
  const { addRecipe } = useUserRecipes();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('🍳');
  const [prepTime, setPrepTime] = useState('15');
  const [servings, setServings] = useState('2');
  const [difficulty, setDifficulty] = useState('Easy');
  const [diet, setDiet] = useState('halal');
  const [ingredientsText, setIngredientsText] = useState('');
  const [instructionsText, setInstructionsText] = useState('');

  const save = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a recipe name.');
      return;
    }
    const ingredients = ingredientsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        // Try "2 cups flour" or just "flour"
        const m = line.match(/^([\d./]+)\s*(\w+)?\s+(.+)$/);
        if (m) {
          return { name: m[3], amount: parseFloat(m[1]) || 1, unit: m[2] || '', mykasih: false };
        }
        return { name: line, amount: 1, unit: '', mykasih: false };
      });
    const instructions = instructionsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (ingredients.length === 0 || instructions.length === 0) {
      Alert.alert('Incomplete', 'Add at least one ingredient and one step (one per line).');
      return;
    }

    const recipe = addRecipe({
      name: name.trim(),
      description: description.trim() || 'My custom recipe',
      emoji,
      prepTime: parseInt(prepTime, 10) || 15,
      servings: parseInt(servings, 10) || 2,
      difficulty,
      diet,
      mykasihEligible: false,
      ingredients,
      instructions,
    });

    Alert.alert('Saved!', `"${recipe.name}" added to My Recipes.`, [
      {
        text: 'View it',
        onPress: () => navigation.navigate('RecipeDetail', { recipe }),
      },
      { text: 'OK' },
    ]);
    setName('');
    setDescription('');
    setIngredientsText('');
    setInstructionsText('');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Add Recipe</Text>
        <View style={{ width: 60 }} />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.text }]}>✍️ Add Your Recipe</Text>

          <Text style={[styles.label, { color: colors.muted }]}>Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Spicy Maggi"
            placeholderTextColor={colors.muted}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Description</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Short description"
            placeholderTextColor={colors.muted}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Emoji</Text>
          <View style={styles.emojiRow}>
            {EMOJIS.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.emojiBtn, emoji === e && { backgroundColor: colors.primary }]}
                onPress={() => setEmoji(e)}
              >
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.muted }]}>Prep (min)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                value={prepTime}
                onChangeText={setPrepTime}
                keyboardType="number-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.muted }]}>Servings</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                value={servings}
                onChangeText={setServings}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>Difficulty</Text>
          <View style={styles.chipRow}>
            {DIFFICULTIES.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.chip, difficulty === d && { backgroundColor: colors.primary }]}
                onPress={() => setDifficulty(d)}
              >
                <Text style={[styles.chipText, { color: difficulty === d ? '#fff' : colors.text }]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>Diet</Text>
          <View style={styles.chipRow}>
            {DIETS.map((d) => (
              <TouchableOpacity
                key={d.id}
                style={[styles.chip, diet === d.id && { backgroundColor: colors.primary }]}
                onPress={() => setDiet(d.id)}
              >
                <Text style={[styles.chipText, { color: diet === d.id ? '#fff' : colors.text }]}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>Ingredients * (one per line)</Text>
          <Text style={[styles.hint, { color: colors.muted }]}>e.g. 2 cups rice  or  Salt</Text>
          <TextInput
            style={[styles.input, styles.area, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
            value={ingredientsText}
            onChangeText={setIngredientsText}
            multiline
            placeholder={'2 eggs\n1 tbsp butter\nSalt'}
            placeholderTextColor={colors.muted}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Instructions * (one step per line)</Text>
          <TextInput
            style={[styles.input, styles.area, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
            value={instructionsText}
            onChangeText={setInstructionsText}
            multiline
            placeholder={'Crack eggs into a bowl\nWhisk and cook...'}
            placeholderTextColor={colors.muted}
          />

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }, shadow]}
            onPress={save}
          >
            <Text style={styles.saveText}>Save Recipe</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  title: { fontSize: 26, fontWeight: '900', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 4, marginTop: 10 },
  hint: { fontSize: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  area: { minHeight: 100, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 12 },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0e6d8',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#f0e6d8',
  },
  chipText: { fontWeight: '600' },
  saveBtn: {
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
