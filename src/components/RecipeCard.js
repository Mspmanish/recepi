import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const RecipeCard = ({ recipe, onPress }) => {
  const imageUri = recipe?.image || recipe?.thumbnail || null;
  const difficulty = recipe?.difficulty || 'Medium';
  const cuisine = recipe?.cuisine || 'General';
  const time = recipe?.timeRequired;

  const difficultyColors = {
    Easy: '#10b981',    // green
    Medium: '#f59e0b',  // amber
    Hard: '#ef4444',    // red
  };

  const difficultyColor = difficultyColors[difficulty] || '#6b7280';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Image */}
      <View style={styles.imageWrapper}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {recipe?.title || 'Untitled'}
        </Text>

        <View style={styles.row}>
          <Text style={styles.cuisineText} numberOfLines={1}>
            {cuisine}
          </Text>
        </View>

        <View style={styles.tagsRow}>
          <View style={[styles.chip, { backgroundColor: difficultyColor + '22', borderColor: difficultyColor }]}>
            <View style={[styles.dot, { backgroundColor: difficultyColor }]} />
            <Text style={[styles.chipText, { color: difficultyColor }]}>{difficulty}</Text>
          </View>

          {time ? (
            <View style={styles.chipLight}>
              <Text style={styles.chipLightText}>⏱ {time} min</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 10,
    marginVertical: 6,
    marginHorizontal: 16,
    elevation: 4, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  imageWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  image: {
    height: 80,
    width: 80,
    borderRadius: 14,
    backgroundColor: '#e5e7eb',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 10,
    color: '#9ca3af',
  },
  content: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cuisineText: {
    fontSize: 13,
    color: '#6b7280',
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
  },
  dot: {
    height: 6,
    width: 6,
    borderRadius: 999,
    marginRight: 6,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chipLight: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: '#f3f4f6',
  },
  chipLightText: {
    fontSize: 12,
    color: '#4b5563',
    fontWeight: '500',
  },
});

export default RecipeCard;
