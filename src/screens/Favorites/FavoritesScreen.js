import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { jsonClient, endpoints } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import RecipeCard from '../../components/RecipeCard';

const FavoritesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFavorites = async () => {
    try {
      console.log('Loading favorites for userId:', user.id);
      setLoading(true);
      const res = await jsonClient.get(endpoints.favorites, {
        params: { userId: user.id },
      });
      console.log('Favorites response:', res.data);
      setFavorites(res.data || []);
    } catch (e) {
      console.log('Error loading favorites', e);
      Alert.alert('Error', 'Could not load favorites');
    } finally {
      setLoading(false);
    }
  };

  // 🔁 Tab ya screen focus hone par list reload ho
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadFavorites();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  // ❌ Remove from favorites
  const removeFavorite = async (favoriteId) => {
    try {
      await jsonClient.delete(`${endpoints.favorites}/${favoriteId}`);
      // local state turant update
      setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
    } catch (e) {
      console.log('Error removing favorite', e);
      Alert.alert('Error', 'Could not remove from favorites');
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!favorites.length) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
        <Text style={{ textAlign: 'center', color: '#6b7280', marginBottom: 4 }}>
          No favorites yet.
        </Text>
        <Text style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>
          Go to Home and add some recipes to favorites ♥
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}   // item.id = favorite row id
        renderItem={({ item }) => (
          <View>
            {/* item.recipe me actual recipe data store kar rahe the */}
            <RecipeCard
              recipe={item.recipe}
              onPress={() =>
                navigation.navigate('RecipeDetailsFromFav', {
                  recipe: item.recipe,
                  source: item.source,
                })
              }
            />

            {/* Remove button niche chhota sa */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginRight: 24,
                marginBottom: 4,
              }}
            >
              <TouchableOpacity onPress={() => removeFavorite(item.id)}>
                <Text style={{ color: '#ef4444', fontSize: 13 }}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

export default FavoritesScreen;
