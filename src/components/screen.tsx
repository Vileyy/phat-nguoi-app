import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/bottom-nav';
import { Gradient, MaxContentWidth, Spacing } from '@/constants/theme';

type ScreenProps = {
  children: ReactNode;
  withNav?: boolean;
  scroll?: boolean;
  /** `push` cho màn hình mở từ stack, `tab` cho màn hình trong thanh tab. */
  motion?: 'push' | 'tab';
};

export function Screen({ children, withNav = true, scroll = true, motion = 'push' }: ScreenProps) {
  const [progress] = useState(() => new Animated.Value(0));
  const isPush = motion === 'push';
  // Trên native, Stack đã tự chạy hiệu ứng trượt cho màn hình push; chạy thêm
  // animation bên trong sẽ thành hai lớp chuyển động chồng nhau (cảm giác giật).
  const animate = !isPush || Platform.OS === 'web';

  useEffect(() => {
    if (!animate) {
      progress.setValue(1);
      return;
    }

    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: isPush ? 300 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();

    return () => animation.stop();
  }, [progress, isPush, animate]);

  const animatedStyle = {
    opacity: progress,
    transform: [
      {
        translateX: isPush ? progress.interpolate({ inputRange: [0, 1], outputRange: [48, 0] }) : 0,
      },
      {
        translateY: isPush ? 0 : progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }),
      },
    ],
  };

  return (
    <LinearGradient
      colors={Gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={styles.root}
    >
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.shell}>
          <Animated.View testID="screen-motion" style={[styles.motion, animatedStyle]}>
            {scroll ? (
              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {children}
              </ScrollView>
            ) : (
              <View style={styles.fixedContent}>{children}</View>
            )}
          </Animated.View>
          {withNav ? <BottomNav /> : null}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

export const screenStyles = StyleSheet.create({
  sheet: {
    backgroundColor: '#E8F0FF',
    borderRadius: 28,
    padding: Spacing.five,
    gap: Spacing.four,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: Spacing.five,
    gap: Spacing.three,
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  motion: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  fixedContent: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
});
