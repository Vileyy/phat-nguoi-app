import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppCrash } from '@/components/app-crash';
import { AppSplash } from '@/components/app-splash';
import { Palette } from '@/constants/theme';
import { syncRegulationNotifications } from '@/services/regulation-notifications';

/** Lưới an toàn: lỗi render ở bất kỳ màn hình nào cũng có nút thử lại thay vì màn hình trống. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <AppCrash message={error.message} onRetry={retry} />;
}

export default function RootLayout() {
  useEffect(() => {
    // Báo cho e2e biết app đã hydrate xong (chỉ dùng trên web).
    (globalThis as { __APP_READY__?: boolean }).__APP_READY__ = true;
    syncRegulationNotifications().catch((error: unknown) => {
      console.warn('[regulation-notifications] không đồng bộ được lịch nhắc:', error);
    });
  }, []);

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Palette.deep },
            animation: 'none',
          }}
        >
          {/* Ba tab chính: giữ nguyên trạng thái khi chuyển qua lại. */}
          <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
        </Stack>
        <AppSplash />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.deep,
  },
});
