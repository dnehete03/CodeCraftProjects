import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  NotificationPreferences,
} from '../../services/api/notificationApi';
import ExpoNotificationService from '../../services/notification/ExpoNotification.service';

export const PreferencesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { themeColors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [permissionGranted, setPermissionGranted] = useState<boolean>(true);

  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailNotifications: true,
    projectAlerts: true,
    orderUpdates: true,
    offers: true,
    newsletter: true,
  });

  const checkPermission = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionGranted(status === 'granted');
    } catch {
      setPermissionGranted(true);
    }
  };

  const fetchPrefs = async () => {
    try {
      setLoading(true);
      setError(null);
      await checkPermission();
      const data = await getNotificationPreferences();
      setPreferences(data);
    } catch (err: any) {
      setError(err.userMessage || 'Failed to load preferences from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrefs();
  }, []);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSaveSuccess(false);
      const updated = await updateNotificationPreferences(preferences);
      setPreferences(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.userMessage || 'Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSettings = async () => {
    if (Platform.OS === 'android') {
      try {
        await Linking.openSettings();
      } catch {
        // Fallback
      }
    } else {
      Linking.openURL('app-settings:');
    }
  };

  const handleRequestPermission = async () => {
    await ExpoNotificationService.init();
    await checkPermission();
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header
        title="Notification Preferences"
        subtitle="Manage push & email notifications"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* System Permission Warning if disabled */}
        {!permissionGranted && (
          <Card style={{ ...styles.permissionCard, backgroundColor: colors.accent.amber + '15', borderColor: colors.accent.amber }}>
            <View style={styles.permissionHeader}>
              <Text style={{ fontSize: 24 }}>🔕</Text>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text style={[styles.permissionTitle, { color: themeColors.textPrimary }]}>
                  Push Notifications Disabled
                </Text>
                <Text style={[styles.permissionDesc, { color: themeColors.textSecondary }]}>
                  Android system notifications are turned off for CodeCraft Projects. Enable them to receive instant updates.
                </Text>
              </View>
            </View>
            <View style={styles.permissionBtnRow}>
              <Button
                title="Enable in Settings"
                onPress={handleOpenSettings}
                variant="primary"
                size="sm"
                style={{ flex: 1 }}
              />
              <View style={{ width: spacing.sm }} />
              <Button
                title="Re-check"
                onPress={handleRequestPermission}
                variant="secondary"
                size="sm"
              />
            </View>
          </Card>
        )}

        {/* Feedback Alerts */}
        {saveSuccess && (
          <View style={[styles.feedbackBanner, { backgroundColor: colors.accent.emerald + '20' }]}>
            <Text style={[styles.feedbackText, { color: colors.accent.emerald }]}>
              ✓ Preferences updated and synced with server
            </Text>
          </View>
        )}

        {error && (
          <View style={[styles.feedbackBanner, { backgroundColor: colors.accent.rose + '20' }]}>
            <Text style={[styles.feedbackText, { color: colors.accent.rose }]}>
              ✕ {error}
            </Text>
          </View>
        )}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
              Loading notification settings...
            </Text>
          </View>
        ) : (
          <>
            {/* 1. Transactional Alerts Section */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                  Transactional Alerts
                </Text>
                <Badge label="Mandatory" variant="emerald" />
              </View>
              <Text style={[styles.sectionDesc, { color: themeColors.textSecondary }]}>
                Important account and security events are always delivered to ensure service reliability.
              </Text>

              {/* Payment Confirmations */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Payment & Invoice Receipts
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    Instant alerts for payments captured, invoices, and refunds.
                  </Text>
                </View>
                <Switch
                  value={true}
                  disabled={true}
                  trackColor={{ false: themeColors.border, true: colors.accent.emerald }}
                  thumbColor="#ffffff"
                />
              </View>

              <View style={[styles.divider, { backgroundColor: themeColors.border }]} />

              {/* Order Status */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Order Confirmations
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    Order fulfillment and download activation notifications.
                  </Text>
                </View>
                <Switch
                  value={preferences.orderUpdates}
                  onValueChange={() => handleToggle('orderUpdates')}
                  trackColor={{ false: themeColors.border, true: colors.primary[500] }}
                  thumbColor="#ffffff"
                />
              </View>
            </Card>

            {/* 2. Content & Project Notifications */}
            <Card style={styles.sectionCard}>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                Product & Project Alerts
              </Text>
              <Text style={[styles.sectionDesc, { color: themeColors.textSecondary }]}>
                Receive alerts regarding your purchased project updates and source code changes.
              </Text>

              {/* Project Alerts */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Project Updates & Releases
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    New version releases and patch updates for your library.
                  </Text>
                </View>
                <Switch
                  value={preferences.projectAlerts}
                  onValueChange={() => handleToggle('projectAlerts')}
                  trackColor={{ false: themeColors.border, true: colors.primary[500] }}
                  thumbColor="#ffffff"
                />
              </View>

              <View style={[styles.divider, { backgroundColor: themeColors.border }]} />

              {/* Email Notifications */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Email Summaries
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    Receive important summaries directly in your registered inbox.
                  </Text>
                </View>
                <Switch
                  value={preferences.emailNotifications}
                  onValueChange={() => handleToggle('emailNotifications')}
                  trackColor={{ false: themeColors.border, true: colors.primary[500] }}
                  thumbColor="#ffffff"
                />
              </View>
            </Card>

            {/* 3. Marketing & Announcements */}
            <Card style={styles.sectionCard}>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                Offers & Announcements
              </Text>
              <Text style={[styles.sectionDesc, { color: themeColors.textSecondary }]}>
                Stay informed about promotional coupons, seasonal discounts, and platform news.
              </Text>

              {/* Offers */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Discounts & Special Offers
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    Coupons and exclusive academic discounts.
                  </Text>
                </View>
                <Switch
                  value={preferences.offers}
                  onValueChange={() => handleToggle('offers')}
                  trackColor={{ false: themeColors.border, true: colors.primary[500] }}
                  thumbColor="#ffffff"
                />
              </View>

              <View style={[styles.divider, { backgroundColor: themeColors.border }]} />

              {/* Newsletter */}
              <View style={styles.row}>
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary }]}>
                    Platform News & Insights
                  </Text>
                  <Text style={[styles.rowSublabel, { color: themeColors.textMuted }]}>
                    Engineering articles and product spotlights.
                  </Text>
                </View>
                <Switch
                  value={preferences.newsletter}
                  onValueChange={() => handleToggle('newsletter')}
                  trackColor={{ false: themeColors.border, true: colors.primary[500] }}
                  thumbColor="#ffffff"
                />
              </View>
            </Card>

            {/* Save Button */}
            <Button
              title={saving ? 'Saving...' : 'Save Preferences'}
              onPress={handleSave}
              variant="primary"
              disabled={saving}
              style={styles.saveBtn}
            />
          </>
        )}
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
    paddingBottom: spacing.xxl,
  },
  permissionCard: {
    borderWidth: 1,
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  permissionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  permissionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: 'bold',
  },
  permissionDesc: {
    fontSize: typography.sizes.xs,
    lineHeight: 16,
    marginTop: 2,
  },
  permissionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedbackBanner: {
    padding: spacing.sm,
    borderRadius: spacing.borderRadius.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  feedbackText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.xs,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  sectionDesc: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  rowTextCol: {
    flex: 1,
    paddingRight: spacing.md,
  },
  rowLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
  rowSublabel: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: spacing.xs,
  },
  saveBtn: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
});
