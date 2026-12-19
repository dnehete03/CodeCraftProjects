import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import apiClient from '../../services/api/client';
import CacheService, { CACHE_TTL } from '../../services/storage/cache.service';

export const StudentPurchasesScreen: React.FC = () => {
  const { themeColors } = useTheme();
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const studentId = user?.id || (user as any)?._id;

  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPurchases = useCallback(async () => {
    if (!studentId) return;

    // Load from cache first
    const cached = await CacheService.get<any[]>('student_purchases', {
      studentId: studentId.toString(),
      ignoreTtl: !isOnline,
    });

    if (cached.data) {
      setPurchases(cached.data);
    }

    if (!isOnline) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setLoading(true);
      const res = await apiClient.get('/student/purchases');
      const items = res.data?.purchases || [];
      setPurchases(items);
      await CacheService.set('student_purchases', items, CACHE_TTL.PURCHASES, studentId.toString());
    } catch {
      // Fallback to cache
      if (cached.data) {
        setPurchases(cached.data);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId, isOnline]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  const handleDownloadPress = (item: any) => {
    if (!isOnline) {
      Alert.alert(
        'Internet Connection Required',
        'An active internet connection is required to verify your license and generate a secure download link.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Download Source Code',
      `Preparing secure package for "${item.project?.title || 'Academic Project'}". Download will begin shortly.`,
      [{ text: 'OK' }]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPurchases();
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="My Purchases" subtitle="Access your purchased source code packages" />

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color="#3b82f6" style={styles.loader} />
      ) : (
        <FlatList
          data={purchases}
          keyExtractor={(item) => item._id || item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={
            !isOnline ? (
              <View style={[styles.offlineBannerRow, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
                <Text style={{ fontSize: 12 }}>💾</Text>
                <Text style={[styles.offlineBannerText, { color: themeColors.textMuted }]}>
                  Showing recently synced purchases • Offline Mode
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <Card>
              <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
                {!isOnline ? 'No Saved Purchases Found' : 'No Purchases Yet 📦'}
              </Text>
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                {!isOnline
                  ? "You're offline and no previously synced purchases were found."
                  : 'You have not purchased any project packages yet. Explore the marketplace to get started.'}
              </Text>
            </Card>
          }
          renderItem={({ item }) => (
            <Card style={styles.purchaseCard}>
              <View style={styles.cardHeader}>
                <Badge label="Purchased" variant="emerald" />
                <Text style={styles.dateText}>
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Verified'}
                </Text>
              </View>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>
                {item.project?.title || 'Academic Project Package'}
              </Text>
              <Text style={[styles.desc, { color: themeColors.textSecondary }]}>
                Includes complete source code, database scripts, documentation, and setup guide.
              </Text>
              <View style={styles.actionRow}>
                <Button
                  title={isOnline ? 'Download Source Code 📥' : 'Download (Requires Internet) 🔒'}
                  onPress={() => handleDownloadPress(item)}
                  variant={isOnline ? 'primary' : 'secondary'}
                  size="sm"
                />
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContainer: {
    padding: spacing.md,
  },
  loader: {
    marginTop: spacing.xl,
  },
  purchaseCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: typography.sizes.xs,
    color: '#94a3b8',
  },
  title: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  desc: {
    fontSize: typography.sizes.xs,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  actionRow: {
    marginTop: spacing.xs,
  },
  offlineBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: spacing.md,
    gap: 6,
  },
  offlineBannerText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  emptyTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.xs,
    lineHeight: 18,
  },
});
