import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
} from 'react-native-reanimated';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  RADIUS,
  LAYOUT,
} from '../../constants/theme';

import ScreenHeader from '../../components/ScreenHeader';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { MainStackParamList } from '../../types/navigation';

import { useNavigation, useRoute } from '@react-navigation/native';
import { createExpense, updateExpense } from '../../services/expenseService';
import { useToastStore } from '../../store/useToastStore';

type AddExpenseNavigationProp =
  NativeStackNavigationProp<
    MainStackParamList,
    'AddExpense'
  >;

const categories = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
];

export default function AddExpenseScreen() {
  const navigation = useNavigation<AddExpenseNavigationProp>();
  const route = useRoute<any>();
  const expense = route.params?.expense;
  const showToast = useToastStore((state) => state.showToast);

  const [amount, setAmount] = useState(expense ? expense.amount.toString() : '');
  const [title, setTitle] = useState(expense ? expense.title : '');
  const [selectedCategory, setSelectedCategory] = useState(expense ? expense.category : 'Food');
  const [spentFor, setSpentFor] = useState<'Self' | 'Others'>(expense ? expense.spentFor : 'Self');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!amount || !title) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }
    try {
      setLoading(true);
      if (expense) {
        // Edit mode
        const expenseId = expense._id || expense.id;
        await updateExpense(expenseId, {
          amount: Number(amount),
          title,
          category: selectedCategory,
          spentFor,
          type: 'expense'
        });
        showToast('Changes saved successfully.', 'success');
      } else {
        // Create mode
        await createExpense({
          amount: Number(amount),
          title,
          category: selectedCategory,
          spentFor,
          type: 'expense'
        });
        showToast('Expense recorded successfully.', 'success');
      }
      navigation.goBack();
    } catch (error: any) {
      console.log(error.response?.data || error.message);
      showToast('Failed to save expense.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.contentWrapper}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 120,
            }}
            keyboardShouldPersistTaps="handled"
          >
          {/* Header */}
          <ScreenHeader
            title={expense ? 'Edit Expense' : 'Add Expense'}
            showBackButton
            onBackPress={() => navigation.goBack()}
          />

          {/* Amount Card */}
          <Animated.View
            entering={FadeInDown.delay(150).duration(700)}
          >
            <LinearGradient
              colors={['#7B61FF', '#5B8CFF']}
              style={styles.amountCard}
            >
              <Text style={styles.amountLabel}>
                Expense Amount
              </Text>

              <View style={styles.amountRow}>
                <Text style={styles.currency}>
                  ₹
                </Text>

                <TextInput
                  style={styles.amountInput}
                  placeholder="0"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                />
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Form Section */}
          <Animated.View
            entering={FadeInDown.delay(250).duration(700)}
            style={styles.formSection}
          >
            {/* Title */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Expense Title
              </Text>

              <TextInput
                style={styles.input}
                placeholder="What was this expense for?"
                placeholderTextColor={
                  COLORS.textSecondary
                }
                value={title}
                onChangeText={setTitle}
              />
            </View>

            {/* Category */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Category
              </Text>

              <View style={styles.chipsRow}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category}
                    onPress={() =>
                      setSelectedCategory(category)
                    }
                    style={[
                      styles.chip,
                      selectedCategory ===
                        category &&
                        styles.activeChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCategory ===
                          category &&
                          styles.activeChipText,
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Spent For */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Spent For
              </Text>

              <View style={styles.toggleRow}>
                {['Self', 'Others'].map(
                  (item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() =>
                        setSpentFor(
                          item as
                            | 'Self'
                            | 'Others'
                        )
                      }
                      style={[
                        styles.toggleCard,
                        spentFor === item &&
                          styles.activeToggle,
                      ]}
                    >
                      <Text
                        style={[
                          styles.toggleText,
                          spentFor === item &&
                            styles.activeToggleText,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>
          </Animated.View>
        </ScrollView>
        {/* Floating Save Button */}
        <Animated.View
          entering={FadeInDown.delay(350).duration(700)}
          style={styles.bottomContainer}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.saveBtn}
            onPress={handleSave}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel={expense ? "Save Changes" : "Save Expense"}
          >
            <LinearGradient
              colors={['#7B61FF', '#5B8CFF']}
              style={styles.saveGradient}
            >
              <Ionicons
                name="checkmark-circle"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.saveText}>
                {loading ? 'Saving...' : (expense ? 'Save Changes' : 'Save Expense')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
        </View>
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
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    fontWeight: '800',
  },

  amountCard: {
    marginTop: 30,
    borderRadius: RADIUS.card,
    padding: 30,
  },

  amountLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
    marginBottom: 18,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  currency: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
    marginRight: 10,
  },

  amountInput: {
    color: '#FFFFFF',
    fontSize: 54,
    fontWeight: '800',
    flex: 1,
  },

  formSection: {
    marginTop: 32,
  },

  inputContainer: {
    marginBottom: 30,
  },

  label: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },

  input: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.button,
    paddingHorizontal: 22,
    paddingVertical: 18,
    color: COLORS.text,
    fontSize: 15,
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  chip: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    marginRight: 12,
    marginBottom: 12,
  },

  activeChip: {
    backgroundColor: COLORS.primary,
  },

  chipText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  activeChipText: {
    color: '#FFFFFF',
  },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  toggleCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.button,
    paddingVertical: 22,
    alignItems: 'center',
  },

  activeToggle: {
    backgroundColor: COLORS.primary,
  },

  toggleText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 16,
  },

  activeToggleText: {
    color: '#FFFFFF',
  },

  bottomContainer: {
    position: 'absolute',
    bottom: 30,
    left: 24,
    right: 24,
  },

  saveBtn: {
    borderRadius: RADIUS.button,
    overflow: 'hidden',
  },

  saveGradient: {
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
});
