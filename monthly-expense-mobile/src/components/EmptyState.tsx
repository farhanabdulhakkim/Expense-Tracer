import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useColors, TYPOGRAPHY, RADIUS, SHADOWS } from '../constants/theme';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: any;
}

export default function EmptyState({
  title,
  description,
  icon = 'receipt-text-minus-outline'
}: EmptyStateProps) {
  const colors = useColors();

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <LinearGradient
        colors={[colors.primary + '15', colors.primary + '05']}
        style={styles.iconContainer}
      >
        <MaterialCommunityIcons
          name={icon}
          size={36}
          color={colors.primary}
        />
      </LinearGradient>
      <Text style={[styles.title, { color: colors.text }]} allowFontScaling={false}>
        {title}
      </Text>
      {description && (
        <Text style={[styles.description, { color: colors.textSecondary }]} allowFontScaling={false}>
          {description}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
    borderRadius: RADIUS.card || 24,
    borderWidth: 1,
    width: '100%',
    ...SHADOWS.light,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(123, 97, 255, 0.1)',
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    maxWidth: '85%',
  },
});
