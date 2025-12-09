import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import LoginScreen from '../screens/Auth/LoginScreen';
import SignupScreen from '../screens/Auth/SignupScreen';

import HomeScreen from '../screens/Home/HomeScreen';
import RecipeDetailsScreen from '../screens/Home/RecipeDetailsScreen';

import FavoritesScreen from '../screens/Favorites/FavoritesScreen';

import MyRecipesScreen from '../screens/Recipes/MyRecipesScreen';
import CreateRecipeScreen from '../screens/Recipes/CreateRecipeScreen';
import EditRecipeScreen from '../screens/Recipes/EditRecipeScreen';

import ProfileScreen from '../screens/Profile/ProfileScreen';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const MyRecipesStack = createNativeStackNavigator();
const FavoritesStack = createNativeStackNavigator();   // ⭐ NEW

// 🏠 HOME STACK
const HomeStackNavigator = () => (
  <HomeStack.Navigator>
    <HomeStack.Screen
      name="HomeMain"
      component={HomeScreen}
      options={{ title: 'Recipes' }}
    />
    <HomeStack.Screen
      name="RecipeDetails"
      component={RecipeDetailsScreen}
      options={{ title: 'Recipe Details' }}
    />
  </HomeStack.Navigator>
);

// ⭐ FAVORITES STACK
const FavoritesStackNavigator = () => (
  <FavoritesStack.Navigator>
    <FavoritesStack.Screen
      name="FavoritesMain"
      component={FavoritesScreen}
      options={{ title: 'Favorites' }}
    />
    <FavoritesStack.Screen
      name="RecipeDetailsFromFav"
      component={RecipeDetailsScreen}
      options={{ title: 'Recipe Details' }}
    />
  </FavoritesStack.Navigator>
);

// 📚 MY RECIPES STACK
const MyRecipesStackNavigator = () => (
  <MyRecipesStack.Navigator>
    <MyRecipesStack.Screen
      name="MyRecipesMain"
      component={MyRecipesScreen}
      options={{ title: 'My Recipes' }}
    />
    <MyRecipesStack.Screen
      name="CreateRecipe"
      component={CreateRecipeScreen}
      options={{ title: 'Create Recipe' }}
    />
    <MyRecipesStack.Screen
      name="EditRecipe"
      component={EditRecipeScreen}
      options={{ title: 'Edit Recipe' }}
    />
    <MyRecipesStack.Screen
      name="RecipeDetailsFromMy"
      component={RecipeDetailsScreen}
      options={{ title: 'Recipe Details' }}
    />
  </MyRecipesStack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
      tabBarIcon: ({ focused, size }) => {
        let iconName = 'home';
        if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
        if (route.name === 'FavoritesTab') iconName = focused ? 'heart' : 'heart-outline';
        if (route.name === 'MyRecipesTab') iconName = focused ? 'book' : 'book-outline';
        if (route.name === 'ProfileTab') iconName = focused ? 'person' : 'person-outline';
        return <Ionicons name={iconName} size={size} />;
      },
    })}
  >
    <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />

    {/* ⭐ FAVORITES TAB AB STACK USE KAR RAHA HAI */}
    <Tab.Screen
      name="FavoritesTab"
      component={FavoritesStackNavigator}
      options={{ title: 'Favorites' }}
    />

    <Tab.Screen
      name="MyRecipesTab"
      component={MyRecipesStackNavigator}
      options={{ title: 'My Recipes' }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileScreen}
      options={{ title: 'Profile' }}
    />
  </Tab.Navigator>
);

const AuthStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
    <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Sign Up' }} />
  </Stack.Navigator>
);

const RootNavigator = () => {
  const { user, initializing } = useAuth();

  if (initializing) {
    return null; // splash ya loader yaha dikha sakte ho
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default RootNavigator;
