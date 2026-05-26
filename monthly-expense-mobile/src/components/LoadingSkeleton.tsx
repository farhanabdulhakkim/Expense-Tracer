import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useColors } from '../constants/theme';

interface LoadingSkeletonProps {
  width?: any;
  height?: any;
  borderRadius?: number;
  style?: any;
}

export default function LoadingSkeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style
}: LoadingSkeletonProps) {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.cardLight,
          opacity: opacity,
        },
        style,
      ]}
    />
  );
}

// Preset: Card Skeleton
LoadingSkeleton.Card = function SkeletonCard() {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.left}>
        <LoadingSkeleton width={48} height={48} borderRadius={12} style={{ marginRight: 12 }} />
        <View style={styles.textColumn}>
          <LoadingSkeleton width={120} height={16} borderRadius={4} style={{ marginBottom: 8 }} />
          <LoadingSkeleton width={80} height={12} borderRadius={4} />
        </View>
      </View>
      <LoadingSkeleton width={60} height={18} borderRadius={4} />
    </View>
  );
};

// Preset: StatCard Skeleton
LoadingSkeleton.Stat = function SkeletonStat() {
  const colors = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <LoadingSkeleton width={44} height={44} borderRadius={12} style={{ marginBottom: 12 }} />
      <LoadingSkeleton width="70%" height={16} borderRadius={4} style={{ marginBottom: 8 }} />
      <LoadingSkeleton width="40%" height={12} borderRadius={4} />
    </View>
  );
};

// Preset: Chart Skeleton (Doughnut)
LoadingSkeleton.Chart = function SkeletonChart() {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, flexDirection: 'column', alignItems: 'center', padding: 24 }]}>
      <LoadingSkeleton width={130} height={130} borderRadius={65} style={{ marginBottom: 20 }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, width: '100%' }}>
        <LoadingSkeleton width={70} height={14} borderRadius={4} />
        <LoadingSkeleton width={70} height={14} borderRadius={4} />
        <LoadingSkeleton width={70} height={14} borderRadius={4} />
      </View>
    </View>
  );
};

// Preset: Trend Skeleton (Bar/Line comparison)
LoadingSkeleton.Trend = function SkeletonTrend() {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, flexDirection: 'column', alignItems: 'stretch', padding: 20 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
        <LoadingSkeleton width={100} height={16} borderRadius={4} />
        <LoadingSkeleton width={60} height={12} borderRadius={4} />
      </View>
      <View style={{ height: 120, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, paddingHorizontal: 10 }}>
        <LoadingSkeleton width="12%" height="40%" borderRadius={4} />
        <LoadingSkeleton width="12%" height="60%" borderRadius={4} />
        <LoadingSkeleton width="12%" height="30%" borderRadius={4} />
        <LoadingSkeleton width="12%" height="80%" borderRadius={4} />
        <LoadingSkeleton width="12%" height="50%" borderRadius={4} />
        <LoadingSkeleton width="12%" height="95%" borderRadius={4} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textColumn: {
    justifyContent: 'center',
  },
  stat: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
  },
});
