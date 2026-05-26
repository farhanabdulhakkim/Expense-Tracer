import React, { useState, memo } from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';
import { useColors, RADIUS, SHADOWS } from '../constants/theme';

interface ExpenseCardProps {
  expense: any;
  isExpanded: boolean;
  onPress: () => void;
  onEdit: (expense: any) => void;
  onDelete: (expense: any) => void;
  index?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ExpenseCard({
  expense,
  isExpanded,
  onPress,
  onEdit,
  onDelete,
  index = 0
}: ExpenseCardProps) {
  const colors = useColors();
  const [detailsVisible, setDetailsVisible] = useState(false);

  // Press scaling for the card itself
  const cardScale = useSharedValue(1);
  const cardOpacity = useSharedValue(1);

  // Press scaling for actions
  const detailsScale = useSharedValue(1);
  const editScale = useSharedValue(1);
  const deleteScale = useSharedValue(1);

  const getIconNameForCategory = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'food': return 'food-apple-outline';
      case 'shopping': return 'cart-outline';
      case 'travel': return 'bus';
      case 'bills': return 'file-document-outline';
      case 'friends': return 'account-group-outline';
      case 'family': return 'home-outline';
      case 'entertainment': return 'movie-roll';
      default: return 'credit-card-outline';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const isExpense = expense.type !== 'income';
  const iconName = getIconNameForCategory(expense.category);

  // Styles for action presses
  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
    opacity: cardOpacity.value,
  }));

  const animatedDetailsStyle = useAnimatedStyle(() => ({
    transform: [{ scale: detailsScale.value }],
  }));

  const animatedEditStyle = useAnimatedStyle(() => ({
    transform: [{ scale: editScale.value }],
  }));

  const animatedDeleteStyle = useAnimatedStyle(() => ({
    transform: [{ scale: deleteScale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 5) * 80).duration(400)}
      layout={LinearTransition.springify().damping(18).stiffness(150)}
      style={styles.cardContainer}
    >
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          cardScale.value = withSpring(0.98, { damping: 10, stiffness: 300 });
          cardOpacity.value = withSpring(0.95, { damping: 10, stiffness: 300 });
        }}
        onPressOut={() => {
          cardScale.value = withSpring(1.0, { damping: 10, stiffness: 300 });
          cardOpacity.value = withSpring(1.0, { damping: 10, stiffness: 300 });
        }}
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
          animatedCardStyle,
        ]}
      >
        <View style={styles.row}>
          <View style={styles.left}>
            <LinearGradient
              colors={['#7B61FF', '#5B8CFF']}
              style={styles.iconContainer}
            >
              <MaterialCommunityIcons
                name={iconName as any}
                size={22}
                color="#FFFFFF"
              />
            </LinearGradient>

            <View style={styles.textContainer}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {expense.title}
              </Text>

              <View style={styles.metaRow}>
                <Text style={[styles.category, { color: colors.textSecondary }]}>
                  {expense.category}
                </Text>
                <View style={[styles.dot, { backgroundColor: colors.textSecondary }]} />
                <Text style={[styles.spentFor, { color: colors.primary }]}>
                  {expense.spentFor}
                </Text>
              </View>
            </View>
          </View>

          <Text style={[styles.amount, { color: isExpense ? colors.text : colors.success }]}>
            {isExpense ? '-' : '+'}₹{expense.amount?.toFixed(2)}
          </Text>
        </View>

        {isExpanded && (
          <Animated.View
            entering={FadeInDown.duration(200)}
            exiting={FadeOut.duration(150)}
            style={[styles.actionRow, { borderTopColor: colors.border }]}
          >
            <AnimatedPressable
              style={[styles.actionButton, { backgroundColor: colors.cardLight, marginLeft: 0 }, animatedDetailsStyle]}
              onPress={() => setDetailsVisible(true)}
              onPressIn={() => { detailsScale.value = withSpring(0.92, { damping: 8 }); }}
              onPressOut={() => { detailsScale.value = withSpring(1.0, { damping: 8 }); }}
              accessibilityRole="button"
              accessibilityLabel="View transaction details"
            >
              <MaterialCommunityIcons name="information-outline" size={16} color={colors.text} />
              <Text style={[styles.actionBtnText, { color: colors.text }]} numberOfLines={1} allowFontScaling={false}>Details</Text>
            </AnimatedPressable>

            <AnimatedPressable
              style={[styles.actionButton, { backgroundColor: colors.primary }, animatedEditStyle]}
              onPress={() => onEdit(expense)}
              onPressIn={() => { editScale.value = withSpring(0.92, { damping: 8 }); }}
              onPressOut={() => { editScale.value = withSpring(1.0, { damping: 8 }); }}
              accessibilityRole="button"
              accessibilityLabel="Edit transaction"
            >
              <MaterialCommunityIcons name="pencil-outline" size={16} color="#FFFFFF" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]} numberOfLines={1} allowFontScaling={false}>Edit</Text>
            </AnimatedPressable>

            <AnimatedPressable
              style={[styles.actionButton, { backgroundColor: colors.danger }, animatedDeleteStyle]}
              onPress={() => onDelete(expense)}
              onPressIn={() => { deleteScale.value = withSpring(0.92, { damping: 8 }); }}
              onPressOut={() => { deleteScale.value = withSpring(1.0, { damping: 8 }); }}
              accessibilityRole="button"
              accessibilityLabel="Delete transaction"
            >
              <MaterialCommunityIcons name="trash-can-outline" size={16} color="#FFFFFF" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]} numberOfLines={1} allowFontScaling={false}>Delete</Text>
            </AnimatedPressable>
          </Animated.View>
        )}
      </AnimatedPressable>

      {/* Expense Details Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={detailsVisible}
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            entering={FadeInDown.duration(300)}
            exiting={FadeOut.duration(200)}
            style={[styles.modalContent, { backgroundColor: colors.card }]}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Expense Details</Text>
              <Pressable
                onPress={() => setDetailsVisible(false)}
                style={[styles.closeBtn, { backgroundColor: colors.cardLight }]}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </Pressable>
            </View>

            {/* Modal Body */}
            <View style={styles.modalBody}>
              <View style={styles.detailsIconWrapper}>
                <LinearGradient
                  colors={['#7B61FF', '#5B8CFF']}
                  style={styles.detailsIconContainer}
                >
                  <MaterialCommunityIcons name={iconName as any} size={32} color="#FFFFFF" />
                </LinearGradient>
              </View>

              <Text style={[styles.detailsAmount, { color: isExpense ? colors.text : colors.success }]}>
                {isExpense ? '-' : '+'}₹{expense.amount?.toFixed(2)}
              </Text>

              <Text style={[styles.detailsTitle, { color: colors.text }]}>{expense.title}</Text>

              <View style={[styles.detailsGrid, { borderColor: colors.border }]}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Category</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{expense.category}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Spent For</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{expense.spentFor}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Date Created</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{formatDate(expense.createdAt)}</Text>
                </View>
              </View>
            </View>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalActionButton, { backgroundColor: colors.primary }]}
                onPress={() => {
                  setDetailsVisible(false);
                  onEdit(expense);
                }}
              >
                <MaterialCommunityIcons name="pencil-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.modalActionBtnText}>Edit Expense</Text>
              </Pressable>

              <Pressable
                style={[styles.modalActionButton, { backgroundColor: colors.danger }]}
                onPress={() => {
                  setDetailsVisible(false);
                  onDelete(expense);
                }}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.modalActionBtnText}>Delete</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    marginBottom: 14,
  },
  card: {
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    ...SHADOWS.light,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  category: {
    fontSize: 12,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 6,
  },
  spentFor: {
    fontSize: 12,
    fontWeight: '600',
  },
  amount: {
    fontSize: 17,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 8,
  },
  actionBtnText: {
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: RADIUS.modal,
    borderTopRightRadius: RADIUS.modal,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '80%',
    ...SHADOWS.dark,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    alignItems: 'center',
    marginBottom: 28,
  },
  detailsIconWrapper: {
    marginBottom: 16,
  },
  detailsIconContainer: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsAmount: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  detailsGrid: {
    width: '100%',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    marginHorizontal: 6,
  },
  modalActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default memo(ExpenseCard);
