import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Ionicon, MaterialIcon } from '@/components/app-icon';
import { LocalClock } from '@/components/local-clock';
import { Screen } from '@/components/screen';
import { OFFICIAL_PORTAL_DOMAIN, OFFICIAL_PORTAL_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';
import { VEHICLE_OPTIONS } from '@/constants/vehicles';
import { isValidPlate, normalizePlate } from '@/lib/plate';
import type { VehicleType } from '@/types/traffic';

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
        <Text style={styles.kicker}>Phạt nguội toàn quốc</Text>
        <Text style={styles.title} testID="home-title">
          Tra cứu phạt nguội miễn phí
        </Text>
        <LocalClock style={styles.clock} />
      </View>

      <View style={styles.sheet}>
        <View style={styles.illustration}>
          <View style={styles.logoBubble}>
            <MaterialIcon name="car-side" size={52} color={Palette.primary} />
          </View>
          <View style={styles.badgeDot}>
            <Ionicon name="shield-checkmark" size={16} color={Palette.onPrimary} />
          </View>
        </View>

        <View style={styles.sheetHeading}>
          <Text style={styles.sheetTitle}>Tra Cứu Phạt Nguội 24/7</Text>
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

      <Text style={styles.features}>Miễn phí · Kết quả tức thì · Toàn quốc</Text>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          Ứng dụng tham khảo độc lập, không phải ứng dụng của Cục CSGT hay Bộ Công an. Dữ liệu tổng
          hợp từ công bố của CSGT, có thể chậm vài ngày so với thực tế.
        </Text>
        <Pressable
          testID="home-official-link"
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
  heading: {
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.one,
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
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  clock: {
    marginTop: Spacing.half,
  },
  sheet: {
    backgroundColor: Palette.sheet,
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
    alignItems: 'stretch',
  },
  illustration: {
    alignSelf: 'center',
  },
  logoBubble: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#CFE0FF',
  },
  badgeDot: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Palette.sheet,
  },
  sheetHeading: {
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.ink,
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
    paddingVertical: Spacing.two,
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
    height: 52,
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
    height: 48,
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
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  disclaimer: {
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  disclaimerText: {
    color: Palette.onPrimary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  officialLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  officialLinkText: {
    color: Palette.onPrimary,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
    flexShrink: 1,
    textAlign: 'center',
  },
});
