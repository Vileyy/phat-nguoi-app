import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Palette, Spacing } from '@/constants/theme';

type TopBarProps = {
  title: string;
  showBack?: boolean;
  right?: ReactNode;
};

export function TopBar({ title, showBack = false, right }: TopBarProps) {
  return (
    <View style={styles.container}>
      {showBack ? (
        <Pressable
          testID="back-button"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicon name="chevron-back" size={24} color={Palette.onPrimary} />
        </Pressable>
      ) : (
        <View style={styles.placeholder} />
      )}

      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      {right ? <View style={styles.iconButton}>{right}</View> : <View style={styles.placeholder} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  placeholder: {
    width: 48,
    height: 48,
  },
  pressed: {
    opacity: 0.7,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: Palette.onPrimary,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '700',
  },
});
