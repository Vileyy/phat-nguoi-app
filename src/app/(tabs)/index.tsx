import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Ionicon, MaterialIcon } from '@/components/app-icon';
import { Screen } from '@/components/screen';
import { Palette, Spacing } from '@/constants/theme';
import { VEHICLE_OPTIONS } from '@/constants/vehicles';
import { isValidPlate, normalizePlate } from '@/lib/plate';
import type { VehicleType } from '@/types/traffic';

const FEATURES = [
  { icon: 'flash-outline', label: 'Miễn phí', hint: 'Không phí ẩn' },
  { icon: 'time-outline', label: 'Tức thì', hint: 'Kết quả nhanh' },
  { icon: 'map-outline', label: 'Toàn quốc', hint: 'Mọi tỉnh thành' },
] as const;

export default function HomeScreen() {
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');
  const [plate, setPlate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (value: string = plate) => {
    if (!isValidPlate(value)) {
      setError('Biển số chưa hợp lệ. Ví dụ đúng: 29A12345');
      return;
    }
    setError(null);
    router.push({
      pathname: '/result',
      params: { plate: normalizePlate(value), type: vehicleType },
    });
  };

  return (
    <Screen withNav={false} motion="tab">
      <View testID="screen-home" style={styles.heading}>
        <Text style={styles.kicker}>Tra cứu phạt nguội toàn quốc</Text>
        <Text style={styles.title} testID="home-title">
          Ứng dụng tra cứu phạt nguội miễn phí
        </Text>
        <Text style={styles.subtitle}>Thông tin tra cứu tức thì, chỉ cần 1 chạm</Text>
      </View>

      <View style={styles.sheet}>
        <View style={styles.illustration}>
          <View style={styles.logoBubble}>
            <MaterialIcon name="car-side" size={64} color={Palette.primary} />
          </View>
          <View style={styles.badgeDot}>
            <Ionicon name="shield-checkmark" size={18} color={Palette.onPrimary} />
          </View>
        </View>

        <View style={styles.sheetHeading}>
          <Text style={styles.sheetTitle}>Tra Cứu Phạt Nguội 24/7</Text>
          <Text style={styles.sheetSubtitle}>Nhập biển số xe để kiểm tra vi phạm</Text>
        </View>

        <View style={styles.segment} accessibilityRole="tablist">
          {VEHICLE_OPTIONS.map((option) => {
            const isActive = option.key === vehicleType;
            return (
              <Pressable
                key={option.key}
                testID={`vehicle-${option.key}`}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setVehicleType(option.key)}
                style={({ pressed }) => [
                  styles.segmentItem,
                  isActive && styles.segmentItemActive,
                  pressed && styles.pressed,
                ]}
              >
                <MaterialIcon
                  name={option.icon}
                  size={20}
                  color={isActive ? Palette.onPrimary : Palette.inkSoft}
                />
                <Text style={[styles.segmentLabel, isActive && styles.segmentLabelActive]}>
                  {option.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Biển số xe</Text>
          <View style={[styles.inputRow, error ? styles.inputRowError : null]}>
            <MaterialIcon name="card-text-outline" size={20} color={Palette.inkSoft} />
            <TextInput
              testID="plate-input"
              accessibilityLabel="Biển số xe"
              value={plate}
              onChangeText={(value) => {
                // Biển số Việt Nam luôn in hoa; web không tự làm như bàn phím native.
                const next = value.toUpperCase();
                setPlate(next);
                if (error) {
                  setError(null);
                }
              }}
              onSubmitEditing={() => submit()}
              placeholder="Ví dụ: 29A12345"
              placeholderTextColor="#8FA3C4"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={12}
              returnKeyType="search"
              style={styles.input}
            />
          </View>
          {error ? (
            <Text testID="plate-error" accessibilityLiveRegion="polite" style={styles.error}>
              {error}
            </Text>
          ) : null}
        </View>

        <Pressable
          testID="lookup-button"
          accessibilityRole="button"
          accessibilityLabel="Tra cứu phạt nguội"
          onPress={() => submit()}
          style={({ pressed }) => [styles.buttonWrap, pressed && styles.pressed]}
        >
          <LinearGradient
            colors={[Palette.primary, Palette.bright]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            <Ionicon name="search" size={18} color={Palette.onPrimary} />
            <Text style={styles.buttonText}>Tra cứu ngay</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          testID="demo-plate"
          accessibilityRole="button"
          accessibilityLabel="Điền biển số mẫu 49A89074"
          onPress={() => {
            setPlate('49A89074');
            setError(null);
          }}
          style={styles.demoRow}
        >
          <Ionicon name="sparkles-outline" size={14} color={Palette.primary} />
          <Text style={styles.demoText}>Dùng biển số mẫu: 49A89074</Text>
        </Pressable>
      </View>

      <View style={styles.features}>
        {FEATURES.map((feature) => (
          <View key={feature.label} style={styles.featureCard}>
            <Ionicon name={feature.icon} size={18} color={Palette.onPrimary} />
            <Text style={styles.featureLabel}>{feature.label}</Text>
            <Text style={styles.featureHint}>{feature.hint}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        Dữ liệu tổng hợp từ công bố của CSGT, có thể chậm vài ngày. Kết quả chính thức luôn cần đối
        chiếu với cơ quan CSGT.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 6,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
  },
  kicker: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: Palette.onPrimary,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
  },
  sheet: {
    backgroundColor: Palette.sheet,
    borderRadius: 28,
    padding: Spacing.five,
    gap: Spacing.four,
    alignItems: 'stretch',
  },
  illustration: {
    alignSelf: 'center',
  },
  logoBubble: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#CFE0FF',
  },
  badgeDot: {
    position: 'absolute',
    right: 2,
    bottom: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Palette.sheet,
  },
  sheetHeading: {
    alignItems: 'center',
    gap: 2,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.ink,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: Palette.inkSoft,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#D8E6FF',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
  },
  segmentItemActive: {
    backgroundColor: Palette.primary,
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.inkSoft,
  },
  segmentLabelActive: {
    color: Palette.onPrimary,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: Palette.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.line,
    paddingHorizontal: Spacing.three,
    height: 56,
  },
  inputRowError: {
    borderColor: Palette.danger,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
    color: Palette.ink,
  },
  error: {
    color: Palette.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  buttonWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  button: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 14,
  },
  buttonText: {
    color: Palette.onPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: 8,
  },
  demoText: {
    color: Palette.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  features: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  featureCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
    gap: 2,
  },
  featureLabel: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  featureHint: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  disclaimer: {
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
  },
});
