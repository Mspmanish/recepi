import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { jsonClient, endpoints } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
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

// ✅ Camera permission (Android)
const requestCameraPermission = async () => {
  if (Platform.OS !== 'android') return true;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message: 'We need access to your camera to take recipe photos',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.log('camera permission error', err);
    return false;
  }
};

// ✅ Gallery / storage permission (Android)
const requestGalleryPermission = async () => {
  if (Platform.OS !== 'android') return true;

  const perm =
    Platform.Version >= 33
      ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
      : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

  try {
    const granted = await PermissionsAndroid.request(perm, {
      title: 'Storage Permission',
      message: 'We need access to your photos to select recipe images',
      buttonPositive: 'OK',
    });
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.log('gallery permission error', err);
    return false;
  }
};

const CreateRecipeScreen = ({ navigation }) => {
  const { user } = useAuth();

  const handleSubmitForm = async (values, { setSubmitting, resetForm }) => {
    try {
      const payload = {
        ...values,
        userId: user.id,
        ingredients: values.ingredients.split('\n').filter(Boolean),
        instructions: values.instructions.split('\n').filter(Boolean),
        // values.image mein camera / gallery ka URI rahega
      };
      await jsonClient.post(endpoints.userRecipes, payload);
      resetForm();
      Alert.alert('Created', 'Recipe saved');
      navigation.goBack();
    } catch (e) {
      console.log('create recipe error', e);
      Alert.alert('Error', 'Could not save recipe');
    } finally {
      setSubmitting(false);
    }
  };

  // 📸 Camera se image lene ke liye
  const openCamera = async (setFieldValue) => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Camera permission is required');
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.7,
        saveToPhotos: true,
      },
      (response) => {
        console.log('camera response =>', response);

        if (response.didCancel) {
          console.log('User cancelled camera');
          return;
        }
        if (response.errorCode) {
          console.log('camera error =>', response.errorCode, response.errorMessage);
          Alert.alert('Camera error', response.errorMessage || 'Could not open camera');
          return;
        }
        const asset = response.assets && response.assets[0];
        if (asset?.uri) {
          setFieldValue('image', asset.uri);
        }
      },
    );
  };

  // 🖼 Gallery se image choose karne ke liye
  const openGallery = async (setFieldValue) => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Gallery permission is required');
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      (response) => {
        console.log('gallery response =>', response);

        if (response.didCancel) {
          console.log('User cancelled gallery');
          return;
        }
        if (response.errorCode) {
          console.log('gallery error =>', response.errorCode, response.errorMessage);
          Alert.alert('Gallery error', response.errorMessage || 'Could not open gallery');
          return;
        }
        const asset = response.assets && response.assets[0];
        if (asset?.uri) {
          setFieldValue('image', asset.uri);
        }
      },
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Formik
        initialValues={{
          title: '',
          ingredients: '',
          instructions: '',
          cuisine: 'Indian',
          difficulty: 'Easy',
          timeRequired: 30,
          day: 'Monday',
          image: '',       // yahi pe hum URI store karenge
        }}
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
            {/* ⭐ IMAGE PICKER UI */}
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

              <View style={styles.imageButtonsRow}>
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
            {touched.title && errors.title && (
              <Text style={styles.error}>{errors.title}</Text>
            )}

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
                {isSubmitting ? 'Saving...' : 'Save Recipe'}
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

export default CreateRecipeScreen;
