import axios from 'axios';

// ⚠️ JSON SERVER (users, favorites, userRecipes ke liye)
export const jsonClient = axios.create({
  baseURL: 'http://10.0.2.2:3000', // Android emulator se host machine ke liye
  headers: { 'Content-Type': 'application/json' },
});

// 🌐 PUBLIC RECIPES API
export const recipesClient = axios.create({
  baseURL: 'https://dummyjson.com',  // yahi rehna chahiye
});

export const endpoints = {
  users: '/users',
  favorites: '/favorites',
  userRecipes: '/userRecipes',
};
