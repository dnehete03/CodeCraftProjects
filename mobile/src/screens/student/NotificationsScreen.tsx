import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';
import { StudentNotificationItem } from '../../services/api/notificationApi';

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    notifications,
    unreadCount,
    isLoading,
    isRefreshing,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  } = useNotifications();

  const { themeColors } = useTheme();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') {
      return !item.read && !item.isRead;
    }
    return true;
  });

  const getCategoryIcon = (category?: string, type?: string) => {
    switch (category) {
      case 'PAYMENT_SUCCESS':
        return '💳';
      case 'PAYMENT_FAILED':
        return '❌';
      case 'ORDER_CONFIRMED':
        return '🛍️';
      case 'PURCHASE_AVAILABLE':
        return '📦';
      case 'REFUND':
        return '🔄';
      case 'SUPPORT':
        return '🎧';
      case 'ACCOUNT':
        return '🔒';
      default:
        if (type === 'Success') return '✅';
        if (type === 'Warning') return '⚠️';
        if (type === 'Error') return '⛔';
        return '🔔';
    }
  };

  const getCategoryBadgeVariant = (category?: string, type?: string) => {
    switch (category) {
      case 'PAYMENT_SUCCESS':
      case 'PURCHASE_AVAILABLE':
        return 'emerald';
      case 'PAYMENT_FAILED':
        return 'red';
      case 'ORDER_CONFIRMED':
        return 'blue';
      case 'REFUND':
        return 'amber';
      case 'SUPPORT':
        return 'purple';
      default:
        return 'gray';
    }
  };

  const formatNotificationTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    } catch {
      return '';
    }
  };

  const handleNotificationPress = async (item: StudentNotificationItem) => {
    const id = item._id || item.id;
    if (id && (!item.read && !item.isRead)) {
      await markAsRead(id);
    }

    // Safe navigation if target route exists
    if (item.targetRoute) {
      if (item.targetRoute === 'ProjectDetails' && item.referenceId) {
        navigation.navigate('ProjectDetails', { slug: item.referenceId });
      } else {
        try {
          navigation.navigate(item.targetRoute);
        } catch {
          // Fallback if route not mapped
        }
      }
    }
  };

  const confirmClearAll = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to remove all notifications from your inbox?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => clearAllNotifications(),
        },
      ]
    );
  };

  const renderNotificationItem = ({ item }: { item: StudentNotificationItem }) => {
    const isUnread = !item.read && !item.isRead;
    const icon = getCategoryIcon(item.category, item.type);
    const badgeVariant = getCategoryBadgeVariant(item.category, item.type);
    const id = item._id || item.id || '';

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleNotificationPress(item)}
        style={[
          styles.itemContainer,
          {
            backgroundColor: isUnread ? themeColors.surface : themeColors.background,
            borderColor: isUnread ? colors.primary[500] : themeColors.border,
          },
        ]}
      >
        <View style={styles.itemHeader}>
          <View style={styles.iconAndTitle}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: isUnread
                    ? colors.primary[500] + '20'
                    : themeColors.inputBg,
                },
              ]}
            >
              <Text style={styles.iconText}>{icon}</Text>
            </View>
            <View style={styles.titleWrapper}>
              <View style={styles.titleRow}>
                <Text
                  style={[
                    styles.itemTitle,
                    {
                      color: themeColors.textPrimary,
                      fontWeight: isUnread ? '700' : '600',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                {isUnread && <View style={styles.unreadDot} />}
              </View>
              <Text style={[styles.itemTime, { color: themeColors.textMuted }]}>
                {formatNotificationTime(item.createdAt)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => id && deleteNotification(id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.deleteBtn}
          >
            <Text style={[styles.deleteIcon, { color: themeColors.textMuted }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.itemMessage,
            { color: isUnread ? themeColors.textPrimary : themeColors.textSecondary },
          ]}
        >
          {item.message}
        </Text>

        {item.category && item.category !== 'SYSTEM' && (
          <View style={styles.badgeFooter}>
            <Badge
              label={item.category.replace('_', ' ')}
              variant={badgeVariant as any}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        onBackPress={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            onPress={() => navigation.navigate('Preferences')}
            style={styles.settingsIconBtn}
          >
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </TouchableOpacity>
        }
      />

      {/* Filter Tabs & Quick Actions Bar */}
      <View
        style={[
          styles.actionToolbar,
          {
            backgroundColor: themeColors.surface,
            borderBottomColor: themeColors.border,
          },
        ]}
      >
        <View style={styles.filterTabs}>
          <TouchableOpacity
            onPress={() => setFilter('all')}
            style={[
              styles.filterTab,
              filter === 'all' && [
                styles.activeFilterTab,
                { borderBottomColor: colors.primary[500] },
              ],
            ]}
          >
            <Text
              style={[
                styles.filterTabText,
                {
                  color:
                    filter === 'all'
                      ? colors.primary[500]
                      : themeColors.textSecondary,
                  fontWeight: filter === 'all' ? '700' : '500',
                },
              ]}
            >
              All ({notifications.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFilter('unread')}
            style={[
              styles.filterTab,
              filter === 'unread' && [
                styles.activeFilterTab,
                { borderBottomColor: colors.primary[500] },
              ],
            ]}
          >
            <Text
              style={[
                styles.filterTabText,
                {
                  color:
                    filter === 'unread'
                      ? colors.primary[500]
                      : themeColors.textSecondary,
                  fontWeight: filter === 'unread' ? '700' : '500',
                },
              ]}
            >
              Unread ({unreadCount})
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={() => markAllAsRead()}
              style={styles.actionLink}
            >
              <Text style={[styles.actionLinkText, { color: colors.primary[500] }]}>
                Mark Read
              </Text>
            </TouchableOpacity>
          )}

          {notifications.length > 0 && (
            <TouchableOpacity onPress={confirmClearAll} style={styles.actionLink}>
              <Text style={[styles.actionLinkText, { color: colors.accent.rose }]}>
                Clear
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Error Banner if any */}
      {error && (
        <View style={[styles.errorBanner, { backgroundColor: colors.accent.rose + '20' }]}>
          <Text style={[styles.errorText, { color: colors.accent.rose }]}>{error}</Text>
          <TouchableOpacity onPress={refreshNotifications}>
            <Text style={[styles.retryText, { color: colors.accent.rose }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Loading state */}
      {isLoading && !isRefreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading notifications...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item._id || item.id || Math.random().toString()}
          renderItem={renderNotificationItem}
          contentContainerStyle={[
            styles.listContent,
            filteredNotifications.length === 0 && styles.emptyListContent,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refreshNotifications}
              tintColor={colors.primary[500]}
            />
          }
          ListEmptyComponent={
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
                {filter === 'unread' ? 'No Unread Notifications' : 'Inbox is Empty'}
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: themeColors.textSecondary }]}
              >
                {filter === 'unread'
                  ? "You've read all your notifications."
                  : 'Important order confirmations, payments, and account alerts will appear here.'}
              </Text>
              {filter === 'unread' && notifications.length > 0 && (
                <Button
                  title="View All Notifications"
                  variant="secondary"
                  size="sm"
                  onPress={() => setFilter('all')}
                  style={{ marginTop: spacing.md }}
                />
              )}
            </Card>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  settingsIconBtn: {
    padding: 6,
  },
  actionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  filterTab: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeFilterTab: {},
  filterTabText: {
    fontSize: typography.sizes.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionLink: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  actionLinkText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    margin: spacing.sm,
    borderRadius: spacing.borderRadius.sm,
  },
  errorText: {
    fontSize: typography.sizes.xs,
    flex: 1,
  },
  retryText: {
    fontSize: typography.sizes.xs,
    fontWeight: 'bold',
    marginLeft: spacing.sm,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  itemContainer: {
    padding: spacing.md,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  iconAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 18,
  },
  titleWrapper: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemTitle: {
    fontSize: typography.sizes.sm,
    flexShrink: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary[500],
  },
  itemTime: {
    fontSize: 11,
    marginTop: 2,
  },
  deleteBtn: {
    paddingLeft: spacing.sm,
  },
  deleteIcon: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemMessage: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  badgeFooter: {
    marginTop: spacing.xs,
    flexDirection: 'row',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.xs,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    marginHorizontal: spacing.md,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
});
