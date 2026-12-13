import { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/datetime';

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}

/** Chỉ đổi giá trị mỗi phút nên đồng hồ không re-render liên tục. */
function currentMinute(): number {
  return Math.floor(Date.now() / 60_000);
}

/**
 * Đồng hồ theo giờ máy. `useSyncExternalStore` cho web một snapshot rỗng lúc render
 * tĩnh rồi mới đọc giờ thật sau khi hydrate, nên không lệch hydration.
 */
export function LocalClock({ style }: { style?: StyleProp<ViewStyle> }) {
  const minute = useSyncExternalStore<number | null>(subscribe, currentMinute, () => null);
  const label =
    minute === null ? 'Bây giờ: --:--' : `Bây giờ: ${formatDateTime(new Date(minute * 60_000))}`;

  return (
    <View style={[styles.chip, style]}>
      <Ionicon name="time-outline" size={14} color="rgba(255,255,255,0.9)" />
      <Text testID="local-clock" style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    alignSelf: 'flex-start',
  },
  text: {
    flexShrink: 1,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
  },
});
