# Bachelor Cooking Recipes v2.0 (React Native + Expo)

Advanced mobile app for the "Bachelor Cooking" blog. DIT2163N Assignment 2 (extended).

## Run it
```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** (same Wi-Fi), or press `a` / `w`.

> **Note:** Camera / gallery photos need a real device or emulator with `expo-image-picker`.  
> On first use, grant permission when prompted.

## Features (v2)

| # | Feature | Where |
|---|---------|--------|
| 1 | **Shopping List** | Tab · add from recipe · check off · share · clear |
| 2 | **Cooking Timers** | Recipe Detail · 1–30 min presets · pause/reset |
| 3 | **Bottom Tabs** | Home · Recipes · Favourites · Shopping · More |
| 4 | **Recently viewed + “I cooked this”** | Home recent list · Detail cook button |
| 5 | **Extra filters** | Prep time (≤15 / ≤30) + Difficulty chips |
| 6 | **Share recipe** | Detail top-right 📤 (native share sheet) |
| 7 | **Dark mode** | More / Settings · System / Light / Dark |
| 8 | **Custom recipes** | + New or Add Recipe form · stored locally |
| 9 | **Meal planner** | Weekly Mon–Sun · add/remove recipes |
| 10 | **Better photos** | Gallery + Camera for ratings (`expo-image-picker`) |

### Original features still included
- Favourites (AsyncStorage)
- Search + category + diet (Halal / Non-Halal / Vegetarian)
- Servings scaler
- Ingredient & step checklist with progress
- Surprise Me random recipe
- Ratings with comments

## Structure
```
App.js                          Tabs + stack navigation
src/context/
  ThemeContext.js               Light / Dark / System
  FavoritesContext.js
  RatingsContext.js
  ShoppingListContext.js
  HistoryContext.js             Recent + cooked
  UserRecipesContext.js
  MealPlannerContext.js
src/data/recipes.js
src/screens/
  HomeScreen.js
  RecipeListScreen.js
  RecipeDetailScreen.js
  FavouritesScreen.js
  ShoppingListScreen.js
  MealPlannerScreen.js
  AddRecipeScreen.js
  SettingsScreen.js
  AboutScreen.js
src/theme.js
```

## Tips
- All data is stored **on device** with AsyncStorage (no backend).
- User recipes appear under **My Recipes** in the list and in the meal planner picker.
- Shopping list merges duplicate ingredient names when possible.
