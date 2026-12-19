import { Platform } from 'react-native';

const getDevApiUrl = () => {
  if (Platform.OS === 'android') {
    // 10.0.2.2 points to localhost on host machine from Android Emulator
    return process.env.EXPO_PUBLIC_ANDROID_API_URL || 'http://10.0.2.2:5000/api/v1';
  }
  return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
};

export const Config = {
  API_URL: getDevApiUrl(),
  TOKEN_STORAGE_KEY: 'codecraft_auth_token',
  USER_STORAGE_KEY: 'codecraft_user_profile',
  THEME_STORAGE_KEY: 'codecraft_theme_mode',
  TIMEOUT: 15000,
  APP_NAME: 'CodeCraft Projects',
  EXPO_PUSH_TOKEN_KEY: 'codecraft_expo_push_token',
  NOTIFICATION_TAP_PAYLOAD_KEY: 'codecraft_notification_tap_payload',
};

export default Config;
