import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons'; // 👈 vector icon
import { useAuth } from '../../context/AuthContext';

// ✅ Stronger validation
const SignupSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .required('Name is required'),
  email: Yup.string()
    .email('Please enter a valid email')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
});

const SignupScreen = ({ navigation }) => {
  const { signup } = useAuth();
  const [imageUri, setImageUri] = useState(null);
  const [showPassword, setShowPassword] = useState(false); // 👁 state

  const pickFromGallery = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.7 },
      (res) => {
        if (res.didCancel) return;
        if (res.errorCode) {
          console.log('gallery error', res.errorMessage);
          Alert.alert('Error', 'Could not open gallery');
          return;
        }
        if (res.assets && res.assets.length) {
          setImageUri(res.assets[0].uri);
        }
      },
    );
  };

  const pickFromCamera = () => {
    launchCamera(
      { mediaType: 'photo', quality: 0.7, saveToPhotos: true },
      (res) => {
        if (res.didCancel) return;
        if (res.errorCode) {
          console.log('camera error', res.errorMessage);
          Alert.alert('Error', 'Could not open camera');
          return;
        }
        if (res.assets && res.assets.length) {
          setImageUri(res.assets[0].uri);
        }
      },
    );
  };

  const handleSubmitForm = async (values, { setSubmitting }) => {
    try {
      const payload = { ...values, profileImage: imageUri || null };
      await signup(payload);
      Alert.alert('Success', 'Account created. Please login.');
      navigation.navigate('Login');
    } catch (e) {
      console.log('signup error', e);
      Alert.alert('Error', 'Could not create user');
    } finally {
      setSubmitting(false);
    }
  };

  // helper for red border when error
  const inputStyle = (touched, error) => [
    styles.input,
    touched && error && styles.inputError,
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Create Account</Text>

          {/* Avatar + buttons */}
          <View style={styles.avatarSection}>
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={pickFromGallery}
              activeOpacity={0.85}
            >
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarPlaceholderIcon}>📷</Text>
                  <Text style={styles.avatarPlaceholderText}>Add photo</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.avatarButtonsRow}>
              <TouchableOpacity
                style={[styles.smallButton, { backgroundColor: '#10b981' }]}
                onPress={pickFromCamera}
              >
                <Text style={styles.smallButtonText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallButton, { backgroundColor: '#3b82f6' }]}
                onPress={pickFromGallery}
              >
                <Text style={styles.smallButtonText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Formik
            initialValues={{ name: '', email: '', password: '' }}
            validationSchema={SignupSchema}
            onSubmit={handleSubmitForm}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              isSubmitting,
            }) => (
              <>
                {/* Name */}
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={inputStyle(touched.name, errors.name)}
                  placeholder="Your full name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  returnKeyType="next"
                />
                {touched.name && errors.name && (
                  <Text style={styles.error}>{errors.name}</Text>
                )}

                {/* Email */}
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={inputStyle(touched.email, errors.email)}
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  returnKeyType="next"
                />
                {touched.email && errors.email && (
                  <Text style={styles.error}>{errors.email}</Text>
                )}

                {/* Password + eye button */}
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    style={[inputStyle(touched.password, errors.password), styles.passwordInput]}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    returnKeyType="done"
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword((prev) => !prev)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={20}
                      color="#6b7280"
                    />
                  </TouchableOpacity>
                </View>
                {touched.password && errors.password && (
                  <Text style={styles.error}>{errors.password}</Text>
                )}
                <Text style={styles.hint}>
                  Use at least 6 characters and include a number.
                </Text>

                {/* Submit */}
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                  activeOpacity={0.9}
                >
                  <Text style={styles.buttonText}>
                    {isSubmitting ? 'Creating...' : 'Sign Up'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.link}>Already have an account? Login</Text>
                </TouchableOpacity>
              </>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
    color: '#111827',
  },

  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    marginBottom: 8,
  },
  avatar: {
    height: 96,
    width: 96,
    borderRadius: 48,
    backgroundColor: '#e5e7eb',
  },
  avatarPlaceholder: {
    height: 96,
    width: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  avatarPlaceholderIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  avatarPlaceholderText: {
    fontSize: 11,
    color: '#6b7280',
  },
  avatarButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  smallButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginHorizontal: 4,
  },
  smallButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  error: {
    color: '#ef4444',
    fontSize: 12,
    marginBottom: 4,
  },
  hint: {
    fontSize: 11,
    color: '#9ca3af',
    marginBottom: 6,
  },

  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingRight: 40, // eye button ke liye jagah
  },
  eyeButton: {
    position: 'absolute',
    right: 10,
    padding: 4,
  },

  button: {
    backgroundColor: '#ff7043',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 15,
  },
  link: {
    marginTop: 14,
    textAlign: 'center',
    color: '#4b5563',
    fontSize: 13,
  },
});

export default SignupScreen;
