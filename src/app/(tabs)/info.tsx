import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon, MaterialIcon } from '@/components/app-icon';
import { RegulationNotices } from '@/components/regulation-notices';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { OFFICIAL_PORTAL_DOMAIN, OFFICIAL_PORTAL_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';
import { REGULATION_UPDATES } from '@/data/regulation-updates';

const STEPS = [
  'Chọn loại phương tiện: ô tô, xe máy hoặc xe máy điện.',
  'Nhập chính xác biển số xe, không cần dấu gạch ngang.',
  'Nhấn “Tra cứu ngay” và xem danh sách vi phạm được ghi nhận.',
];

export default function InfoScreen() {
  return (
    <Screen withNav={false} motion="tab">
      <TopBar title="Thông tin ứng dụng" />

      <View testID="screen-info" style={styles.content}>
        <View style={styles.profile}>
          <View style={styles.logo}>
            <MaterialIcon name="car-side" size={40} color={Palette.primary} />
          </View>
          <View style={styles.profileText}>
            <Text style={styles.appName}>Phạt Nguội 24/7</Text>
            <Text testID="info-version" style={styles.appMeta}>
              Phiên bản 1.0.14 · Miễn phí
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cách tra cứu</Text>
          {STEPS.map((step, index) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nguồn dữ liệu</Text>
          <Text testID="info-sources-text" style={styles.paragraph}>
            Kết quả tổng hợp từ công bố vi phạm của Cảnh sát giao thông qua trang vnetraffic.org.
            Cổng tra cứu chính thức của Cục Cảnh sát giao thông cần xác thực mức 2, chưa mở dữ liệu
            công khai nên kết quả có thể chậm hơn thực tế vài ngày.
          </Text>
          <Pressable
            testID="official-portal-link"
            accessibilityRole="link"
            onPress={() => {
              Linking.openURL(OFFICIAL_PORTAL_URL).catch(() => {});
            }}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <Ionicon name="globe-outline" size={16} color={Palette.primary} />
            <Text style={styles.linkText}>
              Cổng chính thức của Cục CSGT: {OFFICIAL_PORTAL_DOMAIN}
            </Text>
          </Pressable>
        </View>

        <RegulationNotices updates={REGULATION_UPDATES} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lưu ý</Text>
          <Text testID="info-disclaimer-text" style={styles.paragraph}>
            Phạt Nguội 24/7 là ứng dụng độc lập, không phải ứng dụng chính thức của Cục Cảnh sát
            giao thông hay Bộ Công an. Kết quả chỉ mang tính tham khảo, không thay thế thông báo xử
            phạt của cơ quan có thẩm quyền; khi phát hiện vi phạm, chủ xe nên liên hệ đơn vị ghi
            nhận để được hướng dẫn nộp phạt đúng quy định.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quyền riêng tư</Text>
          <Text testID="info-privacy-text" style={styles.paragraph}>
            Ứng dụng chỉ gửi biển số và loại phương tiện bạn nhập tới máy chủ để tra cứu, không cần
            tài khoản. Kết quả lưu tạm trên máy chủ tối đa 24 giờ và trên máy bạn tối đa 7 ngày để
            xem khi mất mạng.
          </Text>
          <Pressable
            testID="privacy-link"
            accessibilityRole="link"
            onPress={() => router.push('/privacy')}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <Ionicon name="shield-checkmark-outline" size={18} color={Palette.primary} />
            <Text style={styles.linkText}>Đọc chính sách quyền riêng tư</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Dữ liệu công khai · Máy chủ lưu kết quả tối đa 24 giờ · Dùng được 24/7
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 22,
    padding: Spacing.five,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  appName: {
    color: Palette.onPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  appMeta: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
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
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '800',
    color: Palette.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 23,
    color: Palette.ink,
    fontWeight: '500',
  },
  paragraph: {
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
    fontSize: 16,
    fontWeight: '700',
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  footer: {
    color: Palette.onPrimary,
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
  },
});
