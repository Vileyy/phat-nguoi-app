import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon, type IoniconsName } from '@/components/app-icon';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { OFFICIAL_PORTAL_DOMAIN, OFFICIAL_PORTAL_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';
import { vehicleLabel } from '@/constants/vehicles';
import { formatPlate, isValidPlate } from '@/lib/plate';
import { firstParam } from '@/lib/params';
import { getViolation } from '@/services/fine-lookup';
import type { VehicleType, Violation } from '@/types/traffic';

const VEHICLE_TYPES: VehicleType[] = ['car', 'motorbike', 'electricbike'];

function toVehicleType(value: string | undefined): VehicleType {
  return value && VEHICLE_TYPES.includes(value as VehicleType) ? (value as VehicleType) : 'car';
}

type InfoRowProps = {
  icon: IoniconsName;
  label: string;
  value: string;
  testID?: string;
  hint?: string;
};

function InfoRow({ icon, label, value, testID, hint }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicon name={icon} size={16} color={Palette.primary} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text testID={testID} style={styles.rowValue}>
          {value}
        </Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
    </View>
  );
}

export default function DetailScreen() {
  const params = useLocalSearchParams<{ plate?: string; type?: string; id?: string }>();
  const plate = firstParam(params.plate);
  const vehicleType = toVehicleType(firstParam(params.type));
  const id = firstParam(params.id);
  /** Link chia sẻ có thể thiếu/sai tham số: báo không tải được, không gọi mạng vô ích. */
  const invalidLink = !isValidPlate(plate) || id === '';

  const [violation, setViolation] = useState<Violation | null>(null);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (invalidLink) {
      return;
    }

    let active = true;

    getViolation(plate, vehicleType, id)
      .then((data) => {
        if (active) {
          setViolation(data);
          setMissing(data === null);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [plate, vehicleType, id, invalidLink, attempt]);

  const loading =
    !invalidLink && !failed && !missing && (violation === null || violation.id !== id);

  const retry = () => {
    setViolation(null);
    setFailed(false);
    setMissing(false);
    setAttempt((value) => value + 1);
  };

  return (
    <Screen withNav>
      <TopBar title="Chi tiết vi phạm" showBack />

      {loading ? (
        <View testID="detail-loading" style={styles.center}>
          <ActivityIndicator color={Palette.onPrimary} />
        </View>
      ) : violation ? (
        <View testID="screen-detail" style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <Text style={styles.heroPlate}>{formatPlate(violation.plate)}</Text>
              <View style={styles.heroChip}>
                <Ionicon name="alert-circle" size={13} color={Palette.onPrimary} />
                <Text style={styles.heroChipText}>Vi phạm</Text>
              </View>
            </View>
            <Text style={styles.heroVehicle}>{vehicleLabel(violation.vehicleType)}</Text>
            <Text style={styles.heroSource}>{violation.sourceLabel}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Thông tin vi phạm</Text>
            <InfoRow
              icon="time-outline"
              label="Thời gian"
              value={violation.occurredAt}
              testID="detail-time"
            />
            <InfoRow
              icon="alert-circle-outline"
              label="Hành vi"
              value={violation.behavior}
              testID="detail-behavior"
            />
            <InfoRow
              icon="location-outline"
              label="Địa điểm"
              value={violation.location}
              testID="detail-location"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Xử lý vi phạm</Text>
            <InfoRow
              icon="shield-outline"
              label="Đơn vị phát hiện"
              value={violation.detector}
              testID="detail-detector"
            />
            <InfoRow
              icon="business-outline"
              label="Nơi giải quyết"
              value={violation.resolutionPlace}
              testID="detail-resolution"
            />
            {violation.address ? (
              <InfoRow
                icon="map-outline"
                label="Địa chỉ giải quyết"
                value={violation.address}
                testID="detail-address"
              />
            ) : null}
            {violation.hotline ? (
              <>
                <InfoRow
                  icon="call-outline"
                  label="Điện thoại liên hệ"
                  value={violation.hotline}
                  hint={violation.hotlineNote}
                  testID="detail-hotline"
                />
                <Pressable
                  testID="detail-call"
                  accessibilityRole="button"
                  accessibilityLabel={`Gọi ${violation.hotline}`}
                  onPress={() => {
                    Linking.openURL(`tel:${violation.hotline.replace(/\s/g, '')}`).catch(() => {});
                  }}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                >
                  <Ionicon name="call" size={20} color={Palette.onPrimary} />
                  <Text style={styles.callButtonText}>Gọi {violation.hotline}</Text>
                </Pressable>
              </>
            ) : null}
          </View>

          {violation.sourceUrl ? (
            <Pressable
              testID="detail-source"
              accessibilityRole="link"
              onPress={() => {
                Linking.openURL(violation.sourceUrl).catch(() => {});
              }}
              style={({ pressed }) => [styles.sourceLink, pressed && styles.pressed]}
            >
              <Ionicon name="document-text-outline" size={16} color={Palette.onPrimary} />
              <Text style={styles.sourceLinkText}>Xem công bố gốc (nguồn tham khảo)</Text>
              <Ionicon name="open-outline" size={14} color={Palette.onPrimary} />
            </Pressable>
          ) : null}

          <Pressable
            testID="detail-official-link"
            accessibilityRole="link"
            onPress={() => {
              Linking.openURL(OFFICIAL_PORTAL_URL).catch(() => {});
            }}
            style={({ pressed }) => [styles.sourceLink, pressed && styles.pressed]}
          >
            <Ionicon name="globe-outline" size={16} color={Palette.onPrimary} />
            <Text style={styles.sourceLinkText}>
              Cổng chính thức của Cục CSGT: {OFFICIAL_PORTAL_DOMAIN}
            </Text>
            <Ionicon name="open-outline" size={14} color={Palette.onPrimary} />
          </Pressable>

          <Pressable
            testID="detail-back-to-result"
            accessibilityRole="button"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Ionicon name="arrow-back" size={16} color={Palette.onPrimary} />
            <Text style={styles.secondaryButtonText}>Quay lại danh sách</Text>
          </Pressable>
        </View>
      ) : (
        <View testID="detail-missing" style={styles.card}>
          <Text style={styles.cardTitle}>Không tải được chi tiết</Text>
          <Text accessibilityLiveRegion="polite" style={styles.rowValue}>
            {invalidLink
              ? 'Liên kết không có đủ biển số và mã vi phạm. Vui lòng quay lại danh sách kết quả và mở lại vi phạm.'
              : failed
                ? 'Nguồn dữ liệu đang bận hoặc mất kết nối. Vui lòng quay lại và thử lại.'
                : 'Dữ liệu có thể đã thay đổi, vui lòng tra cứu lại.'}
          </Text>
          <View style={styles.errorActions}>
            {failed ? (
              <Pressable
                testID="detail-retry"
                accessibilityRole="button"
                onPress={retry}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              >
                <Ionicon name="refresh" size={16} color={Palette.onPrimary} />
                <Text style={styles.errorPrimaryText}>Thử lại</Text>
              </Pressable>
            ) : null}
            <Pressable
              testID="detail-back-to-lookup"
              accessibilityRole="button"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={({ pressed }) => [styles.errorSecondaryButton, pressed && styles.pressed]}
            >
              <Ionicon name="arrow-back" size={16} color={Palette.primary} />
              <Text style={styles.errorSecondaryText}>Về trang tra cứu</Text>
            </Pressable>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  center: {
    paddingVertical: Spacing.eight,
    alignItems: 'center',
  },
  hero: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 22,
    padding: Spacing.five,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroPlate: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: Palette.onPrimary,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.three,
    minHeight: 44,
    borderRadius: 999,
  },
  heroChipText: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  heroVehicle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
    fontWeight: '600',
  },
  heroSource: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
  },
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
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: 13,
    color: Palette.inkSoft,
    fontWeight: '600',
  },
  rowValue: {
    fontSize: 16,
    lineHeight: 23,
    color: Palette.ink,
    fontWeight: '600',
  },
  rowHint: {
    fontSize: 13,
    color: Palette.inkSoft,
    fontStyle: 'italic',
  },
  callButtonText: {
    color: Palette.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  errorActions: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: Palette.primary,
    minHeight: 48,
    paddingHorizontal: Spacing.five,
    borderRadius: 12,
  },
  errorPrimaryText: {
    color: Palette.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  errorSecondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: Palette.sheet,
    minHeight: 48,
    paddingHorizontal: Spacing.five,
    borderRadius: 12,
  },
  errorSecondaryText: {
    color: Palette.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 14,
    minHeight: 48,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  sourceLinkText: {
    color: Palette.onPrimary,
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 14,
    minHeight: 48,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  secondaryButtonText: {
    color: Palette.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
