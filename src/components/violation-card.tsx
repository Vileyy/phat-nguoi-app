import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Palette, Spacing } from '@/constants/theme';
import type { Violation } from '@/types/traffic';

type Props = {
  violation: Violation;
  onPress: () => void;
};

export function ViolationCard({ violation, onPress }: Props) {
  return (
    <Pressable
      testID={`violation-card-${violation.id}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.timeRow}>
        <Ionicon name="time-outline" size={14} color={Palette.inkSoft} />
        <Text style={styles.time}>{violation.occurredAt}</Text>
      </View>

      <Text style={styles.behavior} numberOfLines={3}>
        {violation.behavior}
      </Text>

      <View style={styles.locationRow}>
        <Ionicon name="location-outline" size={14} color={Palette.inkSoft} />
        <Text style={styles.location} numberOfLines={2}>
          {violation.location}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.sourceRow}>
          <Ionicon name="document-text-outline" size={13} color={Palette.inkSoft} />
          <Text style={styles.source} numberOfLines={1}>
            {violation.sourceLabel}
          </Text>
        </View>
        <View style={styles.more}>
          <Text style={styles.moreText}>Chi tiết</Text>
          <Ionicon name="chevron-forward" size={14} color={Palette.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: Spacing.four,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.line,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.995 }],
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    fontSize: 13,
    color: Palette.inkSoft,
    fontWeight: '600',
  },
  behavior: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    color: Palette.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  location: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.inkSoft,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginTop: Spacing.one,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.line,
  },
  sourceRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  source: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Palette.inkSoft,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  moreText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.primary,
  },
});
