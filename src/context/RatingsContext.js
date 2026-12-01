import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'bachelor_cooking_ratings';
const RatingsContext = createContext(null);

// Shape stored: { [recipeId]: { average, count, reviews: [{ id, rating, comment, photoUri, createdAt }] } }

export function RatingsProvider({ children }) {
  const [ratings, setRatings] = useState({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (value) setRatings(JSON.parse(value));
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next) => {
    setRatings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addReview = useCallback(
    (recipeId, { rating, comment, photoUri }) => {
      setRatings((prev) => {
        const existing = prev[recipeId] || { average: 0, count: 0, reviews: [] };
        const review = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          rating: Math.min(5, Math.max(1, Number(rating) || 1)),
          comment: (comment || '').trim(),
          photoUri: photoUri || null,
          createdAt: new Date().toISOString(),
        };
        const reviews = [review, ...existing.reviews];
        const count = reviews.length;
        const average = reviews.reduce((s, r) => s + r.rating, 0) / count;
        const next = {
          ...prev,
          [recipeId]: { average, count, reviews },
        };
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const getRating = useCallback(
    (recipeId) => ratings[recipeId] || { average: 0, count: 0, reviews: [] },
    [ratings]
  );

  return (
    <RatingsContext.Provider value={{ ratings, addReview, getRating }}>
      {children}
    </RatingsContext.Provider>
  );
}

export const useRatings = () => useContext(RatingsContext);
