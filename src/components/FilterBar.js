import React from 'react';
import { View, TextInput, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';

const FilterPill = ({ label, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.pill, selected && styles.pillActive]}
    onPress={onPress}
  >
    <Text style={[styles.pillText, selected && styles.pillTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const FilterBar = ({
  search,
  setSearch,
  difficulty,
  setDifficulty,
  cuisine,
  setCuisine,
}) => {
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];
  const cuisines = ['All', 'Indian', 'Italian', 'Chinese', 'Continental'];

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Search by title..."
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {difficulties.map((d) => (
          <FilterPill
            key={d}
            label={d}
            selected={difficulty === d}
            onPress={() => setDifficulty(d)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
        {cuisines.map((c) => (
          <FilterPill
            key={c}
            label={c}
            selected={cuisine === c}
            onPress={() => setCuisine(c)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  search: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: '#ff7043',
    borderColor: '#ff7043',
  },
  pillText: {
    fontSize: 13,
    color: '#555',
  },
  pillTextActive: {
    color: '#fff',
  },
});

export default FilterBar;
