import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Palette, Spacing } from '@/constants/theme';
import type { RegulationUpdate } from '@/data/regulation-updates';
import { formatDate } from '@/lib/date';

type RegulationNoticesProps = {
  updates: readonly RegulationUpdate[];
};

export function RegulationNotices({ updates }: RegulationNoticesProps) {
  if (updates.length === 0) {
    return null;
  }

  return (
    <View testID="regulation-notices" style={styles.card}>
      <Text style={styles.cardTitle}>Quy định mới</Text>
      <Text style={styles.note}>
        Quy định sắp có hiệu lực sẽ được nhắc trên điện thoại vào ngày hiệu lực.
      </Text>
      {updates.map((update, index) => (
        <View
          key={update.id}
          testID={`regulation-notice-${update.id}`}
          style={[styles.item, index > 0 && styles.itemDivider]}
        >
          <Text style={styles.title}>{update.title}</Text>
          <Text style={styles.meta}>
            Có hiệu lực từ {formatDate(update.effectiveDate) ?? update.effectiveDate}
          </Text>
          <Text style={styles.summary}>{update.summary}</Text>
          <Pressable
            testID={`regulation-link-${update.id}`}
            accessibilityRole="link"
            accessibilityLabel={`Xem toàn văn ${update.title} trên Cổng thông tin Chính phủ`}
            onPress={() => {
              Linking.openURL(update.sourceUrl).catch(() => {});
            }}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <Ionicon name="open-outline" size={18} color={Palette.primary} />
            <Text style={styles.linkText}>Xem toàn văn trên Cổng thông tin Chính phủ</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: 22,
    padding: Spacing.five,
    gap: Spacing.three,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: Palette.inkSoft,
    fontWeight: '500',
  },
  item: {
    gap: Spacing.two,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: Palette.line,
    paddingTop: Spacing.three,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.ink,
  },
  meta: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.primary,
  },
  summary: {
    fontSize: 16,
    lineHeight: 24,
    color: Palette.inkSoft,
    fontWeight: '500',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 48,
  },
  linkText: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
