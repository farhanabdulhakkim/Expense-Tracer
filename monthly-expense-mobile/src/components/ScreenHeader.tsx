import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, SPACING, TYPOGRAPHY, RADIUS } from '../constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightElement?: React.ReactNode;
}

function ScreenHeader({
  title,
  subtitle,
  showBackButton = false,
  onBackPress,
  rightElement,
}: ScreenHeaderProps) {
  const colors = useColors();

  return (
    <Animated.View
      entering={FadeInDown.duration(600)}
      style={styles.container}
    >
      <View style={styles.headerRow}>
        {showBackButton && (
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={onBackPress}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </TouchableOpacity>
        )}

        <View style={[styles.titleContainer, showBackButton && { marginLeft: 16 }]}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1} allowFontScaling={false}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1} allowFontScaling={false}>
              {subtitle}
            </Text>
          )}
        </View>

        {rightElement ? (
          <View style={styles.rightContainer}>{rightElement}</View>
        ) : (
          showBackButton && <View style={{ width: 52 }} />
        )}
      </View>
    </Animated.View>
  );
}

export default memo(ScreenHeader);

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 24,
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  backBtn: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 4,
    fontSize: 14,
  },
  rightContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
});

