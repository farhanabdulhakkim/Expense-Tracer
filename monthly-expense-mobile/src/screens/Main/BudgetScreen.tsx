import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { getBudgetStatus, setBudget } from '../../services/budgetService';
import { getTopCategory } from '../../services/expenseService';
import { useToastStore } from '../../store/useToastStore';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
} from 'react-native-reanimated';

import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  RADIUS,
  LAYOUT,
} from '../../constants/theme';

import LoadingSkeleton from '../../components/LoadingSkeleton';
import ScreenHeader from '../../components/ScreenHeader';

export default function BudgetScreen() {
  const showToast = useToastStore((state) => state.showToast);
  const [budgetStatus, setBudgetStatus] = useState({ budget: 0, spent: 0, remaining: 0, percentageUsed: 0 });
  const [topCategory, setTopCategory] = useState<any>(null);
  const [inputBudget, setInputBudget] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [res, topCatRes] = await Promise.all([
        getBudgetStatus().catch(err => {
          console.log("getBudgetStatus failed:", err.response?.data || err.message);
          return { budget: 0, spent: 0, remaining: 0 };
        }),
        getTopCategory().catch(err => {
          console.log("getTopCategory failed:", err.response?.data || err.message);
          return { topCategory: null };
        })
      ]);

      console.log("BUDGET STATUS RESPONSE:", res);
      console.log("BUDGET TOP CAT RESPONSE:", topCatRes);

      const budgetVal = res.budget || 0;
      const spentVal = res.spent || 0;
      const remainingVal = res.remaining || 0;
      const percentageUsedVal = budgetVal > 0 ? (spentVal / budgetVal) * 100 : 0;

      setBudgetStatus({
        budget: budgetVal,
        spent: spentVal,
        remaining: remainingVal,
        percentageUsed: percentageUsedVal
      });

      setTopCategory(topCatRes.topCategory || null);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const [updating, setUpdating] = useState(false);

  const handleSaveBudget = async () => {
    if (!inputBudget) {
      showToast('Please enter a budget amount.', 'error');
      return;
    }

    try {
      setUpdating(true);
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const amountVal = Number(inputBudget);

      if (isNaN(amountVal) || amountVal <= 0) {
        showToast('Please enter a valid amount.', 'error');
        return;
      }

      const payload = {
        amount: amountVal,
        month,
        year
      };
      console.log("UPDATING BUDGET PAYLOAD:", payload);
      await setBudget(payload);
      showToast(`Monthly budget updated to ₹${amountVal}`, 'success');
      setInputBudget('');
      await loadData();
    } catch (error) {
      console.log(error);
      showToast('Failed to update budget limit.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 120,
          }}
        >
          <View style={styles.contentWrapper}>
            {/* Header */}
            <View style={styles.header}>
              <LoadingSkeleton width={120} height={34} borderRadius={6} style={{ marginBottom: 8 }} />
              <LoadingSkeleton width={200} height={16} borderRadius={4} />
            </View>

            {/* Main Budget Card Skeleton */}
            <LoadingSkeleton width="100%" height={220} borderRadius={34} style={{ marginBottom: 30 }} />

            {/* Insights Skeletons */}
            <View style={styles.section}>
              <LoadingSkeleton width={100} height={22} borderRadius={4} style={{ marginBottom: 18 }} />
              <LoadingSkeleton width="100%" height={80} borderRadius={24} style={{ marginBottom: 16 }} />
              <LoadingSkeleton width="100%" height={80} borderRadius={24} style={{ marginBottom: 16 }} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const { budget, spent, remaining, percentageUsed: percentage } = budgetStatus;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 120,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.contentWrapper}>
            {/* Header */}
            <ScreenHeader
              title="Budget"
              subtitle="Control your financial goals"
            />

        {/* Main Budget Card */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(700)}
        >
          <LinearGradient
            colors={['#7B61FF', '#5B8CFF']}
            style={styles.mainCard}
          >
            <View style={styles.budgetTop}>
              <View>
                <Text style={styles.budgetLabel}>
                  Monthly Budget
                </Text>

                <Text style={styles.budgetAmount}>
                  ₹{budget}
                </Text>
              </View>

              <View style={styles.iconCircle}>
                <Ionicons
                  name="wallet-outline"
                  size={26}
                  color="#FFFFFF"
                />
              </View>
            </View>

            {/* Progress */}
            <View style={styles.progressWrapper}>
              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${percentage}%`,
                    },
                  ]}
                />
              </View>

              <Text style={styles.progressText}>
                {percentage.toFixed(0)}% Used
              </Text>
            </View>

            {/* Bottom Stats */}
            <View style={styles.bottomRow}>
              <View>
                <Text style={styles.bottomLabel}>
                  Spent
                </Text>

                <Text style={styles.bottomValue}>
                  ₹{spent}
                </Text>
              </View>

              <View>
                <Text style={styles.bottomLabel}>
                  Remaining
                </Text>

                <Text style={styles.bottomValue}>
                  ₹{remaining}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Insights */}
        <Animated.View
          entering={FadeInDown.delay(250).duration(700)}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            Insights
          </Text>

          {/* Spend Status Insight */}
          <View style={styles.insightCard}>
            <View style={styles.insightLeft}>
              <LinearGradient
                colors={['#FF5F6D', '#FFC371']}
                style={styles.insightIcon}
              >
                <MaterialCommunityIcons
                  name="trending-up"
                  size={20}
                  color="#FFFFFF"
                />
              </LinearGradient>

              <View>
                <Text style={styles.insightTitle}>
                  {spent > 0 ? 'Current Spend' : 'No Spending Yet'}
                </Text>

                <Text style={styles.insightSubtitle}>
                  {spent > 0 
                    ? `You have spent ₹${spent.toFixed(2)} so far this month.`
                    : 'Start adding expenses to see real-time insights.'}
                </Text>
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textSecondary}
            />
          </View>

          {/* Top Category Insight */}
          <View style={styles.insightCard}>
            <View style={styles.insightLeft}>
              <LinearGradient
                colors={['#56CCF2', '#2F80ED']}
                style={styles.insightIcon}
              >
                <MaterialCommunityIcons
                  name={topCategory ? 'food-outline' : 'credit-card-outline'}
                  size={20}
                  color="#FFFFFF"
                />
              </LinearGradient>

              <View>
                <Text style={styles.insightTitle}>
                  {topCategory ? `Top Category: ${topCategory._id}` : 'Top Category'}
                </Text>

                <Text style={styles.insightSubtitle}>
                  {topCategory
                    ? `${topCategory._id} dominates your spending at ₹${topCategory.totalAmount?.toFixed(2)}.`
                    : 'No category details available yet.'}
                </Text>
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textSecondary}
            />
          </View>
        </Animated.View>

        {/* Warning Card */}
        <Animated.View
          entering={FadeInDown.delay(350).duration(700)}
        >
          <LinearGradient
            colors={
              budget === 0
                ? ['rgba(123,97,255,0.15)', 'rgba(91,140,255,0.08)']
                : percentage >= 90
                ? ['rgba(255,51,102,0.15)', 'rgba(255,102,153,0.08)']
                : percentage >= 70
                ? ['rgba(255,95,109,0.15)', 'rgba(255,195,113,0.08)']
                : ['rgba(56,239,125,0.15)', 'rgba(17,153,142,0.08)']
            }
            style={styles.warningCard}
          >
            <View style={styles.warningTop}>
              <Ionicons
                name={
                  budget === 0
                    ? 'wallet-outline'
                    : percentage >= 90
                    ? 'alert-circle-outline'
                    : percentage >= 70
                    ? 'warning-outline'
                    : 'checkmark-circle-outline'
                }
                size={24}
                color={
                  budget === 0
                    ? COLORS.primary
                    : percentage >= 90
                    ? '#FF3366'
                    : percentage >= 70
                    ? '#FF8A65'
                    : '#38ef7d'
                }
              />

              <Text style={[
                styles.warningTitle,
                {
                  color:
                    budget === 0
                      ? COLORS.primary
                      : percentage >= 90
                      ? '#FF3366'
                      : percentage >= 70
                      ? '#FF8A65'
                      : '#38ef7d'
                }
              ]}>
                {
                  budget === 0
                    ? 'Set Monthly Budget'
                    : percentage >= 90
                    ? 'Over Budget Alert!'
                    : percentage >= 70
                    ? 'Budget Alert'
                    : 'Budget Safe'
                }
              </Text>
            </View>

            <Text style={styles.warningText}>
              {
                budget === 0
                  ? "You haven't set a budget for this month yet. Setting a budget helps you control your spending and save more!"
                  : percentage >= 90
                  ? `Warning: You have used ${percentage.toFixed(0)}% of your monthly budget (₹${spent} of ₹${budget}). Try freezing non-essential spending!`
                  : percentage >= 70
                  ? `You have already used ${percentage.toFixed(0)}% of your monthly budget. Try reducing entertainment and food expenses for better savings.`
                  : `Looking good! You have only used ${percentage.toFixed(0)}% of your monthly budget. Keep tracking your expenses.`
              }
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Set Budget Form (Aesthetics match AddExpenseScreen amount card) */}
        <Animated.View
          entering={FadeInDown.delay(450).duration(700)}
          style={styles.formSection}
        >
          <Text style={styles.formTitle}>Set Custom Monthly Budget</Text>

          <LinearGradient
            colors={['#2A2A38', '#1A1A24']}
            style={styles.amountInputCard}
          >
            <Text style={styles.amountInputLabel}>
              Budget Amount (₹)
            </Text>

            <View style={styles.amountInputRow}>
              <Text style={styles.currencySymbol}>
                ₹
              </Text>

              <TextInput
                style={styles.textInputStyle}
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={inputBudget}
                onChangeText={setInputBudget}
                keyboardType="numeric"
              />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Action Save Button */}
        <Animated.View
          entering={FadeInDown.delay(550).duration(700)}
          style={styles.buttonContainer}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.button}
            onPress={handleSaveBudget}
            disabled={updating}
          >
            <LinearGradient
              colors={['#7B61FF', '#5B8CFF']}
              style={styles.buttonGradient}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.buttonText}>
                {updating ? 'Saving...' : 'Save Budget'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
          </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: LAYOUT.maxWidth,
    alignSelf: 'center',
  },

  header: {
    marginTop: 20,
    marginBottom: 28,
  },

  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '800',
  },

  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 8,
    fontSize: 15,
  },

  mainCard: {
    borderRadius: RADIUS.card,
    padding: 28,
  },

  budgetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  budgetLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
  },

  budgetAmount: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    marginTop: 10,
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.button,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressWrapper: {
    marginTop: 32,
  },

  progressBackground: {
    height: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.pill,
  },

  progressText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontWeight: '600',
  },

  bottomRow: {
    marginTop: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  bottomLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
  },

  bottomValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
  },

  section: {
    marginTop: 34,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 18,
  },

  insightCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  insightLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  insightIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.small,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  insightTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },

  insightSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  warningCard: {
    marginTop: 18,
    borderRadius: RADIUS.card,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,138,101,0.15)',
  },

  warningTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  warningTitle: {
    color: '#FF8A65',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
  },

  warningText: {
    color: COLORS.textSecondary,
    lineHeight: 24,
    fontSize: 14,
  },

  buttonContainer: {
    marginTop: 10,
    marginBottom: 30,
  },

  button: {
    borderRadius: RADIUS.button,
    overflow: 'hidden',
  },

  buttonGradient: {
    paddingVertical: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 10,
  },

  formSection: {
    marginTop: 34,
  },

  formTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 18,
  },

  amountInputCard: {
    borderRadius: RADIUS.card,
    padding: 26,
  },

  amountInputLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 12,
  },

  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  currencySymbol: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    marginRight: 8,
  },

  textInputStyle: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
    flex: 1,
    paddingVertical: 0,
  },
});
