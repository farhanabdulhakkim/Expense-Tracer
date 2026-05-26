import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors, RADIUS } from '../constants/theme';

interface StatCardProps {
  label: string;
  value: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  gradientColors?: [string, string];
  badgeText?: string;
  badgeColor?: string;
  onPress?: () => void;
  style?: any;
}

function StatCard({
  label,
  value,
  icon,
  gradientColors,
  badgeText,
  badgeColor,
  onPress,
  style
}: StatCardProps) {
  const colors = useColors();

  const CardBody = (
    <View style={[styles.innerContainer, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {icon && gradientColors && (
        <LinearGradient
          colors={gradientColors}
          style={styles.iconBox}
        >
          <MaterialCommunityIcons
            name={icon}
            size={22}
            color="#FFFFFF"
          />
        </LinearGradient>
      )}
      
      <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
      
      <Text style={[styles.value, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>

      {badgeText && (
        <View style={[styles.badge, { backgroundColor: badgeColor || 'rgba(123, 97, 255, 0.1)' }]}>
          <Text style={[styles.badgeText, { color: badgeColor ? '#FFFFFF' : colors.primary }]} numberOfLines={1}>
            {badgeText}
          </Text>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.wrapper}>
        {CardBody}
      </TouchableOpacity>
    );
  }

  return <View style={styles.wrapper}>{CardBody}</View>;
}

export default memo(StatCard);

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  innerContainer: {
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 1,
    height: '100%',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.small,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});

