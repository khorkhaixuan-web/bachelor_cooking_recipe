import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Share,
  Alert,
  TextInput,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useShoppingList } from '../context/ShoppingListContext';

function confirmAction(title, message, onConfirm) {
  if (Platform.OS === 'web') {
    // window.confirm is more reliable on Expo web than Alert.alert buttons
    const ok =
      typeof window !== 'undefined' &&
      window.confirm(`${title}\n\n${message}`);
    if (ok) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'OK', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function ShoppingListScreen({ navigation }) {
  const { colors, shadow } = useTheme();
  const { items, addItems, toggleItem, removeItem, clearChecked, clearAll } = useShoppingList();
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');

  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  const shareList = async () => {
    if (unchecked.length === 0) {
      Alert.alert('Empty', 'Nothing left to buy!');
      return;
    }
    const text = unchecked
      .map((i) => `• ${i.amount ? `${i.amount} ${i.unit} `.trim() : ''}${i.name}`)
      .join('\n');
    try {
      await Share.share({ message: `🛒 Shopping List\n\n${text}` });
    } catch (_) {}
  };

  const handleClearDone = () => {
    if (checked.length === 0) {
      Alert.alert('Nothing checked', 'Tick items as done first, then clear them.');
      return;
    }
    confirmAction(
      'Remove checked items?',
      `Delete ${checked.length} checked item${checked.length !== 1 ? 's' : ''}?`,
      () => {
        clearChecked();
      }
    );
  };

  const handleClearAll = () => {
    if (items.length === 0) {
      Alert.alert('Already empty', 'There is nothing to clear.');
      return;
    }
    confirmAction(
      'Clear entire list?',
      `Remove all ${items.length} item${items.length !== 1 ? 's' : ''}? This cannot be undone.`,
      () => {
        clearAll();
      }
    );
  };

  const handleAddManual = () => {
    const name = newItemName.trim();
    if (!name) {
      Alert.alert('Name needed', 'Type an item name first.');
      return;
    }
    addItems([
      {
        name,
        amount: newItemAmount.trim() || '',
        unit: '',
        recipeName: 'Manual',
        recipeId: '',
      },
    ]);
    setNewItemName('');
    setNewItemAmount('');
    Keyboard.dismiss();
  };

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
        shadow,
      ]}
    >
      <TouchableOpacity style={styles.checkArea} onPress={() => toggleItem(item.id)}>
        <Text style={styles.checkIcon}>{item.checked ? '✅' : '⬜'}</Text>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.name,
              { color: colors.text },
              item.checked && styles.checkedText,
            ]}
          >
            {item.amount ? `${item.amount} ${item.unit} `.trim() : ''}
            {item.name}
          </Text>
          {!!item.recipeName && (
            <Text style={[styles.from, { color: colors.muted }]}>from {item.recipeName}</Text>
          )}
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => removeItem(item.id)} hitSlop={12}>
        <Text style={{ fontSize: 18, color: colors.danger }}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Shopping</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>🛒 Shopping List</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>
          {unchecked.length} to buy · {checked.length} done
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={shareList}
          activeOpacity={0.8}
        >
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: checked.length > 0 ? (colors.teal || '#0D9488') : (colors.border || '#ccc') },
          ]}
          onPress={handleClearDone}
          activeOpacity={0.8}
        >
          <Text style={styles.actionText}>Clear done</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: items.length > 0 ? (colors.danger || '#DC2626') : (colors.border || '#ccc') },
          ]}
          onPress={handleClearAll}
          activeOpacity={0.8}
        >
          <Text style={styles.actionText}>Clear all</Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.addRow,
          { backgroundColor: colors.card, borderColor: colors.border },
          shadow,
        ]}
      >
        <TextInput
          style={[styles.addAmount, { color: colors.text, borderColor: colors.border }]}
          placeholder="Qty"
          placeholderTextColor={colors.muted}
          value={newItemAmount}
          onChangeText={setNewItemAmount}
          keyboardType="default"
        />
        <TextInput
          style={[styles.addName, { color: colors.text, borderColor: colors.border }]}
          placeholder="Add item (e.g. eggs)"
          placeholderTextColor={colors.muted}
          value={newItemName}
          onChangeText={setNewItemName}
          onSubmitEditing={handleAddManual}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={handleAddManual}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={[...unchecked, ...checked]}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🛒</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Your list is empty.{'\n'}Add ingredients from any recipe or type above.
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
  header: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 4 },
  title: { fontSize: 26, fontWeight: '900' },
  sub: { fontSize: 14, marginTop: 2 },
  actions: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginVertical: 10 },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  addAmount: {
    width: 56,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  addName: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  checkArea: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkIcon: { fontSize: 22 },
  name: { fontSize: 16, fontWeight: '600' },
  checkedText: { textDecorationLine: 'line-through', opacity: 0.5 },
  from: { fontSize: 12, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 30 },
  emptyText: { textAlign: 'center', marginTop: 12, fontSize: 15, lineHeight: 22 },
});
