import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors, TYPOGRAPHY, RADIUS, SHADOWS } from '../constants/theme';
import { useToastStore } from '../store/useToastStore';

export default function Toast() {
  const { message, type, visible, duration, hideToast } = useToastStore();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const translateY = useSharedValue(-150);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Slide down & fade in
      translateY.value = withSpring(insets.top + 16, {
        damping: 15,
        stiffness: 120,
      });
      opacity.value = withTiming(1, { duration: 250 });

      const timer = setTimeout(() => {
        dismiss();
      }, duration || 3000);

      return () => clearTimeout(timer);
    } else {
      // Slide up & fade out
      translateY.value = withSpring(-150, { damping: 15 });
      opacity.value = withTiming(0, { duration: 250 });
    }
  }, [visible, insets.top, duration]);

  const dismiss = () => {
    translateY.value = withSpring(-150, { damping: 15 }, (finished) => {
      if (finished) {
        runOnJS(hideToast)();
      }
    });
    opacity.value = withTiming(0, { duration: 250 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  if (!visible && opacity.value === 0) {
    return null;
  }

  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'checkmark-circle-outline' as const,
          iconColor: colors.success,
          borderColor: colors.success + '40', // 25% opacity
          glowColor: colors.success + '15',
        };
      case 'error':
        return {
          icon: 'alert-circle-outline' as const,
          iconColor: colors.danger,
          borderColor: colors.danger + '40',
          glowColor: colors.danger + '15',
        };
      case 'info':
      default:
        return {
          icon: 'information-circle-outline' as const,
          iconColor: colors.primary,
          borderColor: colors.primary + '40',
          glowColor: colors.primary + '15',
        };
    }
  };

  const config = getToastConfig();

  return (
    <Animated.View
      style={[
        styles.container,
        animatedStyle,
        {
          backgroundColor: colors.card,
          borderColor: config.borderColor,
          shadowColor: config.iconColor,
        },
      ]}
    >
      <Pressable onPress={dismiss} style={styles.pressable} accessibilityRole="alert">
        <Ionicons name={config.icon} size={24} color={config.iconColor} style={styles.icon} />
        <Text style={[styles.text, { color: colors.text }]} numberOfLines={2} allowFontScaling={false}>
          {message}
        </Text>
        <Ionicons name="close" size={16} color={colors.textSecondary} style={styles.closeIcon} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    borderRadius: RADIUS.card || 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    ...SHADOWS.medium,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 12,
  },
  text: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    fontSize: 14,
    flex: 1,
  },
  closeIcon: {
    marginLeft: 8,
  },
});
