import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const safety = readFileSync(path.join(root, 'store/play-data-safety.md'), 'utf8');
const privacy = readFileSync(path.join(root, 'src/app/privacy.tsx'), 'utf8');
const checklist = readFileSync(path.join(root, 'store/play-release-checklist.md'), 'utf8');
const info = readFileSync(path.join(root, 'src/app/(tabs)/info.tsx'), 'utf8');
const listing = readFileSync(path.join(root, 'store/play-listing-vi.md'), 'utf8');
const screenshotScript = readFileSync(path.join(root, 'scripts/capture-screenshots.mjs'), 'utf8');
const appConfig = JSON.parse(readFileSync(path.join(root, 'app.json'), 'utf8')) as {
  expo?: { version?: unknown };
};
const appVersion = String(appConfig.expo?.version ?? '');

describe('Play Data safety documentation', () => {
  it('declares only licence plate and vehicle type as collected/shared for app functionality', () => {
    expect(safety).toContain('Personal info → Other info');
    expect(safety).toContain('App functionality');
    expect(safety).toContain('vnetraffic.org');
    expect(safety).toContain('Encrypted in transit');
    expect(safety).toContain('Do **not** declare');
    expect(safety).not.toMatch(/example\.com/);
  });

  it('shows a quick summary card consistent with Data safety answers', () => {
    expect(privacy).toContain('Tóm tắt nhanh');
    expect(privacy).toContain('Chỉ xử lý biển số và loại phương tiện bạn nhập');
    expect(privacy).toContain('Không quảng cáo, không theo dõi, không bán dữ liệu');
    expect(privacy).toContain(
      'Máy chủ giữ kết quả 10 phút, bản dự phòng tối đa 24 giờ; điện thoại giữ kết quả gần nhất tối đa 7 ngày',
    );
  });

  it('matches privacy policy sections on sharing, retention and no advertising', () => {
    expect(privacy).toContain('nhà phát triển độc lập Viley');
    expect(privacy).toContain('20/12/2026');
    expect(privacy).toContain('vnetraffic.org');
    expect(privacy).toContain('10 phút');
    expect(privacy).toContain('24 giờ');
    expect(privacy).toContain('7 ngày');
    expect(privacy).toContain('không dùng dữ liệu cho quảng cáo');
    expect(privacy).toContain('doanquochieu2104@gmail.com');
  });

  it('tracks the current app version in release docs', () => {
    expect(safety).toContain(`Phạt Nguội 24/7 (${appVersion})`);
    expect(checklist).toContain(`Phạt Nguội 24/7 ${appVersion}`);
  });

  it('keeps retention and accuracy wording consistent across app, listing and screenshots', () => {
    expect(info).not.toMatch(/không lưu lịch sử tra cứu/i);
    expect(listing).not.toMatch(/không lưu lịch sử tra cứu/i);
    expect(screenshotScript).not.toMatch(/Không lưu lịch sử tra cứu/i);
    expect(screenshotScript).not.toMatch(/Hiển thị đầy đủ/i);
    expect(info).toContain('24 giờ');
    expect(info).toContain('7 ngày');
    expect(info).toContain('biển số và loại phương tiện');
    expect(listing).toContain('24 giờ');
    expect(listing).toContain('7 ngày');
    expect(listing).toContain('biển số và loại phương tiện');
    expect(privacy).toContain(
      'gửi biển số và loại phương tiện tới nguồn dữ liệu công khai vnetraffic.org',
    );
  });

  it('keeps independent-app disclaimers and official links', () => {
    expect(info).toContain('không phải ứng dụng chính thức của Cục Cảnh sát');
    expect(listing).toContain('không phải ứng dụng chính thức của Cục Cảnh sát');
    expect(listing).not.toContain('KHÔNG phải ứng dụng chính thức');
    expect(listing).toContain('https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi');
    expect(screenshotScript).toContain('không phải ứng dụng của Cục CSGT');
    expect(screenshotScript).toContain('csgt.bocongan.gov.vn');
  });
});
