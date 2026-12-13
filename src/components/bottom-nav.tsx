import { router, usePathname, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicon, type IoniconsName } from '@/components/app-icon';
import { Palette, Spacing } from '@/constants/theme';

export type TabKey = 'home' | 'fines' | 'info';

type IconName = IoniconsName;

type Tab = {
  key: TabKey;
  label: string;
  href: Href;
  icon: IconName;
  activeIcon: IconName;
};

const TABS: Tab[] = [
  { key: 'home', label: 'Trang chủ', href: '/', icon: 'home-outline', activeIcon: 'home' },
  {
    key: 'fines',
    label: 'Mức phạt',
    href: '/fines',
    icon: 'pricetags-outline',
    activeIcon: 'pricetags',
  },
  {
    key: 'info',
    label: 'Thông tin',
    href: '/info',
    icon: 'information-circle-outline',
    activeIcon: 'information-circle',
  },
];

const TAB_ROOTS = new Set(['/', '/fines', '/info']);

function activeTabFromPath(pathname: string): TabKey {
  if (pathname.startsWith('/fines')) {
    return 'fines';
  }
  if (pathname.startsWith('/info')) {
    return 'info';
  }
  return 'home';
}

export function BottomNav() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const currentTab = activeTabFromPath(pathname);
  const inTabs = TAB_ROOTS.has(pathname);

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
      {TABS.map((tab) => {
        const isActive = inTabs && tab.key === currentTab;
        return (
          <Pressable
            key={tab.key}
            testID={`tab-${tab.key}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => {
              if (isActive) {
                return;
              }
              if (inTabs) {
                // Đang ở trong thanh tab: chỉ đổi tab, giữ nguyên trạng thái.
                router.navigate(tab.href);
              } else {
                // Đang ở màn hình push (kết quả/chi tiết): đóng stack về đúng tab.
                router.dismissTo(tab.href);
              }
            }}
            style={({ pressed }) => [
              styles.item,
              isActive && styles.itemActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicon
              name={isActive ? tab.activeIcon : tab.icon}
              size={22}
              color={isActive ? Palette.onPrimary : Palette.navMuted}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.nav,
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.two,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.five,
    borderRadius: 12,
    minWidth: 88,
    minHeight: 48,
  },
  itemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.navMuted,
  },
  labelActive: {
    color: Palette.onPrimary,
  },
});
