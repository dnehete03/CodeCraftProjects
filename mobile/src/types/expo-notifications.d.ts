declare module 'expo-notifications' {
  export interface Notification {
    request: {
      content: {
        title: string | null;
        subtitle: string | null;
        body: string | null;
        data: Record<string, any>;
        sound: boolean | string | null;
        badge: number | null;
      };
      identifier: string;
      trigger: any;
    };
    date: number;
  }

  export interface NotificationResponse {
    notification: Notification;
    actionIdentifier: string;
    userText?: string;
  }

  export interface NotificationPermissionsStatus {
    status: 'granted' | 'undetermined' | 'denied';
    expires: 'never' | number;
    canAskAgain: boolean;
    granted: boolean;
    allowsAlert?: boolean;
    allowsBadge?: boolean;
    allowsSound?: boolean;
  }

  export interface Subscription {
    remove: () => void;
  }

  export enum AndroidImportance {
    UNKNOWN = 0,
    UNSPECIFIED = 1,
    NONE = 2,
    MIN = 3,
    LOW = 4,
    DEFAULT = 5,
    HIGH = 6,
    MAX = 7,
  }

  export interface NotificationChannelInput {
    name: string;
    importance?: AndroidImportance;
    bypassDnd?: boolean;
    description?: string;
    groupId?: string;
    lightColor?: string;
    lockscreenVisibility?: number;
    showBadge?: boolean;
    sound?: string | null;
    audioAttributes?: any;
    vibrationPattern?: number[] | null;
    enableLights?: boolean;
    enableVibrate?: boolean;
  }

  export function setNotificationHandler(handler: {
    handleNotification: (notification: Notification) => Promise<{
      shouldShowAlert: boolean;
      shouldPlaySound: boolean;
      shouldSetBadge: boolean;
    }>;
    handleSuccess?: (notificationId: string) => void;
    handleError?: (notificationId: string, error: Error) => void;
  }): void;

  export function getPermissionsAsync(): Promise<NotificationPermissionsStatus>;
  export function requestPermissionsAsync(permissions?: any): Promise<NotificationPermissionsStatus>;
  export function getExpoPushTokenAsync(options?: any): Promise<{ data: string }>;
  export function setNotificationChannelAsync(
    channelId: string,
    channel: NotificationChannelInput
  ): Promise<any>;
  export function addNotificationReceivedListener(
    listener: (notification: Notification) => void
  ): Subscription;
  export function addNotificationResponseReceivedListener(
    listener: (response: NotificationResponse) => void
  ): Subscription;
  export function addPushTokenListener(
    listener: (tokenData: { data: string }) => void
  ): Subscription;
  export function removeNotificationSubscription(subscription: Subscription): void;
  export function getLastNotificationResponseAsync(): Promise<NotificationResponse | null>;
}
