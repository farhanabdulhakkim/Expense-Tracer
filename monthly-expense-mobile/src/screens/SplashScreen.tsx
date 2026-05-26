import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Dimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  ZoomIn,
} from 'react-native-reanimated';

import { BlurView } from 'expo-blur';

import { COLORS, TYPOGRAPHY } from '../constants/theme';

import { useAuthStore } from '../store/useAuthStore';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../types/navigation';

import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

type SplashScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Splash'
>;

export default function SplashScreen() {
  const { restoreToken } = useAuthStore();

  const navigation = useNavigation<SplashScreenNavigationProp>();

  const glowScale = useSharedValue(1);

  useEffect(() => {
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.2, {
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1,
      true
    );

    const init = async () => {
      // Add artificial delay for animation
      await new Promise(resolve => setTimeout(resolve, 2800));
      await restoreToken();
    };

    init();
  }, []);

  const glowStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: glowScale.value }],
      opacity: interpolate(glowScale.value, [1, 1.2], [0.5, 0.9]),
    };
  });

  return (
    <LinearGradient
      colors={[
        '#0F0F13',
        '#161622',
        '#1E1B35',
        '#0B0B11',
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Background Glow */}
      <Animated.View style={[styles.glowCircle, glowStyle]} />

      {/* Top Blur Accent */}
      <BlurView intensity={50} tint="dark" style={styles.blurOrbTop} />

      {/* Bottom Blur Accent */}
      <BlurView intensity={60} tint="dark" style={styles.blurOrbBottom} />

      {/* Main Content */}
      <Animated.View
        entering={ZoomIn.duration(1000)}
        exiting={FadeOut.duration(500)}
        style={styles.centerContent}
      >
        {/* Glass Logo Card */}
        <BlurView intensity={45} tint="dark" style={styles.logoGlassCard}>
          <LinearGradient
            colors={['#7B61FF', '#5B8CFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Text style={styles.logoText}>M</Text>
          </LinearGradient>
        </BlurView>

        {/* App Name */}
        <Animated.Text
          entering={FadeInDown.delay(400).duration(1000)}
          style={styles.title}
        >
          Monthly Expenser
        </Animated.Text>

        {/* Subtitle */}
        <Animated.Text
          entering={FadeIn.delay(900).duration(1000)}
          style={styles.subtitle}
        >
          Track smarter. Spend wiser.
        </Animated.Text>
      </Animated.View>

      {/* Bottom Branding */}
      <Animated.View
        entering={FadeIn.delay(1400)}
        style={styles.bottomContainer}
      >
        <View style={styles.bottomLine} />

        <Text style={styles.bottomText}>Premium Finance Tracking</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0B0B11',
  },

  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  glowCircle: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width,
    backgroundColor: '#6C63FF',
    opacity: 0.25,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 80,
    elevation: 20,
  },

  blurOrbTop: {
    position: 'absolute',
    top: 100,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 180,
    overflow: 'hidden',
  },

  blurOrbBottom: {
    position: 'absolute',
    bottom: 80,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 220,
    overflow: 'hidden',
  },

  logoGlassCard: {
    width: 140,
    height: 140,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 28,
  },

  logoGradient: {
    width: 110,
    height: 110,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoText: {
    fontSize: 56,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },

  title: {
    ...TYPOGRAPHY.h1,
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 10,
  },

  subtitle: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 15,
    letterSpacing: 1,
    fontWeight: '500',
  },

  bottomContainer: {
    position: 'absolute',
    bottom: 70,
    alignItems: 'center',
  },

  bottomLine: {
    width: 70,
    height: 4,
    borderRadius: 10,
    backgroundColor: '#7B61FF',
    marginBottom: 14,
  },

  bottomText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
    letterSpacing: 1.5,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
