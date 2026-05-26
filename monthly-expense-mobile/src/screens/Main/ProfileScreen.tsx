import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Linking,
  Switch,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getBudgetStatus } from '../../services/budgetService';
import { getExpenses, getTopCategory } from '../../services/expenseService';
import { updateUserProfile } from '../../services/authService';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut, FadeInDown } from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors, SPACING, TYPOGRAPHY, SHADOWS, RADIUS, LAYOUT } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useToastStore } from '../../store/useToastStore';
import { BASE_URL } from '../../services/api';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ScreenHeader from '../../components/ScreenHeader';
import StatCard from '../../components/StatCard';

export default function ProfileScreen() {
  const { logout, user, updateUser, token } = useAuthStore();
  const colors = useColors();
  const styles = getStyles(colors);
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const showToast = useToastStore((state) => state.showToast);
  
  const [profileStats, setProfileStats] = useState({
    budget: 0,
    spent: 0,
    remaining: 0,
    expensesCount: 0,
  });
  const [topCategory, setTopCategory] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Export Modal States
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf'>('csv');
  const [exportRange, setExportRange] = useState<'month' | 'year' | 'all'>('month');
  const [exporting, setExporting] = useState(false);

  // Logout Modal State
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  // Preference switches
  const { isDarkMode, toggleTheme } = useThemeStore();
  const [notifications, setNotifications] = useState(true);
  const [analyticsPref, setAnalyticsPref] = useState(true);

  // Inline name edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }
    try {
      setUpdatingProfile(true);
      const res = await updateUserProfile(editName.trim());
      await updateUser(res.user);
      setIsEditing(false);
      showToast('Profile updated successfully.', 'success');
    } catch (err: any) {
      console.log('Error updating profile:', err.response?.data || err.message);
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleExport = async () => {
    if (!token) {
      showToast('You must be logged in to export data.', 'error');
      return;
    }
    
    try {
      setExporting(true);
      const url = `${BASE_URL}/expenses/export?token=${encodeURIComponent(token)}&format=${exportFormat}&range=${exportRange}`;
      
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        showToast('Unable to open export download URL.', 'error');
        setExporting(false);
        return;
      }
      
      await Linking.openURL(url);
      setExporting(false);
      setExportModalVisible(false);
      showToast(`Exporting as ${exportFormat.toUpperCase()} started successfully!`, 'success');
    } catch (err: any) {
      console.log('Error exporting expenses:', err.message);
      setExporting(false);
      showToast('An error occurred while attempting to download the export.', 'error');
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [budgetRes, expensesRes, topCatRes] = await Promise.all([
        getBudgetStatus().catch(err => {
          console.log("Profile getBudgetStatus failed:", err.response?.data || err.message);
          return { budget: 0, spent: 0, remaining: 0 };
        }),
        getExpenses().catch(err => {
          console.log("Profile getExpenses failed:", err.response?.data || err.message);
          return { count: 0, data: [] };
        }),
        getTopCategory().catch(err => {
          console.log("Profile getTopCategory failed:", err.response?.data || err.message);
          return { topCategory: null };
        })
      ]);

      setProfileStats({
        budget: budgetRes.budget || 0,
        spent: budgetRes.spent || 0,
        remaining: budgetRes.remaining || 0,
        expensesCount: expensesRes.count !== undefined ? expensesRes.count : (expensesRes.data?.length || 0),
      });

      setTopCategory(topCatRes.topCategory || null);
      setExpenses(expensesRes.data || []);
    } catch (err: any) {
      console.log("Error loading profile data:", err);
      setError("Failed to load profile details. Please pull down to refresh.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleLogoutPress = () => {
    setLogoutModalVisible(true);
  };

  const getSpendingHealth = () => {
    const totalSpent = profileStats.spent || 0;
    if (totalSpent === 0) {
      return { score: 100, status: "Excellent", color: colors.success };
    }

    let budgetContribution = 30; 
    const percentageUsed = profileStats.budget > 0 ? (totalSpent / profileStats.budget) * 100 : 0;
    
    if (profileStats.budget > 0) {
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

    const maxPossible = profileStats.budget > 0 ? 100 : 90;
    let score = budgetContribution + concentrationContribution + patternContribution;
    if (profileStats.budget === 0) {
      score = Math.round((score / maxPossible) * 100);
    }

    let status = "Excellent";
    let color = colors.success;

    if (score >= 90) {
      status = "Excellent";
      color = colors.success;
    } else if (score >= 75) {
      status = "Good";
      color = colors.success;
    } else if (score >= 50) {
      status = "Needs Improvement";
      color = colors.warning;
    } else {
      status = "High Spending Risk";
      color = colors.danger;
    }

    return { score, status, color };
  };

  const getAchievements = () => {
    const list = [];
    const budgetVal = profileStats.budget;
    const spentVal = profileStats.spent;
    const countVal = profileStats.expensesCount;

    if (budgetVal > 0 && spentVal <= budgetVal) {
      list.push({
        title: "Budget Keeper",
        description: "Stayed within budget limits this month",
        icon: "trophy",
        color: colors.warning,
      });
    }
    if (countVal >= 5) {
      list.push({
        title: "Consistent Tracker",
        description: "Logged 5 or more expenses",
        icon: "checkmark-circle",
        color: colors.success,
      });
    }
    if (budgetVal > 0 && spentVal > 0 && (spentVal / budgetVal) <= 0.5) {
      list.push({
        title: "Smart Saver",
        description: "Kept spending under 50% of budget",
        icon: "wallet",
        color: colors.accent,
      });
    }

    if (list.length === 0) {
      list.push({
        title: "Financial Explorer",
        description: "Track more expenses and set budgets to unlock badges",
        icon: "compass",
        color: colors.textSecondary,
      });
    }

    return list;
  };

  if (loading && !profileStats.budget && !profileStats.expensesCount) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
          {/* Header Skeleton */}
          <View style={styles.headerSkeleton}>
            <LoadingSkeleton width={120} height={24} borderRadius={4} style={{ marginBottom: 8 }} />
            <LoadingSkeleton width={200} height={16} borderRadius={4} />
          </View>

          {/* Profile Card Skeleton */}
          <View style={styles.profileCardSkeleton}>
            <LoadingSkeleton width={90} height={90} borderRadius={45} style={{ marginBottom: 18 }} />
            <LoadingSkeleton width={140} height={20} borderRadius={4} style={{ marginBottom: 8 }} />
            <LoadingSkeleton width={180} height={14} borderRadius={4} />
          </View>

          {/* Stats Skeletons */}
          <View style={styles.statsGridRow}>
            <LoadingSkeleton.Stat />
            <LoadingSkeleton.Stat />
          </View>
          <View style={[styles.statsGridRow, { marginTop: 12 }]}>
            <LoadingSkeleton.Stat />
            <LoadingSkeleton.Stat />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const memberSince = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) 
    : 'May 2026';

  const health = getSpendingHealth();
  const achievements = getAchievements();

  // Calculation averages
  const totalSpent = profileStats.spent;
  const count = profileStats.expensesCount;
  const averageExpense = count > 0 ? totalSpent / count : 0;
  const largestExpense = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.contentWrapper}>
          <ScreenHeader
            title="Profile"
            subtitle="Manage your account & settings"
          />

          {/* Profile Hero Card */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(500)}
            style={styles.profileHeroCard}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryGradientEnd]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </LinearGradient>

            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.editInput}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter name..."
                  placeholderTextColor={colors.textSecondary}
                  autoFocus
                />
                <View style={styles.editButtons}>
                  <TouchableOpacity 
                    style={[styles.editBtn, styles.saveBtn]} 
                    onPress={handleSaveProfile}
                    disabled={updatingProfile}
                  >
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.editBtn, styles.cancelBtn]} 
                    onPress={() => setIsEditing(false)}
                    disabled={updatingProfile}
                  >
                    <Ionicons name="close" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{user?.name || 'User'}</Text>
                  <TouchableOpacity style={styles.editIconBtn} onPress={() => {
                    setEditName(user?.name || '');
                    setIsEditing(true);
                  }}>
                    <Ionicons name="pencil-outline" size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.email}>{user?.email || 'No email associated'}</Text>
                <Text style={styles.memberSub}>Member since {memberSince}</Text>
              </>
            )}
          </Animated.View>

          {/* Financial Summary */}
          <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Financial Summary</Text>
            {isTablet ? (
              <View style={{ flexDirection: 'row', gap: SPACING.md }}>
                <StatCard
                  label="Current Budget"
                  value={`₹${profileStats.budget.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                  icon="credit-card-outline"
                  gradientColors={['#7B61FF', '#5B8CFF']}
                />
                <StatCard
                  label="Total Spent"
                  value={`₹${profileStats.spent.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                  icon="cash-multiple"
                  gradientColors={['#FF5F6D', '#FFC371']}
                />
                <StatCard
                  label="Remaining"
                  value={`₹${profileStats.remaining.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                  icon="wallet-outline"
                  gradientColors={['#10B981', '#059669']}
                  badgeText={profileStats.remaining < 0 ? 'Overspent' : 'Safe'}
                  badgeColor={profileStats.remaining < 0 ? colors.danger : colors.success}
                />
                <StatCard
                  label="Transactions"
                  value={`${profileStats.expensesCount}`}
                  icon="receipt"
                  gradientColors={['#56CCF2', '#2F80ED']}
                />
              </View>
            ) : (
              <>
                <View style={styles.gridRow}>
                  <StatCard
                    label="Current Budget"
                    value={`₹${profileStats.budget.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon="credit-card-outline"
                    gradientColors={['#7B61FF', '#5B8CFF']}
                  />
                  <StatCard
                    label="Total Spent"
                    value={`₹${profileStats.spent.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon="cash-multiple"
                    gradientColors={['#FF5F6D', '#FFC371']}
                  />
                </View>
                <View style={[styles.gridRow, { marginTop: SPACING.md }]}>
                  <StatCard
                    label="Remaining"
                    value={`₹${profileStats.remaining.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon="wallet-outline"
                    gradientColors={['#10B981', '#059669']}
                    badgeText={profileStats.remaining < 0 ? 'Overspent' : 'Safe'}
                    badgeColor={profileStats.remaining < 0 ? colors.danger : colors.success}
                  />
                  <StatCard
                    label="Transactions"
                    value={`${profileStats.expensesCount}`}
                    icon="receipt"
                    gradientColors={['#56CCF2', '#2F80ED']}
                  />
                </View>
              </>
            )}
          </Animated.View>

          {/* Financial Snapshot */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Financial Snapshot</Text>
            <LinearGradient
              colors={[colors.card, 'rgba(123, 97, 255, 0.03)']}
              style={styles.snapshotCard}
            >
              <View style={styles.snapshotRow}>
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotLabel}>Health Score</Text>
                  <Text style={[styles.snapshotValue, { color: health.color }]}>{health.score} / 100</Text>
                  <Text style={styles.snapshotSub}>{health.status}</Text>
                </View>
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotLabel}>Top Category</Text>
                  <Text style={[styles.snapshotValue, { color: colors.primary }]}>
                    {topCategory ? topCategory._id : 'None'}
                  </Text>
                  <Text style={styles.snapshotSub}>
                    {topCategory ? `₹${topCategory.totalAmount?.toLocaleString()} spent` : 'No expenses'}
                  </Text>
                </View>
              </View>

              <View style={styles.snapshotDivider} />

              <View style={styles.snapshotRow}>
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotLabel}>Largest Expense</Text>
                  <Text style={[styles.snapshotValue, { color: colors.text }]}>₹{largestExpense.toFixed(0)}</Text>
                </View>
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotLabel}>Average Expense</Text>
                  <Text style={[styles.snapshotValue, { color: colors.text }]}>₹{averageExpense.toFixed(0)}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Achievement Card Section */}
          <Animated.View entering={FadeInDown.delay(250).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            <View style={[styles.achievementsBox, isTablet && { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }]}>
              {achievements.map((ach, idx) => (
                <Animated.View 
                  key={idx} 
                  entering={FadeInDown.delay(300 + idx * 80).duration(400)}
                  style={[
                    styles.achievementItem, 
                    { borderColor: colors.border },
                    isTablet && { width: '48%', borderBottomWidth: 0, paddingVertical: 12, marginBottom: 0 }
                  ]}
                >
                  <View style={[styles.achievementIconCircle, { backgroundColor: ach.color + '15' }]}>
                    <Ionicons name={ach.icon as any} size={22} color={ach.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.achievementTitleText, { color: colors.text }]}>{ach.title}</Text>
                    <Text style={[styles.achievementDescText, { color: colors.textSecondary }]}>{ach.description}</Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          {/* Export Center */}
          <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Export Center</Text>
            <TouchableOpacity 
              style={styles.settingRow} 
              onPress={() => setExportModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={styles.settingRowLeft}>
                <Ionicons name="cloud-download-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>Export Reports</Text>
              </View>
              <View style={styles.badgeLabel}>
                <Text style={styles.badgeLabelText}>CSV / PDF</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* App Preferences */}
          <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>App Preferences</Text>
            
            <View style={styles.settingRow}>
              <View style={styles.settingRowLeft}>
                <Ionicons name="moon-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>Dark Mode</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                trackColor={{ false: 'rgba(255,255,255,0.06)', true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingRowLeft}>
                <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>Push Notifications</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: 'rgba(255,255,255,0.06)', true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingRowLeft}>
                <Ionicons name="stats-chart-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>Analytics Preferences</Text>
              </View>
              <Switch
                value={analyticsPref}
                onValueChange={setAnalyticsPref}
                trackColor={{ false: 'rgba(255,255,255,0.06)', true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </Animated.View>

          {/* Help & Support */}
          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Help & Support</Text>
            
            <TouchableOpacity 
              style={styles.settingRow}
              onPress={() => showToast("Please contact support at support@expensetracker.com.", "info")}
              activeOpacity={0.7}
            >
              <View style={styles.settingRowLeft}>
                <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>Help Center</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.settingRow}
              onPress={() => showToast("Expense Tracker v1.2.0 - A premium personal finance dashboard client.", "info")}
              activeOpacity={0.7}
            >
              <View style={styles.settingRowLeft}>
                <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                <Text style={[styles.settingRowText, { color: colors.text }]}>About Application</Text>
              </View>
              <Text style={[styles.versionText, { color: colors.textSecondary }]}>v1.2.0</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Logout Experience */}
          <Animated.View entering={FadeInDown.delay(450).duration(500)} style={{ marginTop: 10 }}>
            <TouchableOpacity
              style={styles.logoutButton}
              activeOpacity={0.8}
              onPress={handleLogoutPress}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.danger} style={{ marginRight: 8 }} />
              <Text style={[styles.logoutText, { color: colors.danger }]}>Logout Session</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Export Modal */}
      <Modal
        visible={exportModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setExportModalVisible(false)}
      >
        <Animated.View 
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={styles.modalOverlay}
        >
          <Animated.View 
            entering={FadeInDown.duration(300).springify().damping(18)}
            exiting={FadeOut.duration(150)}
            style={styles.modalContent}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Export Expenses</Text>
              <TouchableOpacity 
                onPress={() => setExportModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Format Selection */}
            <Text style={styles.sectionLabel}>Select Format</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  exportFormat === 'csv' && styles.optionButtonActive,
                ]}
                onPress={() => setExportFormat('csv')}
              >
                <MaterialCommunityIcons 
                  name="file-table-outline" 
                  size={20} 
                  color={exportFormat === 'csv' ? '#FFFFFF' : colors.textSecondary} 
                />
                <Text style={[
                  styles.optionText,
                  exportFormat === 'csv' && styles.optionTextActive
                ]}>CSV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  exportFormat === 'pdf' && styles.optionButtonActive,
                ]}
                onPress={() => setExportFormat('pdf')}
              >
                <MaterialCommunityIcons 
                  name="file-pdf-box" 
                  size={20} 
                  color={exportFormat === 'pdf' ? '#FFFFFF' : colors.textSecondary} 
                />
                <Text style={[
                  styles.optionText,
                  exportFormat === 'pdf' && styles.optionTextActive
                ]}>PDF</Text>
              </TouchableOpacity>
            </View>

            {/* Range Selection */}
            <Text style={styles.sectionLabel}>Select Timeframe</Text>
            <View style={styles.rangeRow}>
              {[
                { id: 'month', label: 'Current Month' },
                { id: 'year', label: 'Current Year' },
                { id: 'all', label: 'All Expenses' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.rangeButton,
                    exportRange === item.id && styles.rangeButtonActive,
                  ]}
                  onPress={() => setExportRange(item.id as any)}
                >
                  <Text style={[
                    styles.rangeText,
                    exportRange === item.id && styles.rangeTextActive
                  ]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Confirm Actions */}
            <TouchableOpacity
              style={styles.exportConfirmButton}
              onPress={handleExport}
              disabled={exporting}
            >
              {exporting ? (
                <LoadingSkeleton width="40%" height={20} />
              ) : (
                <>
                  <Ionicons name="download-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.exportConfirmText}>Download Report</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <Animated.View 
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={styles.modalOverlay}
        >
          <Animated.View 
            entering={FadeInDown.duration(300).springify().damping(18)}
            exiting={FadeOut.duration(150)}
            style={styles.confirmModalContent}
          >
            <View style={styles.confirmModalHeader}>
              <View style={[styles.logoutIconWrapper, { backgroundColor: colors.danger + '15' }]}>
                <Ionicons name="log-out" size={32} color={colors.danger} />
              </View>
              <Text style={[styles.confirmModalTitle, { color: colors.text }]}>Logout Session</Text>
              <Text style={[styles.confirmModalSub, { color: colors.textSecondary }]}>
                Are you sure you want to end your current session? You'll need to log in again to access your dashboard.
              </Text>
            </View>
            <View style={styles.confirmModalActions}>
              <TouchableOpacity
                style={[styles.confirmButton, { backgroundColor: colors.danger }]}
                onPress={() => {
                  setLogoutModalVisible(false);
                  logout();
                }}
              >
                <Text style={styles.confirmButtonText}>Logout</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelConfirmButton, { borderColor: colors.border }]}
                onPress={() => setLogoutModalVisible(false)}
              >
                <Text style={[styles.cancelConfirmText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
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
    paddingBottom: 60,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: LAYOUT.maxWidth,
    alignSelf: 'center',
  },
  profileHeroCard: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    padding: 28,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    ...SHADOWS.card,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  editIconBtn: {
    marginLeft: 8,
    padding: 4,
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  memberSub: {
    fontSize: 12,
    color: colors.textSecondary,
    opacity: 0.8,
  },
  editContainer: {
    width: '100%',
    alignItems: 'center',
  },
  editInput: {
    backgroundColor: colors.cardLight,
    color: colors.text,
    width: '80%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.button,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  saveBtn: {
    backgroundColor: colors.success,
  },
  cancelBtn: {
    backgroundColor: colors.secondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  snapshotCard: {
    borderRadius: RADIUS.card,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  snapshotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  snapshotItem: {
    flex: 1,
  },
  snapshotLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  snapshotValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  snapshotSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  snapshotDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginVertical: 16,
  },
  achievementsBox: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.02)',
    marginBottom: 4,
  },
  achievementIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementTitleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  achievementDescText: {
    fontSize: 12,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingRowText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 14,
  },
  badgeLabel: {
    backgroundColor: 'rgba(123, 97, 255, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  versionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: RADIUS.card,
    paddingVertical: 18,
    marginBottom: 40,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerSkeleton: {
    marginTop: 20,
    marginBottom: 28,
  },
  profileCardSkeleton: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.card,
    padding: 28,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statsGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.modal,
    width: '100%',
    maxWidth: 500,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    ...SHADOWS.dark,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  closeButton: {
    padding: 4,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: RADIUS.button,
    width: '48%',
    paddingVertical: 14,
  },
  optionButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
  rangeRow: {
    marginBottom: 28,
  },
  rangeButton: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: RADIUS.button,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 10,
    alignItems: 'center',
  },
  rangeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rangeText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  rangeTextActive: {
    color: '#FFFFFF',
  },
  exportConfirmButton: {
    backgroundColor: colors.primary,
    borderRadius: RADIUS.button,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  exportConfirmText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // Custom Confirmation Modal Styles
  confirmModalContent: {
    backgroundColor: colors.card,
    borderRadius: RADIUS.modal,
    width: '90%',
    maxWidth: 400,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    ...SHADOWS.dark,
  },
  confirmModalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoutIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  confirmModalSub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  confirmModalActions: {
    width: '100%',
    gap: 12,
  },
  confirmButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  cancelConfirmButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelConfirmText: {
    fontWeight: '700',
    fontSize: 15,
  },
});
