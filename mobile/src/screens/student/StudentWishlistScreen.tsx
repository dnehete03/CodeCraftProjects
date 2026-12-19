import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StudentTabParamList } from '../../types/navigation.types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';
import apiClient from '../../services/api/client';
import CacheService, { CACHE_TTL } from '../../services/storage/cache.service';
import SyncService from '../../services/sync/sync.service';

type Props = BottomTabScreenProps<StudentTabParamList, 'StudentWishlist'>;

export const StudentWishlistScreen: React.FC<Props> = ({ navigation }) => {
  const { themeColors } = useTheme();
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const studentId = user?.id || (user as any)?._id;

  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!studentId) return;

    // Read from cache first
    const cached = await CacheService.get<any[]>('student_wishlist', {
      studentId: studentId.toString(),
      ignoreTtl: !isOnline,
    });

    if (cached.data) {
      setWishlist(cached.data);
    }

    if (!isOnline) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setLoading(true);
      const res = await apiClient.get('/student/wishlist');
      const items = res.data?.wishlist || res.data?.data || [];
      setWishlist(items);
      await CacheService.set('student_wishlist', items, CACHE_TTL.WISHLIST, studentId.toString());
    } catch {
      if (cached.data) {
        setWishlist(cached.data);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId, isOnline]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemoveFromWishlist = async (projectId: string) => {
    const updated = wishlist.filter((item) => (item.project?._id || item._id) !== projectId);
    setWishlist(updated);

    if (studentId) {
      await CacheService.set('student_wishlist', updated, CACHE_TTL.WISHLIST, studentId.toString());
    }

    if (!isOnline) {
      await SyncService.enqueue('WISHLIST_REMOVE', { projectId });
      Alert.alert('Wishlist', 'Item removed offline. It will synchronize with the server once connected.');
      return;
    }

    try {
      await apiClient.delete(`/student/wishlist/${projectId}`);
    } catch (e: any) {
      Alert.alert('Error', e.userMessage || 'Failed to remove from wishlist');
      fetchWishlist();
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchWishlist();
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="My Wishlist" subtitle="Saved projects and software templates" />

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={colors.primary[500]} style={styles.loader} />
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item.project?._id || item._id || String(Math.random())}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={
            !isOnline ? (
              <View style={[styles.offlineBannerRow, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
                <Text style={{ fontSize: 12 }}>💾</Text>
                <Text style={[styles.offlineBannerText, { color: themeColors.textMuted }]}>
                  Showing saved wishlist • Offline Mode
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyIconText}>❤️</Text>
              <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
                {!isOnline ? 'No Saved Wishlist Offline' : 'Your Wishlist is Empty'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: themeColors.textSecondary }]}>
                {!isOnline
                  ? "You're offline and no saved wishlist items were found in cache."
                  : 'Save projects you are interested in by tapping the wishlist icon on project cards.'}
              </Text>
              <Button
                title="Browse Marketplace"
                onPress={() => navigation.navigate('StudentProjects')}
                style={styles.browseBtn}
              />
            </Card>
          }
          renderItem={({ item }) => {
            const project = item.project || item;
            return (
              <Card style={styles.card}>
                <View style={styles.cardTopRow}>
                  <Badge
                    label={typeof project.category === 'object' ? project.category?.name || 'Software' : 'Software'}
                    variant="blue"
                  />
                  <TouchableOpacity
                    onPress={() => handleRemoveFromWishlist(project._id || project.id)}
                    style={styles.removeBtn}
                  >
                    <Text style={{ color: colors.accent.rose, fontSize: 12, fontWeight: 'bold' }}>✕ Remove</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('ProjectDetails', {
                      slug: project.slug,
                      title: project.title,
                    })
                  }
                >
                  <Text style={[styles.title, { color: themeColors.textPrimary }]}>
                    {project.title || 'Saved Project'}
                  </Text>
                  <Text style={[styles.desc, { color: themeColors.textSecondary }]} numberOfLines={2}>
                    {project.shortDescription || project.description || 'Verified academic project code.'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.cardFooter}>
                  <Text style={[styles.price, { color: colors.primary[500] }]}>
                    {project.price ? `₹${project.price}` : 'FREE'}
                  </Text>
                  <Button
                    title="View Details →"
                    onPress={() =>
                      navigation.navigate('ProjectDetails', {
                        slug: project.slug,
                        title: project.title,
                      })
                    }
                    size="sm"
                    variant="secondary"
                  />
                </View>
              </Card>
            );
          }}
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
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  emptyIconText: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  browseBtn: {
    width: 180,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  removeBtn: {
    padding: 4,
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  price: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
});
