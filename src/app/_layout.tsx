import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppCrash } from '@/components/app-crash';
import { Palette } from '@/constants/theme';

/** Lưới an toàn: lỗi render ở bất kỳ màn hình nào cũng có nút thử lại thay vì màn hình trống. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <AppCrash message={error.message} onRetry={retry} />;
}

export default function RootLayout() {
  useEffect(() => {
    // Báo cho e2e biết app đã hydrate xong (chỉ dùng trên web).
    (globalThis as { __APP_READY__?: boolean }).__APP_READY__ = true;
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Palette.deep },
          animation: 'slide_from_right',
        }}
      >
        {/* Ba tab chính: giữ nguyên trạng thái khi chuyển qua lại. */}
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
