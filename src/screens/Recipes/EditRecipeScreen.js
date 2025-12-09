import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { jsonClient, endpoints } from '../../api/client';
import { Picker } from '@react-native-picker/picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const cuisines = ['Indian', 'Italian', 'Chinese', 'Continental', 'Other'];
const difficulties = ['Easy', 'Medium', 'Hard'];

const RecipeSchema = Yup.object().shape({
  title: Yup.string().required('Required'),
  ingredients: Yup.string().required('Required'),
  instructions: Yup.string().required('Required'),
  timeRequired: Yup.number().min(1).required('Required'),
});

const EditRecipeScreen = ({ route, navigation }) => {
  const { recipe } = route.params;

  const initial = {
    title: recipe.title,
    ingredients: Array.isArray(recipe.ingredients)
      ? recipe.ingredients.join('\n')
      : recipe.ingredients,
    instructions: Array.isArray(recipe.instructions)
      ? recipe.instructions.join('\n')
      : recipe.instructions,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty,
    timeRequired: recipe.timeRequired,
    day: recipe.day,
    image: recipe.image || '',   // yaha pe existing image URI aa jayega
  };

  const handleSubmitForm = async (values, { setSubmitting }) => {
    try {
      const payload = {
        ...recipe,
        ...values,
        ingredients: values.ingredients.split('\n').filter(Boolean),
        instructions: values.instructions.split('\n').filter(Boolean),
        // image: values.image already included
      };
      await jsonClient.put(`${endpoints.userRecipes}/${recipe.id}`, payload);
      Alert.alert('Updated', 'Recipe updated');
      navigation.goBack();
    } catch (e) {
      console.log('edit recipe error', e);
      Alert.alert('Error', 'Could not update recipe');
    } finally {
      setSubmitting(false);
    }
  };

  const openCamera = (setFieldValue) => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log('camera error', response.errorMessage);
          Alert.alert('Error', 'Could not open camera');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          setFieldValue('image', uri);
        }
      },
    );
  };

  const openGallery = (setFieldValue) => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log('gallery error', response.errorMessage);
          Alert.alert('Error', 'Could not open gallery');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          setFieldValue('image', uri);
        }
      },
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Formik
        initialValues={initial}
        validationSchema={RecipeSchema}
        onSubmit={handleSubmitForm}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue,
          isSubmitting,
        }) => (
          <>
            {/* ⭐ IMAGE PICKER UI (preview + camera + gallery) */}
            <Text style={styles.label}>Recipe Image</Text>
            <View style={styles.imageSection}>
              {values.image ? (
                <Image source={{ uri: values.image }} style={styles.imagePreview} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={{ color: '#9ca3af', fontSize: 12 }}>
                    No image selected
                  </Text>
                </View>
              )}

              <View className="imageButtonsRow" style={styles.imageButtonsRow}>
                <TouchableOpacity
                  style={[styles.smallButton, { backgroundColor: '#10b981' }]}
                  onPress={() => openCamera(setFieldValue)}
                >
                  <Text style={styles.smallButtonText}>Camera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.smallButton, { backgroundColor: '#3b82f6' }]}
                  onPress={() => openGallery(setFieldValue)}
                >
                  <Text style={styles.smallButtonText}>Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Title"
              value={values.title}
              onChangeText={handleChange('title')}
              onBlur={handleBlur('title')}
            />
            {touched.title && errors.title && <Text style={styles.error}>{errors.title}</Text>}

            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Ingredients (one per line)"
              value={values.ingredients}
              onChangeText={handleChange('ingredients')}
              onBlur={handleBlur('ingredients')}
              multiline
            />
            {touched.ingredients && errors.ingredients && (
              <Text style={styles.error}>{errors.ingredients}</Text>
            )}

            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Instructions (one step per line)"
              value={values.instructions}
              onChangeText={handleChange('instructions')}
              onBlur={handleBlur('instructions')}
              multiline
            />
            {touched.instructions && errors.instructions && (
              <Text style={styles.error}>{errors.instructions}</Text>
            )}

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Cuisine</Text>
                <Picker
                  selectedValue={values.cuisine}
                  onValueChange={(val) => setFieldValue('cuisine', val)}
                >
                  {cuisines.map((c) => (
                    <Picker.Item key={c} label={c} value={c} />
                  ))}
                </Picker>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Difficulty</Text>
                <Picker
                  selectedValue={values.difficulty}
                  onValueChange={(val) => setFieldValue('difficulty', val)}
                >
                  {difficulties.map((d) => (
                    <Picker.Item key={d} label={d} value={d} />
                  ))}
                </Picker>
              </View>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Time required (mins)"
              keyboardType="numeric"
              value={String(values.timeRequired)}
              onChangeText={handleChange('timeRequired')}
              onBlur={handleBlur('timeRequired')}
            />
            {touched.timeRequired && errors.timeRequired && (
              <Text style={styles.error}>{errors.timeRequired}</Text>
            )}

            <Text style={styles.label}>Day</Text>
            <Picker
              selectedValue={values.day}
              onValueChange={(val) => setFieldValue('day', val)}
            >
              {days.map((d) => (
                <Picker.Item key={d} label={d} value={d} />
              ))}
            </Picker>

            <TouchableOpacity
              style={styles.button}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <Text style={styles.buttonText}>
                {isSubmitting ? 'Updating...' : 'Update'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </Formik>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  multiline: {
    height: 100,
    textAlignVertical: 'top',
  },
  error: {
    color: 'red',
    fontSize: 12,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#ff7043',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 12,
    marginBottom: 24,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },

  // ⭐ Image styles
  imageSection: {
    marginBottom: 12,
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
  },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  smallButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  smallButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default EditRecipeScreen;
