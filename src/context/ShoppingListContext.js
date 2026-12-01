import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bachelor_cooking_shopping';
const ShoppingListContext = createContext(null);

// Item shape: { id, name, amount, unit, recipeName, recipeId, checked }

export function ShoppingListProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v) setItems(JSON.parse(v));
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next) => {
    setItems(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addItems = useCallback(
    (newItems) => {
      setItems((prev) => {
        const next = [...prev];
        for (const item of newItems) {
          const existing = next.find(
            (x) =>
              x.name.toLowerCase() === item.name.toLowerCase() &&
              (x.unit || '') === (item.unit || '') &&
              !x.checked
          );
          if (existing) {
            // Merge amounts when possible
            const a = Number(existing.amount) || 0;
            const b = Number(item.amount) || 0;
            if (!isNaN(a) && !isNaN(b) && a > 0 && b > 0) {
              existing.amount = Math.round((a + b) * 100) / 100;
            }
          } else {
            next.push({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              name: item.name,
              amount: item.amount,
              unit: item.unit || '',
              recipeName: item.recipeName || '',
              recipeId: item.recipeId || '',
              checked: false,
            });
          }
        }
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const toggleItem = useCallback((id) => {
    setItems((prev) => {
      const next = prev.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => {
      const next = prev.filter((x) => x.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearChecked = useCallback(() => {
    setItems((prev) => {
      const next = prev.filter((x) => !x.checked);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([])).catch(() => {});
  }, []);

  return (
    <ShoppingListContext.Provider
      value={{ items, addItems, toggleItem, removeItem, clearChecked, clearAll }}
    >
      {children}
    </ShoppingListContext.Provider>
  );
}

export const useShoppingList = () => useContext(ShoppingListContext);
