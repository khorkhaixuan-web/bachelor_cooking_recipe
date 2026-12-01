import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  lightColors,
  darkColors,
  shadow,
  shadowLg,
  shadowSm,
  difficultyColor,
  typography,
  space,
  radius,
  makeStyles,
} from '../theme';

const STORAGE_KEY = 'bachelor_cooking_theme';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setMode] = useState('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'system') setMode(v);
      })
      .catch(() => {});
  }, []);

  const setThemeMode = useCallback((next) => {
    setMode(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && system === 'dark');
  const colors = isDark ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      mode,
      setThemeMode,
      isDark,
      colors,
      shadow,
      shadowLg,
      shadowSm,
      difficultyColor,
      typography,
      space,
      radius,
      styles: makeStyles(colors),
      toggle: () => setThemeMode(isDark ? 'light' : 'dark'),
    }),
    [mode, setThemeMode, isDark, colors]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
