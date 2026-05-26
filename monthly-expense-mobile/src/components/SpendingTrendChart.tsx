import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G, Text as SvgText } from 'react-native-svg';
import { useColors } from '../constants/theme';

interface TrendData {
  _id: {
    month: number;
  };
  totalAmount: number;
}

interface SpendingTrendChartProps {
  trends: TrendData[];
  height?: number;
}

export default function SpendingTrendChart({
  trends,
  height = 180,
}: SpendingTrendChartProps) {
  const colors = useColors();

  if (!trends || trends.length === 0) {
    return null;
  }

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const width = 340;
  const paddingX = 30;
  const paddingY = 30;

  const maxAmount = Math.max(...trends.map((t) => t.totalAmount || 0), 1000);

  // Map the trends into SVG coordinates
  const points = trends.map((t, index) => {
    const x = paddingX + (index * (width - 2 * paddingX)) / Math.max(trends.length - 1, 1);
    const y = height - paddingY - ((t.totalAmount || 0) / maxAmount) * (height - 2 * paddingY);
    const monthIndex = (t._id?.month || 1) - 1;
    const label = monthNames[monthIndex] || 'Month';
    return { x, y, label, amount: t.totalAmount };
  });

  // Build the line path
  const linePath = points.reduce((path, p, index) => {
    return index === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
  }, '');

  // Build the closed area path
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  return (
    <View style={styles.container}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* Glowing Area Gradient */}
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colors.primary} stopOpacity={0.25} />
            <Stop offset="100%" stopColor={colors.primary} stopOpacity={0.0} />
          </LinearGradient>
          {/* Line Stroke Gradient */}
          <LinearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor={colors.primary} />
            <Stop offset="100%" stopColor={colors.accent} />
          </LinearGradient>
        </Defs>

        {/* Grid helper lines (horizontal) */}
        {[0.25, 0.5, 0.75].map((ratio, idx) => {
          const y = paddingY + ratio * (height - 2 * paddingY);
          return (
            <Path
              key={idx}
              d={`M ${paddingX} ${y} L ${width - paddingX} ${y}`}
              stroke={colors.border}
              strokeWidth={1}
              strokeDasharray="4 4"
              opacity={0.3}
            />
          );
        })}

        {/* Shaded Area */}
        {areaPath ? <Path d={areaPath} fill="url(#areaGrad)" /> : null}

        {/* Trend Line */}
        {linePath ? (
          <Path
            d={linePath}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={3}
          />
        ) : null}

        {/* Data points & labels */}
        {points.map((p, idx) => (
          <G key={idx}>
            {/* Amount label on top of point */}
            <SvgText
              fill={colors.text}
              fontSize="9"
              fontWeight="bold"
              x={p.x - 14}
              y={p.y - 10}
            >
              ₹{p.amount >= 1000 ? `${(p.amount / 1000).toFixed(1)}k` : Math.round(p.amount)}
            </SvgText>

            {/* Glowing dot */}
            <Circle
              cx={p.x}
              cy={p.y}
              r={4}
              fill={colors.accent}
              stroke={colors.card}
              strokeWidth={2}
            />

            {/* X-Axis Labels */}
            <SvgText
              fill={colors.textSecondary}
              fontSize="10"
              fontWeight="600"
              x={p.x - 10}
              y={height - 8}
            >
              {p.label}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 10,
  },
});
