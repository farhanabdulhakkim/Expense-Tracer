import axios from 'axios';

import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'http://localhost:5000';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/*
  Attach JWT token automatically
*/
api.interceptors.request.use(
  async (config) => {
    const token =
      await AsyncStorage.getItem('userToken');

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);