import React, { useEffect, useState } from 'react';
import {
  View, FlatList, ActivityIndicator, TouchableOpacity, Text, Alert,
} from 'react-native';
import { jsonClient, endpoints } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import RecipeCard from '../../components/RecipeCard';

const days = ['All','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const MyRecipesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [filterDay, setFilterDay] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadRecipes = async () => {
    try {
      setLoading(true);
      const res = await jsonClient.get(endpoints.userRecipes, {
        params: { userId: user.id },
      });
      setRecipes(res.data);
    } catch (e) {
      console.log('Error loading user recipes', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadRecipes);
    return unsub;
  }, [navigation]);

  const filtered = filterDay === 'All'
    ? recipes
    : recipes.filter((r) => r.day === filterDay);

  const deleteRecipe = async (id) => {
    try {
      await jsonClient.delete(`${endpoints.userRecipes}/${id}`);
      setRecipes((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      Alert.alert('Error', 'Could not delete');
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 16,
          paddingVertical: 8,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <FlatList
          horizontal
          data={days}
          keyExtractor={(d) => d}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => setFilterDay(item)}>
              <Text
                style={{
                  marginRight: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: filterDay === item ? '#ff7043' : '#e5e7eb',
                  color: filterDay === item ? '#ff7043' : '#4b5563',
                }}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
        />

        <TouchableOpacity
          style={{
            backgroundColor: '#ff7043',
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 16,
            marginLeft: 8,
          }}
          onPress={() => navigation.navigate('CreateRecipe')}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View>
            <RecipeCard
              recipe={item}
              onPress={() =>
                navigation.navigate('RecipeDetailsFromMy', {
                  recipe: item,
                  source: 'user',
                })
              }
            />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginRight: 24,
                marginBottom: 4,
              }}
            >
              <Text style={{ fontSize: 12, color: '#6b7280', marginRight: 10 }}>
                {item.day}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('EditRecipe', { recipe: item })}
              >
                <Text style={{ color: '#3b82f6', marginRight: 12 }}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteRecipe(item.id)}>
                <Text style={{ color: '#ef4444' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
};

export default MyRecipesScreen;
