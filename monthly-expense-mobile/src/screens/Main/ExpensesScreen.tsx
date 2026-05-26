import React, {
  useState,
  useEffect,
  useMemo,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  FlatList,
  Pressable,
} from 'react-native';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation';
import { useCallback } from 'react';
import { getExpenses, getExpenseSummary, deleteExpense } from '../../services/expenseService';
import { useFilterStore } from '../../store/useFilterStore';
import { useToastStore } from '../../store/useToastStore';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
  LinearTransition,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import {
  useColors,
  TYPOGRAPHY,
  SPACING,
  RADIUS,
  LAYOUT,
} from '../../constants/theme';



import SearchBar from '../../components/SearchBar';
import FilterChip from '../../components/FilterChip';
import ExpenseCard from '../../components/ExpenseCard';
import EmptyState from '../../components/EmptyState';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ScreenHeader from '../../components/ScreenHeader';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ExpensesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const colors = useColors();
  const COLORS = colors;
  const styles = getStyles(colors);
  const { timeframe, setTimeframe } = useFilterStore();
  const showToast = useToastStore((state) => state.showToast);

  const fabScale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const [expenses, setExpenses] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({ totalSpent: 0 });
  const [loading, setLoading] = useState(true);

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest' | 'category'>('newest');

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          setLoading(true);
          const [expRes, sumRes] = await Promise.all([
            getExpenses(timeframe).catch(err => {
              console.log("getExpenses failed:", err.response?.data || err.message);
              return { data: [] };
            }),
            getExpenseSummary(timeframe).catch(err => {
              console.log("getExpenseSummary failed:", err.response?.data || err.message);
              return { summary: { totalSpent: 0, selfSpent: 0, othersSpent: 0 } };
            })
          ]);
          console.log("EXPENSE RESPONSE", expRes);
          const expenseList = expRes.data || [];
          console.log("EXPENSE COUNT", expenseList.length);
          setExpenses(expenseList);
          setSummary(sumRes.summary || { totalSpent: 0 });
        } catch (error: any) {
          console.log(error.response?.data || error.message);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }, [timeframe])
  );

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const matchesCategory = selectedCategory === 'All' || expense.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = expense.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            expense.category?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [expenses, selectedCategory, searchQuery]);

  const sortedExpenses = useMemo(() => {
    return [...filteredExpenses].sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'highest') return b.amount - a.amount;
      if (sortBy === 'lowest') return a.amount - b.amount;
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      return 0;
    });
  }, [filteredExpenses, sortBy]);

  const handleEdit = (expense: any) => {
    navigation.navigate('AddExpense', { expense });
  };

  const handleDeletePrompt = (expense: any) => {
    const expenseId = expense._id || expense.id;
    if (Platform.OS === 'web') {
      const confirmDelete = window.confirm('Are you sure you want to delete this expense?');
      if (confirmDelete) {
        performDelete(expenseId);
      }
    } else {
      Alert.alert(
        'Delete Expense',
        'Are you sure you want to delete this expense?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: () => performDelete(expenseId)
          }
        ]
      );
    }
  };

  const performDelete = async (id: string) => {
    try {
      setLoading(true);
      await deleteExpense(id);
      showToast('Expense deleted successfully.', 'success');
      // Refresh list
      const expRes = await getExpenses(timeframe);
      setExpenses(expRes.data || []);
      const sumRes = await getExpenseSummary(timeframe);
      setSummary(sumRes.summary || { totalSpent: 0 });
    } catch (err: any) {
      console.log('Error deleting expense:', err.response?.data || err.message);
      showToast('Failed to delete expense.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderHeader = () => (
    <View>
      {/* Header */}
      <ScreenHeader
        title="Expenses"
        subtitle="Track your spending smartly"
        showBackButton
        onBackPress={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity style={styles.notificationBtn} accessibilityRole="button" accessibilityLabel="View notifications">
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.text}
            />
          </TouchableOpacity>
        }
      />

      {/* Search */}
      <Animated.View
        entering={FadeInDown.delay(150).duration(700)}
        style={{ marginTop: 28 }}
      >
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search expenses..."
        />
      </Animated.View>

      {/* Timeframe Filters */}
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        entering={FadeInDown.delay(200).duration(700)}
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

      {/* Filters */}
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        entering={FadeInDown.delay(250).duration(700)}
        style={styles.filterRow}
      >
        {[
          'All',
          'Food',
          'Travel',
          'Shopping',
          'Entertainment',
          'Bills',
          'Others'
        ].map((item, index) => (
          <FilterChip
            key={index}
            label={item}
            isActive={selectedCategory === item}
            onPress={() => setSelectedCategory(item)}
          />
        ))}
      </Animated.ScrollView>

      {/* Sort Selector */}
      <Animated.View 
        entering={FadeInDown.delay(300).duration(700)}
        style={styles.sortHeader}
      >
        <Text style={styles.sortLabel}>Sort by:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortScroll}>
          {[
            { id: 'newest', label: 'Newest' },
            { id: 'oldest', label: 'Oldest' },
            { id: 'highest', label: 'Highest' },
            { id: 'lowest', label: 'Lowest' },
            { id: 'category', label: 'Category' },
          ].map((option) => (
            <FilterChip
              key={option.id}
              label={option.label}
              isActive={sortBy === option.id}
              onPress={() => setSortBy(option.id as any)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* Total Spend Card */}
      <Animated.View
        entering={FadeInDown.delay(350).duration(700)}
      >
        <LinearGradient
          colors={['#7B61FF', '#5B8CFF']}
          style={styles.totalCard}
        >
          <Text style={styles.totalLabel}>
            Total Spend ({timeframe.charAt(0).toUpperCase() + timeframe.slice(1)})
          </Text>

          <Text style={styles.totalAmount}>
            ₹{summary.totalSpent?.toFixed(2) || '0.00'}
          </Text>

          <View style={styles.totalBottom}>
            <Text style={styles.totalSub}>
              Smart finance tracking
            </Text>

            <Ionicons
              name="trending-up"
              size={18}
              color="#FFFFFF"
            />
          </View>
        </LinearGradient>
      </Animated.View>

      {loading && (
        <View style={[styles.expenseList, { marginTop: 14 }]}>
          <LoadingSkeleton.Card />
          <LoadingSkeleton.Card />
          <LoadingSkeleton.Card />
          <LoadingSkeleton.Card />
        </View>
      )}
    </View>
  );

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const expenseId = item._id || item.id;
    return (
      <Animated.View
        entering={FadeInDown.delay(Math.min(index, 5) * 50).duration(400)}
        layout={LinearTransition.springify().damping(18).stiffness(150)}
      >
        <ExpenseCard
          expense={item}
          isExpanded={expandedId === expenseId}
          onPress={() => setExpandedId(expandedId === expenseId ? null : expenseId)}
          onEdit={handleEdit}
          onDelete={handleDeletePrompt}
          index={index}
        />
      </Animated.View>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <Animated.View entering={FadeInDown.delay(100).duration(700)}>
        <EmptyState
          title="No expenses found"
          description="Try adjusting your search query or add a new transaction."
          icon="receipt-text-minus-outline"
        />
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentWrapper}>
        <FlatList
          data={loading ? [] : sortedExpenses}
          renderItem={renderItem}
          keyExtractor={(item, index) => item._id || item.id || index.toString()}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 120,
          }}
        />

        {/* Floating Add Button */}
        <AnimatedPressable
          onPress={() => navigation.navigate('AddExpense')}
          onPressIn={() => { fabScale.value = withSpring(0.85, { damping: 10 }); }}
          onPressOut={() => { fabScale.value = withSpring(1.0, { damping: 10 }); }}
          style={[styles.floatingBtn, fabStyle]}
        >
          <LinearGradient
            colors={['#7B61FF', '#5B8CFF']}
            style={styles.floatingGradient}
          >
            <Ionicons
              name="add"
              size={30}
              color="#FFFFFF"
            />
          </LinearGradient>
        </AnimatedPressable>
      </View>
    </SafeAreaView>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: SPACING.lg,
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: LAYOUT.maxWidth,
    alignSelf: 'center',
  },

  header: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backBtn: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.button,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 16,
  },

  title: {
    ...TYPOGRAPHY.h1,
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
  },

  subtitle: {
    color: colors.textSecondary,
    marginTop: 8,
    fontSize: 15,
  },

  notificationBtn: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.button,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchContainer: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: RADIUS.button,
    paddingHorizontal: 18,
    height: 60,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    marginLeft: 12,
    fontSize: 15,
  },

  filterRow: {
    marginTop: 24,
    maxHeight: 50,
  },

  filterChip: {
    backgroundColor: colors.card,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADIUS.button,
    marginRight: 12,
  },

  activeFilterChip: {
    backgroundColor: colors.primary,
  },

  filterText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  totalCard: {
    marginTop: 28,
    borderRadius: RADIUS.card,
    padding: 28,
  },

  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
  },

  totalAmount: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    marginTop: 14,
  },

  totalBottom: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },

  totalSub: {
    color: '#FFFFFF',
    marginRight: 8,
    fontWeight: '500',
  },

  expenseList: {
    marginTop: 28,
  },

  expenseCard: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    padding: 20,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.small,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  expenseTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  category: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 10,
    backgroundColor: colors.textSecondary,
    marginHorizontal: 8,
  },

  spentFor: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  amount: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },

  floatingBtn: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    elevation: 10,
  },

  floatingGradient: {
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyStateText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  dateText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: RADIUS.small,
    marginLeft: 12,
  },
  editActionButton: {
    backgroundColor: colors.primary,
  },
  deleteActionButton: {
    backgroundColor: colors.secondary,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  sortHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingHorizontal: 4,
  },
  sortLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    marginRight: 10,
  },
  sortScroll: {
    flex: 1,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.small,
    backgroundColor: colors.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeSortChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortChipText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  activeSortChipText: {
    color: '#FFFFFF',
  },
  timeframeRow: {
    marginTop: 12,
    maxHeight: 50,
    marginBottom: 4,
  },
  timeframeChip: {
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.button,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTimeframeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timeframeText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  activeTimeframeText: {
    color: '#FFFFFF',
  },
});