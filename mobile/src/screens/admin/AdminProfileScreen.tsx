import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export const AdminProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const { themeColors, mode, toggleTheme } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="Admin Profile" subtitle="Manage system account" />

      <ScrollView contentContainerStyle={styles.container}>
        {/* Admin Badge Info Card */}
        <Card style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.fullName?.charAt(0).toUpperCase() || 'A'}
            </Text>
          </View>
          <Text style={[styles.name, { color: themeColors.textPrimary }]}>{user?.fullName}</Text>
          <Text style={[styles.email, { color: themeColors.textSecondary }]}>{user?.email}</Text>
          <View style={styles.badgeRow}>
            <Badge label={user?.role || 'Admin'} variant="rose" />
          </View>
        </Card>

        {/* System & Settings Card */}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
            Preferences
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
          title="Logout Administrator"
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
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f43f5e',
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
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  logoutBtn: {
    marginTop: spacing.md,
  },
});
