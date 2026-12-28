import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { ViolationCard } from '@/components/violation-card';
import { OFFICIAL_PORTAL_DOMAIN, OFFICIAL_PORTAL_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';
import { vehicleLabel } from '@/constants/vehicles';
import { formatDate } from '@/lib/date';
import { firstParam } from '@/lib/params';
import { formatPlate, isValidPlate, normalizePlate } from '@/lib/plate';
import { lookupFines } from '@/services/fine-lookup';
import type { LookupResult, VehicleType } from '@/types/traffic';

const SAMPLE_PLATE = '49A89074';
const VEHICLE_TYPES: VehicleType[] = ['car', 'motorbike', 'electricbike'];

function toVehicleType(value: string | undefined): VehicleType {
  return value && VEHICLE_TYPES.includes(value as VehicleType) ? (value as VehicleType) : 'car';
}

function timeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '--:--';
  }
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export default function ResultScreen() {
  const params = useLocalSearchParams<{ plate?: string; type?: string }>();
  const plate = firstParam(params.plate);
  const vehicleType = toVehicleType(firstParam(params.type));
  /** Link chia sẻ có thể thiếu/sai biển số: nhắc nhập lại thay vì gọi mạng rồi báo lỗi kết nối. */
  const invalidPlate = !isValidPlate(plate);

  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (invalidPlate) {
      return;
    }

    let active = true;

    lookupFines(plate, vehicleType)
      .then((data) => {
        if (active) {
          setResult(data);
          setError(null);
        }
      })
      .catch((cause: Error) => {
        if (active) {
          setError(cause.message);
        }
      });

    return () => {
      active = false;
    };
  }, [plate, vehicleType, attempt, invalidPlate]);

  const loading =
    !invalidPlate &&
    !error &&
    (result === null ||
      result.plate !== normalizePlate(plate) ||
      result.vehicleType !== vehicleType);
  const count = result?.violations.length ?? 0;

  const retry = () => {
    setResult(null);
    setError(null);
    setAttempt((value) => value + 1);
  };

  return (
    <Screen withNav>
      <TopBar title="Kiểm tra phạt nguội" showBack />

      <View testID="screen-result" style={styles.summary}>
        {invalidPlate ? (
          <Text style={styles.countText}>Chưa có biển số để tra cứu</Text>
        ) : (
          <View style={styles.summaryTop}>
            <View style={styles.plateBadge}>
              <Text style={styles.plateText} testID="result-plate">
                {formatPlate(plate)}
              </Text>
            </View>
            <View style={styles.vehicleChip}>
              <Ionicon name="car-outline" size={14} color={Palette.onPrimary} />
              <Text style={styles.vehicleChipText}>{vehicleLabel(vehicleType)}</Text>
            </View>
          </View>
        )}

        {invalidPlate ? null : loading ? (
          <View style={styles.loadingRow} testID="result-loading">
            <ActivityIndicator color={Palette.onPrimary} />
            <Text style={styles.loadingText}>Đang tra cứu dữ liệu...</Text>
          </View>
        ) : error ? (
          <Text style={styles.countText}>Chưa tra cứu được</Text>
        ) : (
          <>
            <Text testID="result-count" accessibilityLiveRegion="polite" style={styles.countText}>
              {count > 0 ? `${count} vi phạm được ghi nhận` : 'Không tìm thấy vi phạm'}
            </Text>
            <Text testID="result-data-as-of" style={styles.checkedAt}>
              {result?.dataAsOf
                ? `Dữ liệu công bố đến ${formatDate(result.dataAsOf)} · cập nhật lúc ${timeLabel(
                    result.checkedAt,
                  )}`
                : `Cập nhật lúc ${timeLabel(result?.checkedAt ?? new Date().toISOString())}`}
            </Text>
            {result?.stale ? (
              <View testID="result-stale" style={styles.staleRow}>
                <Ionicon name="alert-circle-outline" size={14} color={Palette.onPrimary} />
                <Text style={styles.staleText}>
                  {result?.staleReason === 'offline'
                    ? 'Không có kết nối mạng. Đang hiển thị kết quả lưu gần nhất.'
                    : 'Nguồn dữ liệu đang bận, đang hiển thị bản lưu gần nhất.'}
                </Text>
              </View>
            ) : null}
          </>
        )}
      </View>

      {invalidPlate ? (
        <View testID="result-invalid" style={styles.errorCard}>
          <View style={styles.errorIcon}>
            <Ionicon name="alert-circle-outline" size={34} color={Palette.danger} />
          </View>
          <Text style={styles.errorTitle}>Chưa có biển số hợp lệ</Text>
          <Text style={styles.errorText}>
            Liên kết tra cứu không có biển số hợp lệ. Vui lòng nhập lại biển số để tra cứu.
          </Text>
          <Pressable
            testID="result-invalid-home"
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={({ pressed }) => [styles.errorButton, pressed && styles.pressed]}
          >
            <Ionicon name="create-outline" size={16} color={Palette.onPrimary} />
            <Text style={styles.errorButtonText}>Nhập lại biển số</Text>
          </Pressable>
        </View>
      ) : loading ? null : error ? (
        <View testID="result-error" style={styles.errorCard}>
          <View style={styles.errorIcon}>
            <Ionicon name="cloud-offline-outline" size={34} color={Palette.danger} />
          </View>
          <Text style={styles.errorTitle}>Không kết nối được nguồn dữ liệu</Text>
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {error}
          </Text>
          <Pressable
            testID="result-retry"
            accessibilityRole="button"
            onPress={retry}
            style={({ pressed }) => [styles.errorButton, pressed && styles.pressed]}
          >
            <Ionicon name="refresh" size={16} color={Palette.onPrimary} />
            <Text style={styles.errorButtonText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : count > 0 ? (
        <View style={styles.list}>
          <Text style={styles.sectionTitle}>Danh sách vi phạm</Text>
          {result?.violations.map((violation) => (
            <ViolationCard
              key={violation.id}
              violation={violation}
              onPress={() =>
                router.push({
                  pathname: '/detail',
                  params: { plate, type: vehicleType, id: violation.id },
                })
              }
            />
          ))}
          {result?.sources.length ? (
            <Text style={styles.sources} testID="result-sources">
              Nguồn: {result.sources.join(' · ')}
            </Text>
          ) : null}
        </View>
      ) : (
        <View testID="empty-state" style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicon name="shield-checkmark-outline" size={40} color={Palette.success} />
          </View>
          <Text style={styles.emptyTitle}>Không tìm thấy vi phạm</Text>
          <Text style={styles.emptyText}>
            Chưa có vi phạm nào được công bố cho biển số này. Dữ liệu được tổng hợp từ các đợt công
            bố của CSGT và có thể chậm hơn thực tế vài ngày.
          </Text>
          <Pressable
            testID="empty-demo-button"
            accessibilityRole="button"
            onPress={() =>
              router.replace({
                pathname: '/result',
                params: { plate: SAMPLE_PLATE, type: 'car' },
              })
            }
            style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
          >
            <Text style={styles.emptyButtonText}>Thử biển số mẫu: {formatPlate(SAMPLE_PLATE)}</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.note}>
        <Text style={styles.noteText}>
          Kết quả tổng hợp từ nguồn công khai, chỉ mang tính tham khảo và không phải ứng dụng chính
          thức của Cục CSGT. Vui lòng đối chiếu với cổng thông tin chính thức:
        </Text>
        <Pressable
          testID="result-official-link"
          accessibilityRole="link"
          onPress={() => {
            Linking.openURL(OFFICIAL_PORTAL_URL).catch(() => {});
          }}
          style={({ pressed }) => [styles.officialLink, pressed && styles.pressed]}
        >
          <Ionicon name="open-outline" size={16} color={Palette.onPrimary} />
          <Text style={styles.officialLinkText}>
            Cổng chính thức của Cục CSGT: {OFFICIAL_PORTAL_DOMAIN}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 22,
    padding: Spacing.five,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  plateBadge: {
    backgroundColor: Palette.surface,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0B2E6F',
  },
  plateText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: Palette.ink,
  },
  vehicleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.three,
    minHeight: 44,
    borderRadius: 999,
  },
  vehicleChipText: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  loadingText: {
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  countText: {
    color: Palette.onPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  checkedAt: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
  staleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 10,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
  },
  staleText: {
    flex: 1,
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  list: {
    gap: Spacing.three,
  },
  sectionTitle: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sources: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
  errorCard: {
    backgroundColor: Palette.surface,
    borderRadius: 22,
    padding: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  errorIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Palette.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.ink,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.inkSoft,
    textAlign: 'center',
  },
  errorButton: {
    marginTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary,
    paddingHorizontal: Spacing.five,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 12,
  },
  errorButtonText: {
    color: Palette.onPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  empty: {
    backgroundColor: Palette.surface,
    borderRadius: 22,
    padding: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.ink,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.inkSoft,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: Spacing.two,
    backgroundColor: Palette.primary,
    paddingHorizontal: Spacing.five,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 12,
  },
  emptyButtonText: {
    color: Palette.onPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.85,
  },
  note: {
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  noteText: {
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  officialLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 44,
  },
  officialLinkText: {
    color: Palette.onPrimary,
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
    flexShrink: 1,
  },
});
