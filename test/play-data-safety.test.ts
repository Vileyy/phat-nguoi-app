import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const safety = readFileSync(path.join(root, 'store/play-data-safety.md'), 'utf8');
const privacy = readFileSync(path.join(root, 'src/app/privacy.tsx'), 'utf8');

describe('Play Data safety documentation', () => {
  it('declares only licence plate and vehicle type as collected/shared for app functionality', () => {
    expect(safety).toContain('Personal info → Other info');
    expect(safety).toContain('App functionality');
    expect(safety).toContain('vnetraffic.org');
    expect(safety).toContain('Encrypted in transit');
    expect(safety).toContain('Do **not** declare');
    expect(safety).not.toMatch(/example\.com/);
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
});
