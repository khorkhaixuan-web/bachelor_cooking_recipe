import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RECENT_KEY = 'bachelor_cooking_recent';
const COOKED_KEY = 'bachelor_cooking_cooked';
const HistoryContext = createContext(null);

// recent: string[] of recipe ids (newest first, max 20)
// cooked: { [recipeId]: { count, lastCooked } }

export function HistoryProvider({ children }) {
  const [recent, setRecent] = useState([]);
  const [cooked, setCooked] = useState({});

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(RECENT_KEY),
      AsyncStorage.getItem(COOKED_KEY),
    ]).then(([r, c]) => {
      if (r) setRecent(JSON.parse(r));
      if (c) setCooked(JSON.parse(c));
    }).catch(() => {});
  }, []);

  const viewRecipe = useCallback((id) => {
    setRecent((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 20);
      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const markCooked = useCallback((id) => {
    setCooked((prev) => {
      const existing = prev[id] || { count: 0, lastCooked: null };
      const next = {
        ...prev,
        [id]: {
          count: existing.count + 1,
          lastCooked: new Date().toISOString(),
        },
      };
      AsyncStorage.setItem(COOKED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const getCooked = useCallback(
    (id) => cooked[id] || { count: 0, lastCooked: null },
    [cooked]
  );

  return (
    <HistoryContext.Provider value={{ recent, cooked, viewRecipe, markCooked, getCooked }}>
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => useContext(HistoryContext);
