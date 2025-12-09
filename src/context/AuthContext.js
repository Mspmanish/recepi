import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jsonClient, endpoints } from '../api/client';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const stored = await AsyncStorage.getItem('@user');
        if (stored) setUser(JSON.parse(stored));
      } catch (e) {
        console.log('Error loading user', e);
      } finally {
        setInitializing(false);
      }
    };
    loadUser();
  }, []);

  const signup = async (values) => {
    const res = await jsonClient.post(endpoints.users, values);
    return res.data;
  };

  const login = async (email, password) => {
    const res = await jsonClient.get(endpoints.users, {
      params: { email, password },
    });
    const users = res.data;
    if (!users.length) {
      throw new Error('Invalid credentials');
    }
    const loggedUser = users[0];
    setUser(loggedUser);
    await AsyncStorage.setItem('@user', JSON.stringify(loggedUser));
    return loggedUser;
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('@user');
  };

  const value = {
    user,
    initializing,
    signup,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
