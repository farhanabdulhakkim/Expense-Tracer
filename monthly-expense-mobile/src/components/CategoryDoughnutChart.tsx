import React, { memo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors, SPACING } from '../constants/theme';

interface CategoryData {
  _id: string;
  totalAmount: number;
}

interface CategoryDoughnutChartProps {
  categorySummary: CategoryData[];
  totalSpent: number;
}

function CategoryDoughnutChart({
  categorySummary,
  totalSpent,
}: CategoryDoughnutChartProps) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 360;

  const activeCategories = categorySummary.filter((cat) => (cat.totalAmount || 0) > 0);

  const categoryColors: Record<string, string> = {
    food: colors.warning,
    shopping: colors.secondary,
    travel: colors.accent,
    bills: colors.success,
    entertainment: colors.primary,
  };

  const getCategoryColor = (name: string) => {
    return categoryColors[name.toLowerCase()] || colors.textSecondary;
  };

  // SVG parameters
  const size = 130;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativePercent = 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.chartTitle, { color: colors.text }]}>Category Distribution</Text>
      
      {activeCategories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No category distribution available
          </Text>
        </View>
      ) : (
        <View style={[styles.row, isSmallScreen && { flexDirection: 'column' }]}>
          {/* Doughnut SVG Container */}
          <View style={[styles.chartContainer, { width: size, height: size }, isSmallScreen && { marginRight: 0, marginBottom: 20 }]}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              {/* Fallback circle background track */}
              <Circle
                cx={center}
                cy={center}
                r={radius}
                stroke={colors.cardLight}
                strokeWidth={strokeWidth}
                fill="none"
                opacity={0.3}
              />
              
              {/* Segments */}
              {activeCategories.map((cat, index) => {
                const percent = totalSpent > 0 ? (cat.totalAmount || 0) / totalSpent : 0;
                const strokeDashoffset = circumference * (1 - percent);
                const rotationAngle = cumulativePercent * 360 - 90;
                cumulativePercent += percent;

                return (
                  <Circle
                    key={cat._id || index}
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={getCategoryColor(cat._id)}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={`${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform={`rotate(${rotationAngle} ${center} ${center})`}
                  />
                );
              })}
            </Svg>

            {/* Inner Center Text */}
            <View style={styles.centerTextContainer}>
              <Text style={[styles.centerLabel, { color: colors.textSecondary }]} allowFontScaling={false}>Spent</Text>
              <Text style={[styles.centerValue, { color: colors.text }]} numberOfLines={1} allowFontScaling={false}>
                ₹{totalSpent >= 1000 ? `${(totalSpent / 1000).toFixed(1)}k` : totalSpent.toFixed(0)}
              </Text>
            </View>
          </View>

          {/* Legends */}
          <View style={styles.legendContainer}>
            {activeCategories.map((cat, index) => {
              const percent = totalSpent > 0 ? ((cat.totalAmount || 0) / totalSpent) * 100 : 0;
              const color = getCategoryColor(cat._id);
              return (
                <View key={cat._id || index} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: color }]} />
                  <View style={styles.legendDetails}>
                    <Text style={[styles.legendName, { color: colors.text }]} numberOfLines={1}>
                      {cat._id}
                    </Text>
                    <Text style={[styles.legendAmount, { color: colors.textSecondary }]}>
                      ₹{cat.totalAmount?.toFixed(0)} ({percent.toFixed(0)}%)
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  centerTextContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerLabel: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  centerValue: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  legendContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  legendDetails: {
    flex: 1,
  },
  legendName: {
    fontSize: 12,
    fontWeight: '700',
  },
  legendAmount: {
    fontSize: 11,
    marginTop: 2,
  },
  emptyContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default memo(CategoryDoughnutChart);
