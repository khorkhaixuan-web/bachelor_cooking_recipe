import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bachelor_cooking_meal_plan';
const MealPlannerContext = createContext(null);

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// plan: { Mon: [recipeId, ...], ... }

function emptyPlan() {
  return DAYS.reduce((acc, d) => ({ ...acc, [d]: [] }), {});
}

export function MealPlannerProvider({ children }) {
  const [plan, setPlan] = useState(emptyPlan());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v) setPlan({ ...emptyPlan(), ...JSON.parse(v) });
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next) => {
    setPlan(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addToDay = useCallback((day, recipeId) => {
    setPlan((prev) => {
      const list = prev[day] || [];
      if (list.includes(recipeId)) return prev;
      const next = { ...prev, [day]: [...list, recipeId] };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeFromDay = useCallback((day, recipeId) => {
    setPlan((prev) => {
      const next = {
        ...prev,
        [day]: (prev[day] || []).filter((id) => id !== recipeId),
      };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearDay = useCallback((day) => {
    setPlan((prev) => {
      const next = { ...prev, [day]: [] };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearAll = useCallback(() => persist(emptyPlan()), [persist]);

  return (
    <MealPlannerContext.Provider
      value={{ plan, days: DAYS, addToDay, removeFromDay, clearDay, clearAll }}
    >
      {children}
    </MealPlannerContext.Provider>
  );
}

export const useMealPlanner = () => useContext(MealPlannerContext);
