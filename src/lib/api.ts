import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** Địa chỉ API đã deploy (Expo Hosting) dùng khi build bản thật. */
const PRODUCTION_API_URL = 'https://phatnguoi247.expo.app';

/**
 * Web: gọi cùng origin (API route nằm trong app).
 * Dev trên máy thật/simulator: suy ra IP của Metro từ hostUri.
 * Production: dùng EXPO_PUBLIC_API_URL nếu có, không thì về máy chủ đã deploy.
 */
export function apiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  if (Platform.OS === 'web') {
    return '';
  }

  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost ?? '';
  const host = hostUri.split(':')[0];

  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return __DEV__ ? '' : PRODUCTION_API_URL;
  }

  return `http://${host}:8081`;
}
