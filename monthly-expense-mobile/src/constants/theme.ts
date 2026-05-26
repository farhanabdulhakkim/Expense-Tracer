import { DARK_COLORS, LIGHT_COLORS } from './colors';
import { SPACING } from './spacing';
import { TYPOGRAPHY } from './typography';
import { SHADOWS } from './shadows';
import { RADIUS } from './radius';
import { useThemeStore } from '../store/useThemeStore';

export { DARK_COLORS, LIGHT_COLORS, SPACING, TYPOGRAPHY, SHADOWS, RADIUS };

export const COLORS = DARK_COLORS;

export const useColors = () => {
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  return isDarkMode ? DARK_COLORS : LIGHT_COLORS;
};

export const LAYOUT = {
  maxWidth: 1100,
  authMaxWidth: 500,
};
