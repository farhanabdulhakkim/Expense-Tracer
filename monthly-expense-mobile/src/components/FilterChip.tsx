import React, { memo } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useColors, RADIUS } from '../constants/theme';

interface FilterChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function FilterChip({ label, isActive, onPress }: FilterChipProps) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 10, stiffness: 250 });
    opacity.value = withSpring(0.9, { damping: 10, stiffness: 250 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1.0, { damping: 10, stiffness: 250 });
    opacity.value = withSpring(1.0, { damping: 10, stiffness: 250 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.chip,
        { backgroundColor: colors.card, borderColor: colors.border },
        isActive && { backgroundColor: colors.primary, borderColor: colors.primary },
        animatedStyle,
      ]}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label} filter chip`}
    >
      <Text
        style={[
          styles.text,
          { color: colors.textSecondary },
          isActive && styles.activeText
        ]}
        allowFontScaling={false}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export default memo(FilterChip);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.button,
    marginRight: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '600',
    fontSize: 13,
  },
  activeText: {
    color: '#FFFFFF',
  },
});
