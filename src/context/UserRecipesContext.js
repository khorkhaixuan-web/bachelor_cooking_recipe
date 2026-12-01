import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bachelor_cooking_user_recipes';
const UserRecipesContext = createContext(null);

export function UserRecipesProvider({ children }) {
  const [userRecipes, setUserRecipes] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v) setUserRecipes(JSON.parse(v));
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next) => {
    setUserRecipes(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addRecipe = useCallback(
    (recipe) => {
      const full = {
        ...recipe,
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isUser: true,
        categoryId: recipe.categoryId || 'user',
        categoryTitle: 'My Recipes',
      };
      setUserRecipes((prev) => {
        const next = [full, ...prev];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
      return full;
    },
    []
  );

  const removeRecipe = useCallback((id) => {
    setUserRecipes((prev) => {
      const next = prev.filter((r) => r.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <UserRecipesContext.Provider value={{ userRecipes, addRecipe, removeRecipe }}>
      {children}
    </UserRecipesContext.Provider>
  );
}

export const useUserRecipes = () => useContext(UserRecipesContext);
