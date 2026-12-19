import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import apiClient from '../../services/api/client';

export const AdminHomeScreen: React.FC = () => {
  const { user } = useAuth();
  const { themeColors } = useTheme();

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalStudents: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/stats');
      if (res.data) {
        setStats({
          totalProjects: res.data.totalProjects || 0,
          totalStudents: res.data.totalStudents || 0,
          totalOrders: res.data.totalOrders || 0,
          totalRevenue: res.data.totalRevenue || 0,
        });
      }
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAdminStats();
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header
        title="Admin Control Center"
        subtitle={`Administrator: ${user?.fullName || 'Admin'}`}
        rightAction={<Badge label={user?.role || 'Admin'} variant="rose" />}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Banner */}
        <Card style={styles.bannerCard}>
          <Text style={styles.bannerTitle}>System Overview 📊</Text>
          <Text style={styles.bannerSubtitle}>
            Monitor academic projects, student subscriptions, orders, and revenue metrics in real-time.
          </Text>
        </Card>

        {/* Key Metrics Grid */}
        <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
          Platform Metrics
        </Text>

        <View style={styles.gridRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#60a5fa' }]}>
              {loading ? '...' : stats.totalProjects}
            </Text>
            <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
              Total Projects
            </Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#34d399' }]}>
              {loading ? '...' : stats.totalStudents}
            </Text>
            <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
              Students Registered
            </Text>
          </Card>
        </View>

        <View style={styles.gridRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#fbbf24' }]}>
              {loading ? '...' : stats.totalOrders}
            </Text>
            <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
              Total Orders
            </Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#c084fc' }]}>
              {loading ? '...' : `₹${stats.totalRevenue}`}
            </Text>
            <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
              Platform Revenue
            </Text>
          </Card>
        </View>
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
  bannerCard: {
    backgroundColor: '#0f172a',
    borderColor: '#f43f5e',
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  bannerTitle: {
    color: '#ffffff',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  bannerSubtitle: {
    color: '#94a3b8',
    fontSize: typography.sizes.xs,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
});
