import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

export const StudentProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { isOnline } = useNetwork();
  const { themeColors, mode, toggleTheme } = useTheme();

  const phone = user?.phone || user?.phoneNumber || 'Not provided';
  const college = user?.college || 'Not provided';
  const isVerified = user?.emailVerified || user?.isEmailVerified;

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="Student Profile" subtitle="Account details & settings" />

      <ScrollView contentContainerStyle={styles.container}>
        {/* Offline Badge if offline */}
        {!isOnline && (
          <Card style={{ marginBottom: spacing.md, backgroundColor: themeColors.card, borderColor: themeColors.border, flexDirection: 'row', alignItems: 'center', gap: 8, padding: spacing.sm }}>
            <Text style={{ fontSize: 14 }}>💾</Text>
            <Text style={{ fontSize: typography.sizes.xs, color: themeColors.textMuted, flex: 1 }}>
              Showing cached profile information • Offline Mode
            </Text>
          </Card>
        )}

        {/* User Card */}
        <Card style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.fullName?.charAt(0).toUpperCase() || 'S'}
            </Text>
          </View>
          <Text style={[styles.name, { color: themeColors.textPrimary }]}>{user?.fullName}</Text>
          <Text style={[styles.email, { color: themeColors.textSecondary }]}>{user?.email}</Text>
          
          <View style={styles.badgeRow}>
            <Badge label={user?.role || 'Student'} variant="blue" />
            <View style={{ width: 8 }} />
            <Badge
              label={isVerified ? 'Verified' : 'Unverified'}
              variant={isVerified ? 'emerald' : 'amber'}
            />
          </View>
        </Card>

        {/* Notifications & Communications Card */}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
            Communications & Alerts
          </Text>

          <TouchableOpacity
            style={[styles.menuRow, { borderBottomColor: themeColors.border }]}
            onPress={() => navigation.navigate('Notifications')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <Text style={styles.menuIcon}>🔔</Text>
              <Text style={[styles.menuLabel, { color: themeColors.textPrimary }]}>
                Notifications Inbox
              </Text>
            </View>
            <View style={styles.menuRight}>
              {unreadCount > 0 ? (
                <Badge label={`${unreadCount} new`} variant="emerald" />
              ) : (
                <Text style={[styles.menuRightHint, { color: themeColors.textMuted }]}>
                  All caught up
                </Text>
              )}
              <Text style={[styles.chevron, { color: themeColors.textMuted }]}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuRow, { borderBottomWidth: 0 }]}
            onPress={() => navigation.navigate('Preferences')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <Text style={styles.menuIcon}>⚙️</Text>
              <Text style={[styles.menuLabel, { color: themeColors.textPrimary }]}>
                Notification Preferences
              </Text>
            </View>
            <View style={styles.menuRight}>
              <Text style={[styles.menuRightHint, { color: themeColors.textMuted }]}>
                Push & Email
              </Text>
              <Text style={[styles.chevron, { color: themeColors.textMuted }]}>›</Text>
            </View>
          </TouchableOpacity>
        </Card>

        {/* Account Details Card */}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
            Student Information
          </Text>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: themeColors.textSecondary }]}>Full Name</Text>
            <Text style={[styles.detailValue, { color: themeColors.textPrimary }]}>
              {user?.fullName}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: themeColors.textSecondary }]}>Email</Text>
            <Text style={[styles.detailValue, { color: themeColors.textPrimary }]}>
              {user?.email}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: themeColors.textSecondary }]}>Mobile Phone</Text>
            <Text style={[styles.detailValue, { color: themeColors.textPrimary }]}>{phone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: themeColors.textSecondary }]}>College / Institution</Text>
            <Text style={[styles.detailValue, { color: themeColors.textPrimary }]}>{college}</Text>
          </View>
        </Card>

        {/* Preferences Card */}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
            App Preferences
          </Text>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>Theme Mode</Text>
            <Button
              title={mode === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}
              onPress={toggleTheme}
              variant="secondary"
              size="sm"
            />
          </View>
        </Card>

        {/* Sign Out Button */}
        <Button
          title="Sign Out"
          onPress={logout}
          variant="danger"
          style={styles.logoutBtn}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: spacing.md,
  },
  userCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  name: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  email: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  detailRow: {
    marginVertical: spacing.xs,
  },
  detailLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuIcon: {
    fontSize: 18,
  },
  menuLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  menuRightHint: {
    fontSize: typography.sizes.xs,
  },
  chevron: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  rowLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  logoutBtn: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});
