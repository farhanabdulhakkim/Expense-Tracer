import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, useWindowDimensions, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Plus, CreditCard, Coffee, ShoppingBag, Car, FileText, Film } from 'lucide-react-native';
import { Svg, Path } from 'react-native-svg';
import { useColors, SPACING, TYPOGRAPHY, SHADOWS, RADIUS, LAYOUT } from '../../constants/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList, MainStackParamList } from '../../types/navigation';
import { useNavigation, CompositeNavigationProp, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { getExpenses, getExpenseSummary, getRecentExpenses, getTopCategory } from '../../services/expenseService';
import { getBudgetStatus } from '../../services/budgetService';
import { useAuthStore } from '../../store/useAuthStore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFilterStore } from '../../store/useFilterStore';
import FilterChip from '../../components/FilterChip';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ScreenHeader from '../../components/ScreenHeader';
import BudgetProgressRing from '../../components/BudgetProgressRing';

type DashboardNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Dashboard'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const getCategoryDetails = (category: string, colors: any) => {
  const cat = category?.toLowerCase();
  switch (cat) {
    case 'food':
      return {
        Icon: Coffee,
        bgColor: 'rgba(245, 158, 11, 0.12)', // Warning amber with opacity
        iconColor: colors.warning,
      };
    case 'shopping':
      return {
        Icon: ShoppingBag,
        bgColor: 'rgba(255, 51, 102, 0.12)', // Secondary magenta with opacity
        iconColor: colors.secondary,
      };
    case 'travel':
      return {
        Icon: Car,
        bgColor: 'rgba(0, 240, 255, 0.12)', // Accent cyan with opacity
        iconColor: colors.accent,
      };
    case 'bills':
      return {
        Icon: FileText,
        bgColor: 'rgba(16, 185, 129, 0.12)', // Success green with opacity
        iconColor: colors.success,
      };
    case 'entertainment':
      return {
        Icon: Film,
        bgColor: 'rgba(123, 97, 255, 0.12)', // Primary purple with opacity
        iconColor: colors.primary,
      };
    default:
      return {
        Icon: CreditCard,
        bgColor: 'rgba(123, 97, 255, 0.08)',
        iconColor: colors.primary,
      };
  }
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function DashboardScreen() {
  const navigation = useNavigation<DashboardNavigationProp>();
  const { user } = useAuthStore();
  const colors = useColors();
  const COLORS = colors;
  const styles = getStyles(colors);
  const { timeframe, setTimeframe } = useFilterStore();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 375;

  const fabScale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));
  
  const [summary, setSummary] = useState({ totalSpent: 0, spentForSelf: 0, spentForOthers: 0 });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [budgetStatus, setBudgetStatus] = useState({ budget: 0, spent: 0, remaining: 0, percentageUsed: 0 });
  const [topCategory, setTopCategory] = useState<any>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const currentDate = new Date();
  const currentMonthYear = `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          setLoading(true);
          const [summaryData, recentData, budgetData, topCatData, expensesData] = await Promise.all([
            getExpenseSummary(timeframe).catch(err => {
              console.log("getExpenseSummary failed:", err.response?.data || err.message);
              return { summary: { totalSpent: 0, selfSpent: 0, othersSpent: 0 } };
            }),
            getRecentExpenses(timeframe).catch(err => {
              console.log("getRecentExpenses failed:", err.response?.data || err.message);
              return { data: [] };
            }),
            getBudgetStatus().catch(err => {
              console.log("getBudgetStatus failed:", err.response?.data || err.message);
              return { budget: 0, spent: 0, remaining: 0 };
            }),
            getTopCategory(timeframe).catch(err => {
              console.log("getTopCategory failed:", err.response?.data || err.message);
              return { topCategory: null };
            }),
            getExpenses(timeframe).catch(err => {
              console.log("getExpenses failed:", err.response?.data || err.message);
              return { count: 0, data: [] };
            })
          ]);
          
          console.log("DASHBOARD SUMMARY RESPONSE", summaryData);
          console.log("DASHBOARD RECENT RESPONSE", recentData);
          console.log("DASHBOARD BUDGET RESPONSE", budgetData);

          // Map summaryData.summary and handle field name mismatch (selfSpent vs spentForSelf)
          const sum = summaryData.summary || {};
          const totalSpentVal = sum.totalSpent || 0;
          setSummary({
            totalSpent: totalSpentVal,
            spentForSelf: sum.selfSpent || 0,
            spentForOthers: sum.othersSpent || 0,
          });

          // Map recent transactions
          setRecentTransactions(recentData.data || []);
          setTopCategory(topCatData.topCategory || null);
          setTotalCount(expensesData.count !== undefined ? expensesData.count : (expensesData.data?.length || 0));

          // Map budgetData directly since fields are at the root level of the response
          const budgetVal = budgetData.budget || 0;
          const spentVal = budgetData.spent !== undefined && budgetData.spent > 0 ? budgetData.spent : totalSpentVal;
          const remainingVal = budgetVal > 0 ? budgetVal - spentVal : -spentVal;
          const percentageUsedVal = budgetVal > 0 ? (spentVal / budgetVal) * 100 : 0;
          setBudgetStatus({
            budget: budgetVal,
            spent: spentVal,
            remaining: remainingVal,
            percentageUsed: percentageUsedVal,
          });
        } catch (error) {
          console.log(error);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }, [timeframe])
  );

  const getInsights = () => {
    const insightsList = [];
    
    if (summary.totalSpent === 0) {
      return ["Start recording your transactions to receive personalized, data-driven insights here."];
    }

    // 1. Budget utilization insight
    if (budgetStatus.budget > 0) {
      const pct = budgetStatus.percentageUsed;
      if (pct >= 100) {
        insightsList.push(`Alert: You have exceeded your monthly budget by ₹${Math.abs(budgetStatus.remaining).toFixed(0)} (${pct.toFixed(0)}% used).`);
      } else if (pct > 80) {
        insightsList.push(`Warning: You have utilized ${pct.toFixed(0)}% of your monthly budget, with only ₹${budgetStatus.remaining.toFixed(0)} left.`);
      } else {
        insightsList.push(`You have utilized ${pct.toFixed(0)}% of your monthly budget, with ₹${budgetStatus.remaining.toFixed(0)} remaining.`);
      }
    }

    // 2. Top category spending insight
    if (topCategory && summary.totalSpent > 0) {
      const pct = ((topCategory.totalAmount / summary.totalSpent) * 100).toFixed(0);
      insightsList.push(`${topCategory._id} accounts for ${pct}% of your total spending.`);
    }

    // 3. Category comparison / advice insight
    if (topCategory && topCategory._id?.toLowerCase() === 'food' && budgetStatus.percentageUsed > 70) {
      insightsList.push("Food accounts for a major part of your expenses. Try reducing restaurant deliveries to save.");
    } else if (topCategory && topCategory._id?.toLowerCase() === 'shopping') {
      insightsList.push("Shopping is your highest spending category. Consider setting a category limit.");
    }

    // 4. Spent for self vs others
    if (summary.spentForSelf > 0 && summary.spentForOthers > 0) {
      const selfPct = ((summary.spentForSelf / summary.totalSpent) * 100).toFixed(0);
      insightsList.push(`You spent ${selfPct}% of your money on yourself, and the rest on others.`);
    }

    if (insightsList.length === 0) {
      insightsList.push("Keep tracking your daily expenses to see a detailed summary and savings advice.");
    }

    return insightsList;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Header Skeleton */}
          <View style={styles.header}>
            <View>
              <LoadingSkeleton width={140} height={18} borderRadius={4} style={{ marginBottom: 8 }} />
              <LoadingSkeleton width={180} height={28} borderRadius={6} />
            </View>
            <LoadingSkeleton width={48} height={48} borderRadius={24} />
          </View>

          {/* Main Card Skeleton */}
          <LoadingSkeleton width="100%" height={180} borderRadius={24} style={{ marginBottom: SPACING.xl }} />

          {/* Chart Skeleton */}
          <View style={styles.section}>
            <LoadingSkeleton width={120} height={20} borderRadius={4} style={{ marginBottom: SPACING.md }} />
            <LoadingSkeleton.Trend />
          </View>

          {/* Mini Cards Skeletons */}
          <View style={styles.splitRow}>
            <LoadingSkeleton.Stat />
            <View style={{ width: SPACING.md }} />
            <LoadingSkeleton.Stat />
            <View style={{ width: SPACING.md }} />
            <LoadingSkeleton.Stat />
          </View>

          {/* Recent Transactions Skeletons */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <LoadingSkeleton width={160} height={20} borderRadius={4} />
              <LoadingSkeleton width={60} height={16} borderRadius={4} />
            </View>
            <LoadingSkeleton.Card />
            <LoadingSkeleton.Card />
            <LoadingSkeleton.Card />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.contentWrapper}>
          <ScreenHeader
          title={`Hello, ${user?.name || 'User'}`}
          subtitle={currentMonthYear}
          rightElement={
            <TouchableOpacity style={styles.profileAvatar}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.accent]}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarText}>U</Text>
              </LinearGradient>
            </TouchableOpacity>
          }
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

        <Animated.View entering={FadeInDown.duration(800).delay(100)}>
          <LinearGradient
            colors={[colors.card, 'rgba(123, 97, 255, 0.05)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.mainCard}
          >
            <View style={styles.cardHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardLabel}>TOTAL SPENT</Text>
                <Text style={styles.cardAmount} numberOfLines={1} adjustsFontSizeToFit>₹{summary.totalSpent?.toFixed(2) || '0.00'}</Text>
              </View>
              
              {/* Circular Progress Ring */}
              <BudgetProgressRing
                percentageUsed={budgetStatus.percentageUsed}
                remainingAmount={budgetStatus.remaining}
              />
            </View>

            <View style={styles.budgetRow}>
              <View style={styles.budgetItem}>
                <Text style={styles.budgetItemLabel}>Monthly Budget</Text>
                <Text style={styles.budgetItemValue}>₹{budgetStatus.budget?.toLocaleString() || '0'}</Text>
              </View>
              <View style={[styles.budgetItem, { alignItems: 'flex-end' }]}>
                <Text style={styles.budgetItemLabel}>Remaining</Text>
                <Text style={[
                  styles.budgetItemValue,
                  { color: budgetStatus.remaining < 0 ? colors.danger : colors.success }
                ]}>
                  {budgetStatus.remaining < 0 ? '-' : ''}₹{Math.abs(budgetStatus.remaining)?.toLocaleString() || '0'} Remaining
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Spending Trend Section */}
        <Animated.View entering={FadeInDown.duration(800).delay(150)} style={styles.section}>
          <Text style={styles.sectionTitle}>Spending Trend</Text>
          <View style={styles.chartCard}>
            <Svg width="100%" height={180} viewBox="0 0 300 180">
              <Path
                d="M 10 160 Q 50 120 100 140 T 200 80 T 290 20"
                fill="none"
                stroke={colors.accent}
                strokeWidth={3}
              />
              <Path
                d="M 10 160 Q 50 120 100 140 T 200 80 T 290 20 L 290 180 L 10 180 Z"
                fill="rgba(0, 240, 255, 0.1)"
              />
            </Svg>
          </View>
        </Animated.View>

        {/* Premium Stat Cards Grid */}
        <Animated.View entering={FadeInDown.duration(800).delay(200)} style={styles.statsContainer}>
          {isSmallScreen ? (
            <View style={{ gap: SPACING.md }}>
              <View style={styles.statsRow}>
                <StatCard
                  label="Total Expenses"
                  value={`${totalCount}`}
                  icon="receipt"
                  gradientColors={['#7B61FF', '#5B8CFF']}
                />
                <StatCard
                  label={timeframe === 'month' ? 'Monthly Spend' : timeframe === 'year' ? 'Yearly Spend' : 'Total Spend'}
                  value={`₹${summary.totalSpent?.toFixed(0) || '0'}`}
                  icon="wallet"
                  gradientColors={['#10B981', '#059669']}
                />
              </View>
              <View style={styles.statsRow}>
                <StatCard
                  label="Top Category"
                  value={topCategory ? `${topCategory._id}` : 'None'}
                  icon="tag"
                  gradientColors={['#FF5F6D', '#FFC371']}
                  badgeText={topCategory ? `₹${topCategory.totalAmount?.toFixed(0)}` : undefined}
                  badgeColor={colors.primary}
                />
              </View>
            </View>
          ) : (
            <View style={styles.statsRow}>
              <StatCard
                label="Total Expenses"
                value={`${totalCount}`}
                icon="receipt"
                gradientColors={['#7B61FF', '#5B8CFF']}
              />
              <StatCard
                label={timeframe === 'month' ? 'Monthly Spend' : timeframe === 'year' ? 'Yearly Spend' : 'Total Spend'}
                value={`₹${summary.totalSpent?.toFixed(0) || '0'}`}
                icon="wallet"
                gradientColors={['#10B981', '#059669']}
              />
              <StatCard
                label="Top Category"
                value={topCategory ? `${topCategory._id}` : 'None'}
                icon="tag"
                gradientColors={['#FF5F6D', '#FFC371']}
                badgeText={topCategory ? `₹${topCategory.totalAmount?.toFixed(0)}` : undefined}
                badgeColor={colors.primary}
              />
            </View>
          )}
        </Animated.View>

        {/* Smart Insight Card */}
        <Animated.View entering={FadeInDown.duration(800).delay(250)} style={styles.insightSection}>
          <LinearGradient
            colors={[colors.card, 'rgba(123, 97, 255, 0.02)']}
            style={styles.insightCard}
          >
            <View style={styles.insightHeader}>
              <MaterialCommunityIcons name="lightbulb-on-outline" size={20} color={colors.accent} />
              <Text style={styles.insightHeaderTitle}>FINANCIAL INSIGHTS</Text>
            </View>
            <View style={styles.insightsList}>
              {getInsights().map((insight, idx) => (
                <View key={idx} style={styles.insightItem}>
                  <View style={[styles.insightBullet, { backgroundColor: colors.accent }]} />
                  <Text style={styles.insightText}>{insight}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Recent Transactions List Redesign */}
        <Animated.View entering={FadeInDown.duration(800).delay(300)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Expenses')}
              style={styles.seeAllContainer}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {recentTransactions.length === 0 ? (
            <EmptyState
              title="No recent transactions"
              description="Your latest expenses will appear here."
              icon="clipboard-text-clock-outline"
            />
          ) : (
            recentTransactions.map((tx, index) => {
              const { Icon, bgColor, iconColor } = getCategoryDetails(tx.category, colors);
              const isExpense = tx.type !== 'income';
              const dateStr = new Date(tx.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
              return (
                <Animated.View
                  key={tx._id || index}
                  entering={FadeInDown.delay(350 + index * 50).duration(600)}
                  style={styles.transactionCard}
                >
                  <View style={styles.transactionLeft}>
                    <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
                      <Icon stroke={iconColor} width={20} height={20} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionTitle} numberOfLines={1}>{tx.title}</Text>
                      <Text style={styles.transactionSub} numberOfLines={1}>{tx.category} • {dateStr}</Text>
                    </View>
                  </View>
                  <Text style={[
                    styles.transactionAmount,
                    { color: isExpense ? colors.text : colors.success }
                  ]}>
                    {isExpense ? '-' : '+'}₹{tx.amount?.toFixed(2) || '0.00'}
                  </Text>
                </Animated.View>
              );
            })
          )}
        </Animated.View>
        </View>
        
        {/* Padding for FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      <AnimatedPressable 
        style={[styles.fab, fabStyle]}
        onPress={() => navigation.navigate('AddExpense')}
        onPressIn={() => { fabScale.value = withSpring(0.85, { damping: 10 }); }}
        onPressOut={() => { fabScale.value = withSpring(1.0, { damping: 10 }); }}
      >
        <LinearGradient
          colors={[COLORS.primaryGradientStart, COLORS.primaryGradientEnd]}
          style={styles.fabGradient}
        >
          <Plus stroke={COLORS.text} width={24} height={24} />
        </LinearGradient>
      </AnimatedPressable>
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
  },
  contentWrapper: {
    width: '100%',
    maxWidth: LAYOUT.maxWidth,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  greeting: {
    ...TYPOGRAPHY.body,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  month: {
    ...TYPOGRAPHY.h2,
    color: colors.text,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  avatarGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...TYPOGRAPHY.h3,
    color: colors.text,
  },
  mainCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.card,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  ringContainer: {
    position: 'relative',
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressTextContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressPercent: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  progressSubtext: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  cardLabel: {
    ...TYPOGRAPHY.caption,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  cardAmount: {
    ...TYPOGRAPHY.h1,
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 18,
  },
  budgetItem: {
    flex: 1,
  },
  budgetItemLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  budgetItemValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  statsContainer: {
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: SPACING.md,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  insightSection: {
    marginBottom: SPACING.xl,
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
    color: colors.accent,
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
    marginBottom: 10,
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
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: colors.text,
    marginBottom: SPACING.md,
  },
  seeAll: {
    ...TYPOGRAPHY.body,
    color: colors.primary,
  },
  seeAllContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  chartCard: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: SPACING.md,
    borderRadius: RADIUS.button,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.small,
    backgroundColor: colors.cardLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  transactionTitle: {
    ...TYPOGRAPHY.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  transactionAmount: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: RADIUS.pill,
    ...SHADOWS.fab,
  },
  fabGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
  },
  timeframeRow: {
    marginBottom: SPACING.lg,
    maxHeight: 50,
  },
});