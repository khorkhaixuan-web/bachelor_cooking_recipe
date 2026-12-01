import React from 'react';
import { Text, View, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { RatingsProvider } from './src/context/RatingsContext';
import { ShoppingListProvider } from './src/context/ShoppingListContext';
import { HistoryProvider } from './src/context/HistoryContext';
import { UserRecipesProvider } from './src/context/UserRecipesContext';
import { MealPlannerProvider } from './src/context/MealPlannerContext';

import HomeScreen from './src/screens/HomeScreen';
import RecipeListScreen from './src/screens/RecipeListScreen';
import RecipeDetailScreen from './src/screens/RecipeDetailScreen';
import AboutScreen from './src/screens/AboutScreen';
import ShoppingListScreen from './src/screens/ShoppingListScreen';
import FavouritesScreen from './src/screens/FavouritesScreen';
import MealPlannerScreen from './src/screens/MealPlannerScreen';
import AddRecipeScreen from './src/screens/AddRecipeScreen';
import SettingsScreen from './src/screens/SettingsScreen';


class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('App crash:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <SafeAreaProvider>
          <View style={{ flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#1a1a1a' }}>
            <Text style={{ color: '#ff6b6b', fontSize: 18, fontWeight: '800', marginBottom: 12 }}>
              Something went wrong
            </Text>
            <Text style={{ color: '#fff', fontSize: 13, fontFamily: Platform?.OS === 'web' ? 'monospace' : undefined }}>
              {String(this.state.error?.message || this.state.error)}
            </Text>
            <Text style={{ color: '#aaa', marginTop: 16, fontSize: 12 }}>
              Open the browser console (F12) for full details.
            </Text>
          </View>
        </SafeAreaProvider>
      );
    }
    return this.props.children;
  }
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ label, focused, color }) {
  const icons = {
    Home: focused ? '🏠' : '🏡',
    Recipes: '🍽️',
    Favourites: focused ? '❤️' : '🤍',
    Shopping: '🛒',
    More: '⋯',
  };
  return <Text style={{ fontSize: 20 }}>{icons[label] || '•'}</Text>;
}

function MainTabs() {
  const theme = useTheme();
  const colors = theme?.colors || { primary: '#E85D04', tabInactive: '#999', tabBar: '#fff', border: '#eee' };
  const isDark = theme?.isDark;
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: 6,
          height: 62,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 2 },
        tabBarIcon: ({ focused, color }) => (
          <TabIcon label={route.name === 'RecipesTab' ? 'Recipes' : route.name} focused={focused} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen
        name="RecipesTab"
        component={RecipeListScreen}
        options={{ title: 'Recipes' }}
      />
      <Tab.Screen name="Favourites" component={FavouritesScreen} />
      <Tab.Screen name="Shopping" component={ShoppingListScreen} options={{ title: 'Shopping' }} />
      <Tab.Screen name="More" component={SettingsScreen} options={{ title: 'More' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const theme = useTheme();
  const colors = theme?.colors || { bg: '#fff', card: '#fff', text: '#000', border: '#eee', primary: '#E85D04' };
  const isDark = theme?.isDark;
  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="AddRecipe" component={AddRecipeScreen} />
        <Stack.Screen name="MealPlanner" component={MealPlannerScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <FavoritesProvider>
          <RatingsProvider>
            <ShoppingListProvider>
              <HistoryProvider>
                <UserRecipesProvider>
                  <MealPlannerProvider>
                    <ErrorBoundary><RootNavigator /></ErrorBoundary>
                  </MealPlannerProvider>
                </UserRecipesProvider>
              </HistoryProvider>
            </ShoppingListProvider>
          </RatingsProvider>
        </FavoritesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
