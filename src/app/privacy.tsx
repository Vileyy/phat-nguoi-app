import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicon } from '@/components/app-icon';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { OFFICIAL_PORTAL_DOMAIN, OFFICIAL_PORTAL_URL } from '@/constants/links';
import { Palette, Spacing } from '@/constants/theme';

const CONTACT_EMAIL = 'doanquochieu2104@gmail.com';

const SUMMARY = [
  'Chỉ xử lý biển số và loại phương tiện bạn nhập để tra cứu.',
  'Không quảng cáo, không theo dõi, không bán dữ liệu.',
  'Máy chủ giữ kết quả 10 phút, bản dự phòng tối đa 24 giờ; điện thoại giữ kết quả gần nhất tối đa 7 ngày.',
];

const SECTIONS = [
  {
    title: '1. Đơn vị phát triển',
    body: 'Phạt Nguội 24/7 do nhà phát triển độc lập Viley xây dựng và vận hành, không phải ứng dụng chính thức của Cục Cảnh sát giao thông hay Bộ Công an. Mọi câu hỏi về dữ liệu, vui lòng gửi email tới địa chỉ ở cuối trang.',
  },
  {
    title: '2. Dữ liệu chúng tôi xử lý',
    body: 'Ứng dụng chỉ xử lý biển số xe và loại phương tiện do bạn tự nhập, để gửi yêu cầu tra cứu tới máy chủ của ứng dụng. Ứng dụng không yêu cầu tài khoản, không thu thập họ tên, số điện thoại, email, vị trí, danh bạ, ảnh hay thông tin thiết bị dùng để nhận dạng bạn.',
  },
  {
    title: '3. Mục đích sử dụng',
    body: 'Biển số chỉ được dùng để tra cứu và hiển thị danh sách vi phạm giao thông cho chính biển số đó. Chúng tôi không dùng dữ liệu cho quảng cáo, không bán và không chia sẻ cho mục đích tiếp thị.',
  },
  {
    title: '4. Chia sẻ với bên thứ ba',
    body: 'Để có kết quả, máy chủ của ứng dụng gửi biển số và loại phương tiện tới nguồn dữ liệu công khai vnetraffic.org. Nhà cung cấp hạ tầng lưu trữ (Expo) có thể ghi log kỹ thuật trong thời gian ngắn để vận hành và chống lạm dụng. Ngoài các trường hợp trên, chúng tôi không chia sẻ dữ liệu, trừ khi có yêu cầu hợp pháp từ cơ quan có thẩm quyền.',
  },
  {
    title: '5. Thời gian lưu trữ',
    body: 'Máy chủ giữ kết quả tra cứu trong bộ nhớ tạm 10 phút và bản dự phòng tối đa 24 giờ. Trên điện thoại, kết quả tra cứu gần nhất được lưu tối đa 7 ngày để bạn xem lại khi mất mạng; dữ liệu này chỉ nằm trên máy bạn và bị xoá khi bạn xoá dữ liệu ứng dụng hoặc gỡ ứng dụng.',
  },
  {
    title: '6. Bảo mật',
    body: 'Dữ liệu giữa ứng dụng và máy chủ được truyền qua kết nối mã hoá HTTPS. Ứng dụng không lưu biển số vào tài khoản hay cơ sở dữ liệu người dùng vì không có chức năng đăng ký, đăng nhập.',
  },
  {
    title: '7. Quyền của bạn',
    body: 'Bạn có thể xoá dữ liệu lưu trên máy bất cứ lúc nào bằng cách xoá dữ liệu ứng dụng trong phần cài đặt của điện thoại. Nếu cần hỏi về dữ liệu đã gửi lên máy chủ, hãy liên hệ qua email bên dưới; chúng tôi sẽ phản hồi trong thời gian sớm nhất.',
  },
  {
    title: '8. Trẻ em',
    body: 'Ứng dụng dành cho người trưởng thành tra cứu phương tiện của mình, không hướng tới trẻ em dưới 13 tuổi và không cố ý thu thập dữ liệu của trẻ em.',
  },
  {
    title: '9. Thay đổi chính sách',
    body: 'Khi cách xử lý dữ liệu thay đổi, chúng tôi sẽ cập nhật trang này và ghi rõ ngày cập nhật ở đầu trang. Phiên bản mới có hiệu lực ngay khi được đăng tải.',
  },
];

export default function PrivacyScreen() {
  return (
    <Screen withNav={false}>
      <TopBar title="Chính sách quyền riêng tư" showBack />

      <View testID="screen-privacy" style={styles.content}>
        <Text style={styles.updated}>Cập nhật lần cuối: 20/12/2026</Text>
        <Text style={styles.intro}>
          Chính sách này giải thích ứng dụng Phạt Nguội 24/7 xử lý những dữ liệu nào, vì sao cần dữ
          liệu đó và bạn có thể kiểm soát ra sao.
        </Text>

        <View testID="privacy-summary" style={styles.summary}>
          <Text style={styles.summaryTitle}>Tóm tắt nhanh</Text>
          {SUMMARY.map((item) => (
            <View key={item} style={styles.summaryRow}>
              <View style={styles.bullet} />
              <Text testID="privacy-summary-bullet" style={styles.summaryText}>
                {item}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nguồn thông tin chính thức</Text>
          <Text style={styles.paragraph}>
            Cổng tra cứu phạt nguội của Cục Cảnh sát giao thông — Bộ Công an:
          </Text>
          <Pressable
            testID="privacy-official-link"
            accessibilityRole="link"
            onPress={() => {
              Linking.openURL(OFFICIAL_PORTAL_URL).catch(() => {});
            }}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <Ionicon name="globe-outline" size={18} color={Palette.primary} />
            <Text style={styles.linkText}>{OFFICIAL_PORTAL_DOMAIN}</Text>
          </Pressable>
        </View>

        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.cardTitle}>{section.title}</Text>
            <Text style={styles.paragraph}>{section.body}</Text>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>10. Liên hệ</Text>
          <Text style={styles.paragraph}>
            Mọi thắc mắc hoặc yêu cầu liên quan đến dữ liệu cá nhân, vui lòng gửi email tới:
          </Text>
          <Pressable
            testID="privacy-email"
            accessibilityRole="link"
            onPress={() => {
              Linking.openURL(`mailto:${CONTACT_EMAIL}`).catch(() => {});
            }}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <Ionicon name="mail-outline" size={18} color={Palette.primary} />
            <Text style={styles.linkText}>{CONTACT_EMAIL}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  updated: {
    color: Palette.onPrimary,
    fontSize: 16,
    fontWeight: '700',
    backgroundColor: 'rgba(4,24,64,0.32)',
    borderRadius: 14,
    padding: Spacing.three,
  },
  intro: {
    color: Palette.onPrimary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  summary: {
    backgroundColor: Palette.sheet,
    borderColor: Palette.line,
    borderWidth: 1,
    borderRadius: 22,
    padding: Spacing.five,
    gap: Spacing.three,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.ink,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 8,
    backgroundColor: Palette.primary,
  },
  summaryText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: Palette.ink,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: 22,
    padding: Spacing.five,
    gap: Spacing.two,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.ink,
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
});
