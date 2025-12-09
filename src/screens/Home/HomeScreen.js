import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Text,
} from 'react-native';
import axios from 'axios';
import RecipeCard from '../../components/RecipeCard';
import FilterBar from '../../components/FilterBar';
import { jsonClient, endpoints } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();

  const [recipes, setRecipes] = useState([]);     // public + ALL user recipes combined (mapped)
  const [filtered, setFiltered] = useState([]);   // filters applied
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [cuisine, setCuisine] = useState('All');

  const loadRecipes = async () => {
    setLoading(true);

    let publicRaw = [];
    let userRaw = [];

    // 1️⃣ Public / dummyjson recipes
    try {
      console.log('Fetching recipes from dummyjson...');
      const res = await axios.get('https://dummyjson.com/recipes');
      console.log('DummyJSON recipes response:', res.data);

      if (Array.isArray(res.data.recipes)) {
        publicRaw = res.data.recipes;
      } else {
        console.warn('Unexpected recipes response shape', res.data);
        publicRaw = [];
      }
    } catch (err) {
      console.log(
        'recipes api error:',
        JSON.stringify(err, Object.getOwnPropertyNames(err)),
      );
      publicRaw = [];
    }

    // 2️⃣ Sab users ki custom recipes (json-server se) – NO userId filter
    try {
      console.log('Fetching ALL userRecipes');
      const res2 = await jsonClient.get(endpoints.userRecipes);
      console.log('userRecipes response:', res2.data);
      userRaw = Array.isArray(res2.data) ? res2.data : [];
    } catch (err) {
      console.log(
        'userRecipes api error:',
        JSON.stringify(err, Object.getOwnPropertyNames(err)),
      );
      userRaw = [];
    }

    // 3️⃣ Dono ko ek common shape me map karo
    const publicMapped = publicRaw.map((r) => ({
      id: r.id,
      source: 'public',
      title: r.name || r.title,
      image: r.image,
      cuisine: r.cuisine || 'General',
      difficulty: r.difficulty || 'Medium',
      ingredients: r.ingredients,
      instructions: r.instructions,
      timeRequired: r.prepTimeMinutes || r.cookTimeMinutes || 30,
    }));

    const userMapped = userRaw.map((r) => ({
      ...r,
      source: 'user',
      // ensure fields exist
      title: r.title,
      cuisine: r.cuisine || 'Custom',
      difficulty: r.difficulty || 'Medium',
      timeRequired: r.timeRequired || 30,
    }));

    const combined = [...publicMapped, ...userMapped];
    console.log('Combined recipes count:', combined.length);

    setRecipes(combined);
    setLoading(false);
  };

  // 🔁 First time load
  useEffect(() => {
    loadRecipes();
  }, [user?.id]);

  // 🔁 Jab bhi Home screen / tab focus me aaye, list refresh ho
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadRecipes();
    });
    return unsubscribe;
  }, [navigation, user?.id]);

  // 🔍 Filters
  useEffect(() => {
    let data = recipes;

    if (search) {
      const term = search.toLowerCase();
      data = data.filter((r) => (r.title || '').toLowerCase().includes(term));
    }

    if (difficulty !== 'All') {
      data = data.filter(
        (r) => (r.difficulty || '').toLowerCase() === difficulty.toLowerCase(),
      );
    }

    if (cuisine !== 'All') {
      data = data.filter((r) =>
        (r.cuisine || '').toLowerCase().includes(cuisine.toLowerCase()),
      );
    }

    setFiltered(data);
  }, [recipes, search, difficulty, cuisine]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecipes();
    setRefreshing(false);
  };

  // ⏳ Loading state
  if (loading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Empty (filters ki wajah se ya API + userRecipes dono empty)
  if (filtered.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
        <FilterBar
          search={search}
          setSearch={setSearch}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          cuisine={cuisine}
          setCuisine={setCuisine}
        />
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 16 }}>
          <Text style={{ textAlign: 'center', color: '#6b7280' }}>
            No recipes found.
          </Text>
          <Text style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>
            Clear filters, pull to refresh, or create a recipe from "My Recipes" tab.
          </Text>
        </View>
      </View>
    );
  }

  // Normal list
  return (
    <View style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <FilterBar
        search={search}
        setSearch={setSearch}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        cuisine={cuisine}
        setCuisine={setCuisine}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => `${item.source}-${item.id}`} // public-1, user-1 etc.
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() =>
              navigation.navigate('RecipeDetails', {
                recipe: item,
                source: item.source, // 'public' ya 'user'
              })
            }
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

export default HomeScreen;
