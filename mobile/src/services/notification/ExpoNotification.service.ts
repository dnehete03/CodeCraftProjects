import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerDeviceToken, unregisterDeviceToken } from '../api/notificationApi';
import Config from '../../config/env';

// Configure how notifications appear when app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export type NavigationDispatcher = (routeName: string, params?: any) => void;

class ExpoNotificationService {
  private static instance: ExpoNotificationService;
  private expoPushToken: string | null = null;
  private notificationListener: Notifications.Subscription | null = null;
  private responseListener: Notifications.Subscription | null = null;
  private tokenListener: Notifications.Subscription | null = null;
  private navigationDispatcher: NavigationDispatcher | null = null;

  // Allowed mobile destinations whitelist
  private static ALLOWED_ROUTES: string[] = [
    'StudentHome',
    'StudentProjects',
    'ProjectDetails',
    'StudentPurchases',
    'StudentProfile',
    'Notifications',
    'Preferences',
    'Support',
    'Orders',
    'Downloads',
    'MyPurchases',
  ];

  private constructor() {}

  public static getInstance(): ExpoNotificationService {
    if (!ExpoNotificationService.instance) {
      ExpoNotificationService.instance = new ExpoNotificationService();
    }
    return ExpoNotificationService.instance;
  }

  /**
   * Set top-level navigation dispatcher from navigation container ref
   */
  public setNavigationDispatcher(dispatcher: NavigationDispatcher) {
    this.navigationDispatcher = dispatcher;
    // Check if there was a pending notification tap payload
    this.processPendingNotificationTap();
  }

  /**
   * Configure Android Notification Channels
   */
  public async setupAndroidChannels(): Promise<void> {
    if (Platform.OS !== 'android') return;

    try {
      await Promise.all([
        Notifications.setNotificationChannelAsync('codecraft-payments', {
          name: 'Payment Alerts',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#10B981',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        }),
        Notifications.setNotificationChannelAsync('codecraft-orders', {
          name: 'Order Confirmations',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#3B82F6',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        }),
        Notifications.setNotificationChannelAsync('codecraft-purchases', {
          name: 'Purchases & Downloads',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
          showBadge: true,
        }),
        Notifications.setNotificationChannelAsync('codecraft-support', {
          name: 'Support & Tickets',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          showBadge: true,
        }),
        Notifications.setNotificationChannelAsync('codecraft-updates', {
          name: 'Announcements & Updates',
          importance: Notifications.AndroidImportance.LOW,
          showBadge: false,
        }),
      ]);
    } catch (e: any) {
      console.warn('[ExpoNotificationService] Failed to create Android channels:', e.message);
    }
  }

  /**
   * Initialize notification system: permissions, channels, token registration, listeners
   */
  public async init(): Promise<string | null> {
    try {
      // 1. Setup Android channels
      await this.setupAndroidChannels();

      // 2. Check and request notification permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('[ExpoNotificationService] Notification permission not granted');
        return null;
      }

      // 3. Obtain Expo Push Token
      const tokenData = await Notifications.getExpoPushTokenAsync().catch((err: any) => {
        console.warn('[ExpoNotificationService] getExpoPushTokenAsync error:', err.message);
        return null;
      });

      const pushToken = tokenData?.data;
      if (!pushToken) {
        return null;
      }

      this.expoPushToken = pushToken;
      await AsyncStorage.setItem(Config.EXPO_PUSH_TOKEN_KEY, pushToken);

      // 4. Register token with backend
      await registerDeviceToken(pushToken, Platform.OS, {
        brand: Platform.OS,
        osVersion: `${Platform.Version}`,
        appVersion: '1.0.0',
      });

      // 5. Setup foreground, background, token-refresh listeners
      this.configureListeners();

      // 6. Check if app was launched by tapping a notification while terminated
      const initialNotification = await Notifications.getLastNotificationResponseAsync();
      if (initialNotification) {
        this.handleNotificationTap(initialNotification);
      }

      return this.expoPushToken;
    } catch (error: any) {
      console.warn('[ExpoNotificationService] Init error:', error.message);
      return null;
    }
  }

  /**
   * Configure notification event listeners (registered only once)
   */
  private configureListeners() {
    // Clean up any existing listeners first
    this.removeListeners();

    // 1. Foreground Notification Received Listener
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification: Notifications.Notification) => {
        console.log(
          '[ExpoNotificationService] Foreground notification received:',
          notification.request.content.title
        );
      }
    );

    // 2. Notification Response / Tap Listener (Background & Active)
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response: Notifications.NotificationResponse) => {
        this.handleNotificationTap(response);
      }
    );

