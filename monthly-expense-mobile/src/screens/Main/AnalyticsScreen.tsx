import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCategorySummary, getMonthlyTrends, getExpenseSummary, getTopCategory, getExpenses } from '../../services/expenseService';
import { getBudgetStatus } from '../../services/budgetService';
import { useFilterStore } from '../../store/useFilterStore';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors, SPACING, TYPOGRAPHY, SHADOWS, RADIUS, LAYOUT } from '../../constants/theme';
import StatCard from '../../components/StatCard';
import FilterChip from '../../components/FilterChip';
import EmptyState from '../../components/EmptyState';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ScreenHeader from '../../components/ScreenHeader';
import CategoryDoughnutChart from '../../components/CategoryDoughnutChart';
import SpendingTrendChart from '../../components/SpendingTrendChart';

export default function AnalyticsScreen() {
  const colors = useColors();
  const styles = getStyles(colors);
  const { timeframe, setTimeframe } = useFilterStore();

  const [summary, setSummary] = useState<any>({ totalSpent: 0 });
  const [categorySummary, setCategorySummary] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [topCategory, setTopCategory] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [budget, setBudget] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          setLoading(true);
          const [catData, trendsData, sumData, topCatData, expensesData, budgetData] = await Promise.all([
            getCategorySummary(timeframe).catch(err => {
              console.log("getCategorySummary failed:", err.response?.data || err.message);
              return { data: [] };
            }),
            getMonthlyTrends().catch(err => {
              console.log("getMonthlyTrends failed:", err.response?.data || err.message);
              return { data: [] };
            }),
            getExpenseSummary(timeframe).catch(err => {
              console.log("getExpenseSummary failed:", err.response?.data || err.message);
              return { summary: { totalSpent: 0 } };
            }),
            getTopCategory(timeframe).catch(err => {
              console.log("getTopCategory failed:", err.response?.data || err.message);
              return { topCategory: null };
            }),
            getExpenses(timeframe).catch(err => {
              console.log("getExpenses failed:", err.response?.data || err.message);
              return { data: [] };
            }),
            getBudgetStatus().catch(err => {
              console.log("getBudgetStatus failed:", err.response?.data || err.message);
              return { budget: 0, spent: 0 };
            })
          ]);

          setCategorySummary(catData.data || []);
          setTrends(trendsData.data || []);
          setSummary(sumData.summary || { totalSpent: 0 });
          setTopCategory(topCatData.topCategory || null);
          setExpenses(expensesData.data || []);
          setBudget(budgetData.budget || 0);
        } catch (error) {
          console.log(error);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }, [timeframe])
  );

  const getSpendingHealth = () => {
    const totalSpent = summary.totalSpent || 0;
    if (totalSpent === 0) {
      return { score: 100, status: "Excellent", description: "No expenses recorded. Clean slate!", color: colors.success };
    }

    let budgetContribution = 30; // default if no budget
    const percentageUsed = budget > 0 ? (totalSpent / budget) * 100 : 0;
    
    if (budget > 0) {
      if (percentageUsed <= 60) {
        budgetContribution = 40;
      } else if (percentageUsed <= 85) {
        budgetContribution = 25;
      } else if (percentageUsed <= 100) {
        budgetContribution = 10;
      } else {
        budgetContribution = 0;
      }
    }

    let concentrationContribution = 30;
    if (topCategory && totalSpent > 0) {
      const topPct = (topCategory.totalAmount / totalSpent) * 100;
      if (topPct <= 30) {
        concentrationContribution = 30;
      } else if (topPct <= 50) {
        concentrationContribution = 20;
      } else {
        concentrationContribution = 10;
      }
    }

    let patternContribution = 30;
    const count = expenses.length || 0;
    if (count > 0) {
      const avg = totalSpent / count;
      const largest = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;
      const ratio = avg > 0 ? largest / avg : 1;
      
      if (ratio <= 3) {
        patternContribution = 30;
      } else if (ratio <= 6) {
        patternContribution = 20;
      } else {
        patternContribution = 10;
      }
    }

    const maxPossible = budget > 0 ? 100 : 90;
    let score = budgetContribution + concentrationContribution + patternContribution;
    if (budget === 0) {
      score = Math.round((score / maxPossible) * 100);
    }

    let status = "Excellent";
    let description = "Excellent Financial Discipline";
    let color = colors.success;

    if (score >= 90) {
      status = "Excellent";
      description = "Excellent Financial Discipline";
      color = colors.success;
    } else if (score >= 75) {
      status = "Good";
      description = "Good Financial Discipline";
      color = colors.success;
    } else if (score >= 50) {
      status = "Needs Improvement";
      description = "Moderate Spending Risk";
      color = colors.warning;
    } else {
      status = "High Spending Risk";
      description = "Critical Spending Risk";
      color = colors.danger;
    }

    return { score, status, description, color };
  };

  const getAnalyticsInsights = () => {
    const list = [];
    const totalSpentVal = summary.totalSpent || 0;
    
    if (totalSpentVal === 0) return [];

    if (topCategory) {
      const topPct = ((topCategory.totalAmount / totalSpentVal) * 100).toFixed(0);
      list.push(`${topCategory._id} accounts for ${topPct}% of your total spending.`);
    }

    const count = expenses.length || 0;
    if (count > 0) {
      const avg = totalSpentVal / count;
      list.push(`Your average transaction value is ₹${avg.toFixed(0)}.`);
    }

    if (expenses.length > 0) {
      const largest = Math.max(...expenses.map(e => e.amount));
      const largestExp = expenses.find(e => e.amount === largest);
      if (largestExp) {
        list.push(`"${largestExp.title}" is your largest single expense this timeframe (₹${largest.toLocaleString()}).`);
      }
    }

    if (budget > 0) {
      const pct = ((totalSpentVal / budget) * 100).toFixed(0);
      list.push(`You have utilized ${pct}% of your current monthly budget.`);
    }

    if (topCategory && totalSpentVal > 0) {
      const pct = (topCategory.totalAmount / totalSpentVal) * 100;
      if (pct > 50) {
        list.push(`Warning: Your spending is highly concentrated in ${topCategory._id}. Diversifying could reduce expense pressure.`);
      } else {
        list.push(`Good: Your spending is well-balanced across multiple categories this timeframe.`);
      }
    }

    return list;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
          {/* Header Skeleton */}
          <View style={styles.header}>
            <LoadingSkeleton width={140} height={24} borderRadius={4} style={{ marginBottom: 8 }} />
            <LoadingSkeleton width={200} height={16} borderRadius={4} />
          </View>
          
          {/* Health Score Skeleton */}
          <LoadingSkeleton width="100%" height={125} borderRadius={RADIUS.card} style={{ marginBottom: 20 }} />

          {/* Doughnut Chart Skeleton */}
          <View style={{ marginBottom: 20 }}>
            <LoadingSkeleton.Chart />
          </View>

          {/* Summary Grid Skeletons */}
          <View style={styles.gridRow}>
            <LoadingSkeleton.Stat />
            <LoadingSkeleton.Stat />
          </View>
          <View style={[styles.gridRow, { marginTop: 12 }]}>
            <LoadingSkeleton.Stat />
            <LoadingSkeleton.Stat />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const totalSpent = summary.totalSpent || 0;
  const totalCount = expenses.length || 0;
  const averageExpense = totalCount > 0 ? totalSpent / totalCount : 0;
  const largestExpense = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;

  // Spending Health Score
  const health = getSpendingHealth();

  // Top Category percentage
  const topCategoryPercent = (totalSpent > 0 && topCategory)
    ? ((topCategory.totalAmount / totalSpent) * 100).toFixed(0)
    : '0';

  // Elapsed days for velocity metrics
  const getElapsedDays = () => {
    const today = new Date();
    if (timeframe === 'month') {
      return today.getDate();
    } else if (timeframe === 'year') {
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      const diffTime = Math.abs(today.getTime() - startOfYear.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    } else {
      if (expenses.length > 0) {
        const dates = expenses.map(e => new Date(e.createdAt).getTime());
        const minDate = Math.min(...dates);
        const diffTime = Math.abs(today.getTime() - minDate);
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 1;
      }
      return 30;
    }
  };

  const elapsedDays = getElapsedDays();
  const dailyAverage = totalSpent / elapsedDays;
  const weeklyAverage = dailyAverage * 7;
  const monthlyAverage = dailyAverage * 30;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.contentWrapper}>
          {/* Header */}
          <ScreenHeader
          title="Analytics"
          subtitle="Smart insights into your spending"
        />

        {/* Timeframe Filters */}
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          entering={FadeInDown.delay(100).duration(700)}
          style={styles.timeframeRow}
        >
          {[
            { id: 'month', label: 'This Month' },
            { id: 'year', label: 'This Year' },
            { id: 'all', label: 'All Time' },
          ].map((item) => (
            <FilterChip
              key={item.id}
              label={item.label}
              isActive={timeframe === item.id}
              onPress={() => setTimeframe(item.id as any)}
            />
          ))}
        </Animated.ScrollView>

        {expenses.length === 0 ? (
          <EmptyState
            title="No analytics available yet"
            description="Start recording your transactions to receive financial intelligence report details."
            icon="chart-bar"
          />
        ) : (
          <View>
            {/* Spending Health Score */}
            <Animated.View entering={FadeInDown.delay(150).duration(700)}>
              <LinearGradient
                colors={[colors.card, 'rgba(123, 97, 255, 0.04)']}
                style={styles.healthCard}
              >
                <View style={styles.healthHeaderRow}>
                  <View>
                    <Text style={[styles.healthLabel, { color: colors.textSecondary }]}>Spending Health Score</Text>
                    <Text style={[styles.healthStatusText, { color: health.color }]}>{health.status}</Text>
                  </View>
                  <Text style={[styles.healthScoreText, { color: colors.text }]}>{health.score} <Text style={{ fontSize: 16, color: colors.textSecondary }}>/ 100</Text></Text>
                </View>
                <Text style={[styles.healthDescription, { color: colors.textSecondary }]}>{health.description}</Text>
                <View style={styles.healthBarContainer}>
                  <View style={[styles.healthBarProgress, { width: `${health.score}%`, backgroundColor: health.color }]} />
                </View>
              </LinearGradient>
            </Animated.View>

            {/* Category Distribution Chart */}
            <Animated.View entering={FadeInDown.delay(200).duration(700)}>
              <CategoryDoughnutChart
                categorySummary={categorySummary}
                totalSpent={totalSpent}
              />
            </Animated.View>

            {/* Monthly Spending Trend */}
            <Animated.View entering={FadeInDown.delay(250).duration(700)} style={styles.chartWrapper}>
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>Spending Trend</Text>
                <Text style={styles.chartSubtitle}>Monthly aggregation</Text>
              </View>
              {trends.length === 0 ? (
                <EmptyState
                  title="No trend data available"
                  description="View monthly graph comparisons here."
                  icon="chart-line"
                />
              ) : (
                <SpendingTrendChart trends={trends} />
              )}
            </Animated.View>

            {/* Summary Cards Grid */}
            <Animated.View entering={FadeInDown.delay(300).duration(700)} style={styles.gridContainer}>
              <View style={styles.gridRow}>
                <StatCard
                  label="Total Spent"
                  value={`₹${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
                  icon="cash-multiple"
                  gradientColors={['#7B61FF', '#5B8CFF']}
                />
                <StatCard
                  label="Total Trxs"
                  value={`${totalCount}`}
                  icon="receipt"
                  gradientColors={['#56CCF2', '#2F80ED']}
                />
              </View>
              <View style={[styles.gridRow, { marginTop: SPACING.md }]}>
                <StatCard
                  label="Average Spent"
                  value={`₹${averageExpense.toFixed(0)}`}
                  icon="calculator"
                  gradientColors={['#10B981', '#059669']}
                />
                <StatCard
                  label="Largest Expense"
                  value={`₹${largestExpense.toFixed(0)}`}
                  icon="arrow-up-bold-box-outline"
                  gradientColors={['#FF5F6D', '#FFC371']}
                />
              </View>
            </Animated.View>

            {/* Dedicated Top Category Card */}
            {topCategory && (
              <Animated.View entering={FadeInDown.delay(350).duration(700)} style={styles.topCategoryCard}>
                <View style={styles.topCategoryHeader}>
                  <Text style={styles.topCategoryLabel}>Top Category</Text>
                  <Text style={[styles.topCategoryAmount, { color: colors.primary }]}>₹{topCategory.totalAmount?.toLocaleString()}</Text>
                </View>
                <Text style={styles.topCategoryTitle}>{topCategory._id}</Text>
                <Text style={styles.topCategorySub}>{topCategoryPercent}% of Total Spending</Text>
              </Animated.View>
            )}

            {/* Spending Velocity Metrics */}
            <Animated.View entering={FadeInDown.delay(400).duration(700)} style={styles.velocityContainer}>
              <Text style={styles.velocityTitle}>Spending Velocity</Text>
              <View style={styles.velocityRow}>
                <Text style={styles.velocityLabel}>Daily Average</Text>
                <Text style={styles.velocityValue}>₹{dailyAverage.toFixed(0)}</Text>
              </View>
              <View style={styles.velocityRow}>
                <Text style={styles.velocityLabel}>Weekly Average</Text>
                <Text style={styles.velocityValue}>₹{weeklyAverage.toFixed(0)}</Text>
              </View>
              <View style={[styles.velocityRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.velocityLabel}>Monthly Average</Text>
                <Text style={styles.velocityValue}>₹{monthlyAverage.toFixed(0)}</Text>
              </View>
            </Animated.View>

            {/* Financial Intelligence Section */}
            <Animated.View entering={FadeInDown.delay(450).duration(700)} style={styles.insightSection}>
              <Text style={styles.insightSectionTitle}>Financial Intelligence</Text>
              <LinearGradient
                colors={[colors.card, 'rgba(123, 97, 255, 0.02)']}
                style={styles.insightCard}
              >
                <View style={styles.insightHeader}>
                  <MaterialCommunityIcons name="brain" size={20} color={colors.accent} />
                  <Text style={[styles.insightHeaderTitle, { color: colors.accent }]}>SMART INSIGHTS</Text>
                </View>
                <View style={styles.insightsList}>
                  {getAnalyticsInsights().map((insight, idx) => (
                    <View key={idx} style={styles.insightItem}>
                      <View style={[styles.insightBullet, { backgroundColor: colors.accent }]} />
                      <Text style={styles.insightText}>{insight}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </Animated.View>
          </View>
        )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: SPACING.lg,
    paddingBottom: 120,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: LAYOUT.maxWidth,
    alignSelf: 'center',
  },
  header: {
    marginBottom: SPACING.lg,
  },
  timeframeRow: {
    marginBottom: SPACING.lg,
    maxHeight: 50,
  },
  healthCard: {
    padding: 20,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 20,
    overflow: 'hidden',
  },
  healthHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  healthLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  healthScoreText: {
    fontSize: 28,
    fontWeight: '800',
  },
  healthStatusText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  healthDescription: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  healthBarContainer: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: 14,
    width: '100%',
  },
  healthBarProgress: {
    height: '100%',
    borderRadius: 3,
  },
  chartWrapper: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: 20,
    marginBottom: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  chartSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  gridContainer: {
    marginBottom: 20,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  topCategoryCard: {
    padding: 20,
    borderRadius: RADIUS.card,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    marginBottom: 20,
  },
  topCategoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  topCategoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  topCategoryTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  topCategoryAmount: {
    fontSize: 18,
    fontWeight: '800',
  },
  topCategorySub: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 6,
  },
  velocityContainer: {
    padding: 20,
    borderRadius: RADIUS.card,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    marginBottom: 20,
  },
  velocityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  velocityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  velocityLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  velocityValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  insightSection: {
    marginBottom: 20,
  },
  insightSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  insightCard: {
    borderRadius: RADIUS.card,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  insightHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 8,
    letterSpacing: 1,
  },
  insightsList: {
    marginTop: 2,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  insightBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: 10,
  },
  insightText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
});
