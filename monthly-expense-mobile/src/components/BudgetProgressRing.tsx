import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, { useAnimatedProps, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useColors } from '../constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface BudgetProgressRingProps {
  percentageUsed: number;
  remainingAmount: number;
  size?: number;
  strokeWidth?: number;
}

export default function BudgetProgressRing({
  percentageUsed,
  remainingAmount,
  size = 94,
  strokeWidth = 8,
}: BudgetProgressRingProps) {
  const colors = useColors();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Animate the percentage using React Native Reanimated
  const animatedPercentage = useDerivedValue(() => {
    const clamped = Math.max(0, Math.min(percentageUsed || 0, 100));
    return withTiming(clamped, { duration: 1000 });
  });

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference * (1 - animatedPercentage.value / 100);
    return {
      strokeDashoffset,
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <LinearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors.primary} />
            <Stop offset="100%" stopColor={colors.accent} />
          </LinearGradient>
        </Defs>
        
        {/* Background track circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.cardLight}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.3}
        />
        
        {/* Animated progressive indicator circle */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ringGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference}`}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      
      {/* Centered utilization text overlay */}
      <View style={styles.textContainer}>
        <Text style={[styles.percentText, { color: colors.text }]} allowFontScaling={false}>
          {Math.round(percentageUsed || 0)}%
        </Text>
        <Text style={[styles.subText, { color: colors.textSecondary }]} allowFontScaling={false}>
          Used
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentText: {
    fontSize: 17,
    fontWeight: '800',
  },
  subText: {
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 1,
    letterSpacing: 0.5,
  },
});
