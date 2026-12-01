import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useMealPlanner } from '../context/MealPlannerContext';
import { useUserRecipes } from '../context/UserRecipesContext';
import { ALL_RECIPES, findRecipeById } from '../data/recipes';

export default function MealPlannerScreen({ navigation }) {
  const { colors, shadow } = useTheme();
  const { plan, days, addToDay, removeFromDay, clearDay, clearAll } = useMealPlanner();
  const { userRecipes } = useUserRecipes();
  const [pickerDay, setPickerDay] = useState(null);

  const allRecipes = useMemo(() => [...ALL_RECIPES, ...userRecipes], [userRecipes]);

  const resolve = (id) => allRecipes.find((r) => r.id === id) || findRecipeById(id);

  const openPicker = (day) => setPickerDay(day);
  const closePicker = () => setPickerDay(null);

  const pickRecipe = (recipe) => {
    if (pickerDay) {
      addToDay(pickerDay, recipe.id);
      closePicker();
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Meal Planner</Text>
        <TouchableOpacity onPress={() => Alert.alert('Clear week?', '', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Clear', style: 'destructive', onPress: clearAll },
        ])}>
          <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 13 }}>Clear</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>📅 Meal Planner</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {days.map((day) => {
          const ids = plan[day] || [];
          return (
            <View
              key={day}
              style={[styles.dayCard, { backgroundColor: colors.card, borderColor: colors.border }, shadow]}
            >
              <View style={styles.dayHeader}>
                <Text style={[styles.dayName, { color: colors.text }]}>{day}</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {ids.length > 0 && (
                    <TouchableOpacity onPress={() => clearDay(day)}>
                      <Text style={{ color: colors.muted, fontSize: 13 }}>Clear</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => openPicker(day)}>
                    <Text style={{ color: colors.primary, fontWeight: '800' }}>+ Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
              {ids.length === 0 ? (
                <Text style={[styles.emptyDay, { color: colors.muted }]}>No meals planned</Text>
              ) : (
                ids.map((id) => {
                  const r = resolve(id);
                  if (!r) return null;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={styles.mealRow}
                      onPress={() => navigation.navigate('RecipeDetail', { recipe: r })}
                    >
                      <Text style={styles.mealEmoji}>{r.emoji || '🍽️'}</Text>
                      <Text style={[styles.mealName, { color: colors.text }]} numberOfLines={1}>
                        {r.name}
                      </Text>
                      <TouchableOpacity onPress={() => removeFromDay(day, id)} hitSlop={8}>
                        <Text style={{ color: colors.danger }}>✕</Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={!!pickerDay} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Add to {pickerDay}
            </Text>
            <FlatList
              data={allRecipes}
              keyExtractor={(r) => r.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickRow} onPress={() => pickRecipe(item)}>
                  <Text style={{ fontSize: 24 }}>{item.emoji || '🍽️'}</Text>
                  <Text style={[styles.pickName, { color: colors.text }]}>{item.name}</Text>
                </TouchableOpacity>
              )}
              style={{ maxHeight: 400 }}
            />
            <TouchableOpacity style={styles.closeBtn} onPress={closePicker}>
              <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: { fontSize: 26, fontWeight: '900' },
  dayCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayName: { fontSize: 18, fontWeight: '800' },
  emptyDay: { fontSize: 13, fontStyle: 'italic' },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  mealEmoji: { fontSize: 22 },
  mealName: { flex: 1, fontSize: 15, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', marginBottom: 12 },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  pickName: { fontSize: 16, fontWeight: '600' },
  closeBtn: { alignItems: 'center', paddingTop: 16 },
});
