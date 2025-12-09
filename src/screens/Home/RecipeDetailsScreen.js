import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { jsonClient, endpoints } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const RecipeDetailsScreen = ({ route }) => {
  const { recipe, source } = route.params;
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);

  const checkFavorite = async () => {
    try {
      const res = await jsonClient.get(endpoints.favorites, {
        params: { userId: user.id, recipeId: recipe.id, source },
      });
      if (res.data.length) {
        setIsFavorite(true);
        setFavoriteId(res.data[0].id);
      }
    } catch (e) {
      console.log('Error checking favorite', e);
    }
  };

  useEffect(() => {
    if (user) checkFavorite();
  }, []);

  const toggleFavorite = async () => {
    try {
      if (!isFavorite) {
        const res = await jsonClient.post(endpoints.favorites, {
          userId: user.id,
          recipeId: recipe.id,
          source,
          recipe,
        });
        setIsFavorite(true);
        setFavoriteId(res.data.id);
      } else {
        await jsonClient.delete(`${endpoints.favorites}/${favoriteId}`);
        setIsFavorite(false);
        setFavoriteId(null);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not update favorites');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: recipe.image }} style={styles.image} />
      <View style={styles.headerRow}>
        <Text style={styles.title}>{recipe.title}</Text>
        <TouchableOpacity style={styles.favButton} onPress={toggleFavorite}>
          <Text style={styles.favButtonText}>{isFavorite ? '♥ Remove' : '♡ Add'}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.meta}>
        {recipe.cuisine} • {recipe.difficulty} • ⏱ {recipe.timeRequired} mins
      </Text>

      <Text style={styles.sectionTitle}>Ingredients</Text>
      {recipe.ingredients?.map((item, idx) => (
        <Text key={idx} style={styles.listItem}>• {item}</Text>
      ))}

      <Text style={styles.sectionTitle}>Instructions</Text>
      {Array.isArray(recipe.instructions)
        ? recipe.instructions.map((step, idx) => (
            <Text key={idx} style={styles.listItem}>
              {idx + 1}. {step}
            </Text>
          ))
        : <Text style={styles.listItem}>{recipe.instructions}</Text>
      }
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f9fafb',
  },
  image: {
    width: '100%',
    height: 230,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  favButton: {
    backgroundColor: '#ff7043',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  favButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  meta: {
    paddingHorizontal: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  sectionTitle: {
    marginTop: 16,
    marginHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  listItem: {
    marginHorizontal: 20,
    marginTop: 6,
    color: '#374151',
  },
});

export default RecipeDetailsScreen;
