import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
  isDarkMode: boolean;
  toggleTheme: () => Promise<void>;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDarkMode: true, // Default to Dark Mode
  toggleTheme: async () => {
    try {
      set((state) => {
        const newVal = !state.isDarkMode;
        AsyncStorage.setItem('isDarkMode', JSON.stringify(newVal));
        return { isDarkMode: newVal };
      });
    } catch (error) {
      console.log('Error toggling theme', error);
    }
  },
  loadTheme: async () => {
    try {
      const val = await AsyncStorage.getItem('isDarkMode');
      if (val !== null) {
        set({ isDarkMode: JSON.parse(val) });
      }
    } catch (error) {
      console.log('Error loading theme', error);
    }
  },
}));