    // 3. Token Refresh Listener
    this.tokenListener = Notifications.addPushTokenListener((tokenData: { data: string }) => {
      if (tokenData?.data && tokenData.data !== this.expoPushToken) {
        console.log('[ExpoNotificationService] Push token refreshed:', tokenData.data);
        this.refreshToken(tokenData.data);
      }
    });
  }

  /**
   * Handle user tapping on a notification
   */
  public async handleNotificationTap(response: Notifications.NotificationResponse) {
    try {
      const data = response.notification.request.content.data as any;
      if (!data) return;

      console.log('[ExpoNotificationService] User tapped notification with data:', data);

      const targetRoute = data.targetRoute || this.resolveTargetRoute(data.category, data.type);
      const referenceId = data.referenceId;

      if (!targetRoute) return;

      if (this.navigationDispatcher) {
        this.safelyNavigate(targetRoute, referenceId);
      } else {
        // Store for deferred execution once navigation is ready
        await AsyncStorage.setItem(
          Config.NOTIFICATION_TAP_PAYLOAD_KEY,
          JSON.stringify({ targetRoute, referenceId })
        );
      }
    } catch (err: any) {
      console.warn('[ExpoNotificationService] handleNotificationTap error:', err.message);
    }
  }

  /**
   * Process deferred notification tap after navigation is mounted
   */
  public async processPendingNotificationTap() {
    try {
      const savedPayload = await AsyncStorage.getItem(Config.NOTIFICATION_TAP_PAYLOAD_KEY);
      if (savedPayload) {
        await AsyncStorage.removeItem(Config.NOTIFICATION_TAP_PAYLOAD_KEY);
        const { targetRoute, referenceId } = JSON.parse(savedPayload);
        if (targetRoute && this.navigationDispatcher) {
          this.safelyNavigate(targetRoute, referenceId);
        }
      }
    } catch {
      // Ignore parse errors
    }
  }

  /**
   * Determine safe target route from notification metadata
   */
  private resolveTargetRoute(category?: string, type?: string): string {
    switch (category) {
      case 'PAYMENT_SUCCESS':
      case 'PURCHASE_AVAILABLE':
        return 'StudentPurchases';
      case 'ORDER_CONFIRMED':
      case 'REFUND':
        return 'Orders';
      case 'SUPPORT':
        return 'Support';
      default:
        return 'Notifications';
    }
  }

  /**
   * Safely navigate to whitelisted destination
   */
  private safelyNavigate(targetRoute: string, referenceId?: string) {
    if (!this.navigationDispatcher) return;

    if (!ExpoNotificationService.ALLOWED_ROUTES.includes(targetRoute)) {
      console.warn(`[ExpoNotificationService] Route '${targetRoute}' not in allowed whitelist. Defaulting to Notifications.`);
      this.navigationDispatcher('Notifications');
      return;
    }

    if (targetRoute === 'ProjectDetails' && referenceId) {
      this.navigationDispatcher('ProjectDetails', { slug: referenceId });
    } else {
      this.navigationDispatcher(targetRoute);
    }
  }

  /**
   * Token refresh handler
   */
  public async refreshToken(newToken: string): Promise<void> {
    const oldToken = this.expoPushToken;
    this.expoPushToken = newToken;
    await AsyncStorage.setItem(Config.EXPO_PUSH_TOKEN_KEY, newToken);

    if (oldToken && oldToken !== newToken) {
      await unregisterDeviceToken(oldToken);
    }
    await registerDeviceToken(newToken, Platform.OS, {
      brand: Platform.OS,
      osVersion: `${Platform.Version}`,
      appVersion: '1.0.0',
    });
  }

  /**
   * Unregister token and clean listeners on student logout
   */
  public async unregister(): Promise<void> {
    try {
      const storedToken = this.expoPushToken || (await AsyncStorage.getItem(Config.EXPO_PUSH_TOKEN_KEY));
      if (storedToken) {
        await unregisterDeviceToken(storedToken);
        await AsyncStorage.removeItem(Config.EXPO_PUSH_TOKEN_KEY);
      }
    } catch (e: any) {
      console.warn('[ExpoNotificationService] Unregister error:', e.message);
    } finally {
      this.expoPushToken = null;
      this.removeListeners();
    }
  }

  /**
   * Remove active notification subscriptions
   */
  private removeListeners() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
      this.notificationListener = null;
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
      this.responseListener = null;
    }
    if (this.tokenListener) {
      Notifications.removeNotificationSubscription(this.tokenListener);
      this.tokenListener = null;
    }
  }
}

export default ExpoNotificationService.getInstance();
