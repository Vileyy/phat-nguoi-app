import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Gradient, Palette, Spacing } from '@/constants/theme';

type Props = {
  /** Chi tiết kỹ thuật, chỉ hiện ở bản dev để không làm người dùng rối. */
  message?: string;
  onRetry?: () => void | Promise<void>;
};

/**
 * Màn hình dự phòng khi render lỗi: người dùng luôn có nút bấm rõ ràng thay vì
 * màn hình trống. Không dùng context (SafeArea/router đều có thể chưa sẵn sàng).
 */
export function AppCrash({ message, onRetry }: Props) {
  return (
    <LinearGradient
      colors={Gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View testID="app-crash" style={styles.card}>
          <View style={styles.icon}>
            <Ionicon name="alert-circle-outline" size={36} color={Palette.danger} />
          </View>

          <Text style={styles.title}>Ứng dụng gặp sự cố</Text>
          <Text style={styles.text}>
            Màn hình này chưa tải được. Vui lòng bấm “Thử lại”. Nếu vẫn lỗi, hãy về trang chủ và tra
            cứu lại biển số.
          </Text>

          {__DEV__ && message ? <Text style={styles.detail}>{message}</Text> : null}

          {onRetry ? (
            <Pressable
              testID="crash-retry"
              accessibilityRole="button"
              onPress={() => {
                void onRetry();
              }}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Ionicon name="refresh" size={18} color={Palette.onPrimary} />
              <Text style={styles.primaryButtonText}>Thử lại</Text>
            </Pressable>
          ) : null}

          <Pressable
            testID="crash-home"
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Ionicon name="home-outline" size={18} color={Palette.onPrimary} />
            <Text style={styles.secondaryButtonText}>Về trang chủ</Text>
          </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.five,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: 24,
    padding: Spacing.six,
    gap: Spacing.three,
    alignItems: 'center',
  },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.ink,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: Palette.inkSoft,
    textAlign: 'center',
  },
  detail: {
    fontSize: 13,
    lineHeight: 18,
    color: Palette.inkSoft,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: Palette.primary,
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: Spacing.six,
    alignSelf: 'stretch',
  },
  primaryButtonText: {
    color: Palette.onPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: Spacing.six,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(22,103,240,0.12)',
  },
  secondaryButtonText: {
    color: Palette.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
