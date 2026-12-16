import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { PENALTY_DECREE_DOMAIN, PENALTY_DECREE_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';
import { PENALTY_GROUPS, PENALTY_SOURCE } from '@/data/penalties';
import type { VehicleType } from '@/types/traffic';

export default function FinesScreen() {
  const [vehicle, setVehicle] = useState<VehicleType>('car');
  const group = PENALTY_GROUPS.find((item) => item.vehicle === vehicle) ?? PENALTY_GROUPS[0];

  return (
    <Screen withNav={false} motion="tab">
      <TopBar title="Mức phạt tham khảo" />

      <View testID="screen-fines" style={styles.heading}>
        <Text style={styles.title}>Mức phạt phổ biến</Text>
        <Text style={styles.subtitle}>Chọn loại phương tiện để xem chi tiết</Text>
      </View>

      <View style={styles.segment} accessibilityRole="tablist">
        {PENALTY_GROUPS.map((item) => {
          const isActive = item.vehicle === vehicle;
          return (
            <Pressable
              key={item.vehicle}
              testID={`fines-${item.vehicle}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => setVehicle(item.vehicle)}
              style={({ pressed }) => [
                styles.segmentItem,
                isActive && styles.segmentItemActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.segmentLabel, isActive && styles.segmentLabelActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.list}>
        {group.items.map((item) => (
          <View key={item.behavior} style={styles.card}>
            <Text style={styles.behavior}>{item.behavior}</Text>
            <View style={styles.metaRow}>
              <View style={styles.amountChip}>
                <Ionicon name="cash-outline" size={13} color={Palette.primary} />
                <Text style={styles.amountText}>{item.amount}</Text>
              </View>
              {item.extra ? <Text style={styles.extra}>{item.extra}</Text> : null}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.source}>
        <Text style={styles.sourceText}>
          {PENALTY_SOURCE}. Mức phạt có thể thay đổi theo quy định mới.
        </Text>
        <Pressable
          testID="fines-decree-link"
          accessibilityRole="link"
          onPress={() => {
            Linking.openURL(PENALTY_DECREE_URL).catch(() => {});
          }}
          style={({ pressed }) => [styles.sourceLink, pressed && styles.pressed]}
        >
          <Ionicon name="open-outline" size={16} color={Palette.onPrimary} />
          <Text style={styles.sourceLinkText}>
            Toàn văn trên Cổng thông tin Chính phủ: {PENALTY_DECREE_DOMAIN}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
    paddingHorizontal: Spacing.two,
  },
  title: {
    color: Palette.onPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: 11,
  },
  segmentItemActive: {
    backgroundColor: Palette.surface,
  },
  segmentLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.onPrimary,
  },
  segmentLabelActive: {
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  list: {
    gap: Spacing.two,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  behavior: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    color: Palette.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  amountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF1FF',
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 999,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.primary,
  },
  extra: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.inkSoft,
  },
  source: {
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sourceText: {
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  sourceLinkText: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
    flexShrink: 1,
    textAlign: 'center',
  },
});
