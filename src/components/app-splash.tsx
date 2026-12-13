import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text } from 'react-native';

import { Gradient, Palette, Spacing } from '@/constants/theme';

/** Đủ lâu để người dùng nhận ra thương hiệu, đủ ngắn để không chậm việc tra cứu. */
const MIN_VISIBLE_MS = 700;
const FADE_MS = 250;

/**
 * Splash trong app: Expo Go và bản dev luôn hiện màn hình trắng của nó trước,
 * nên lớp này giữ đúng nhận diện (nền xanh + logo + tên) cho tới khi màn hình
 * đầu tiên sẵn sàng. Web đã render sẵn nội dung nên không dùng.
 */
export function AppSplash() {
  const [visible, setVisible] = useState(true);
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => setVisible(false));
    }, MIN_VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [opacity]);

  if (Platform.OS === 'web' || !visible) {
    return null;
  }

  return (
    <Animated.View
      testID="app-splash"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.overlay, { opacity }]}
    >
      <LinearGradient
        colors={Gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.root}
      >
        <Image
          source={require('../../assets/images/splash-icon.png')}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={styles.name}>Phạt Nguội 24/7</Text>
        <Text style={styles.tagline}>Tra cứu phạt nguội theo biển số</Text>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    // Luôn nằm trên cùng, kể cả thanh tab và thanh trạng thái.
    zIndex: 10,
  },
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.six,
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: Spacing.three,
  },
  name: {
    color: Palette.onPrimary,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  tagline: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
