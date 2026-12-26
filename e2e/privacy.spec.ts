import { expect, test } from '@playwright/test';

import { openApp, visible } from './fixtures';

test.describe('Chính sách quyền riêng tư', () => {
  test('mở từ màn Thông tin và quay lại được', async ({ page }) => {
    await openApp(page);
    await visible(page, 'tab-info').click();
    await expect(page.getByTestId('screen-info')).toBeVisible();

    await page.getByTestId('privacy-link').click();

    await expect(visible(page, 'screen-privacy')).toBeVisible();
    await expect(page.getByText('Cập nhật lần cuối: 20/12/2026')).toBeVisible();
    await expect(page.getByText(/nhà phát triển độc lập Viley/)).toBeVisible();
    await expect(page.getByText('Dữ liệu chúng tôi xử lý')).toBeVisible();

    await visible(page, 'back-button').click();
    await expect(page.getByTestId('screen-info')).toBeVisible();
  });

  test('truy cập trực tiếp bằng URL công khai /privacy', async ({ page }) => {
    await openApp(page, '/privacy');

    await expect(visible(page, 'screen-privacy')).toBeVisible();
    await expect(page.getByText('Chính sách quyền riêng tư')).toBeVisible();
    await expect(page.getByTestId('privacy-official-link')).toContainText('csgt.bocongan.gov.vn');
  });

  test('tóm tắt nhanh nằm gần đầu trang với ba ý chính', async ({ page }) => {
    await openApp(page, '/privacy');
    const summary = visible(page, 'privacy-summary');
    await expect(summary).toBeVisible();
    await expect(summary.getByText('Tóm tắt nhanh')).toBeVisible();

    const bullets = summary.getByTestId('privacy-summary-bullet');
    await expect(bullets).toHaveCount(3);
    await expect(bullets.nth(0)).toContainText('Chỉ xử lý biển số và loại phương tiện');
    await expect(bullets.nth(1)).toContainText(
      'Không quảng cáo, không theo dõi, không bán dữ liệu',
    );
    await expect(bullets.nth(2)).toContainText('10 phút');
    await expect(bullets.nth(2)).toContainText('24 giờ');
    await expect(bullets.nth(2)).toContainText('7 ngày');

    const summaryTop = (await summary.boundingBox())?.y ?? 0;
    const firstSectionTop =
      (await visible(page, 'screen-privacy').getByText('1. Đơn vị phát triển').boundingBox())?.y ??
      0;
    expect(summaryTop).toBeLessThan(firstSectionTop);
  });

  test('giữ đủ mười mục, email liên hệ, ngày cập nhật và liên kết CSGT', async ({ page }) => {
    await openApp(page, '/privacy');
    const screen = visible(page, 'screen-privacy');
    await expect(screen.getByText('Cập nhật lần cuối: 20/12/2026')).toBeVisible();

    const sections = [
      '1. Đơn vị phát triển',
      '2. Dữ liệu chúng tôi xử lý',
      '3. Mục đích sử dụng',
      '4. Chia sẻ với bên thứ ba',
      '5. Thời gian lưu trữ',
      '6. Bảo mật',
      '7. Quyền của bạn',
      '8. Trẻ em',
      '9. Thay đổi chính sách',
      '10. Liên hệ',
    ];
    for (const title of sections) {
      await expect(screen.getByText(title)).toBeVisible();
    }

    await expect(screen.getByTestId('privacy-email')).toContainText('doanquochieu2104@gmail.com');
    await expect(screen.getByTestId('privacy-official-link')).toContainText('csgt.bocongan.gov.vn');
    for (const id of ['privacy-official-link', 'privacy-email']) {
      expect((await screen.getByTestId(id).boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
    }
  });

  test('chữ nội dung ≥16px và liên kết đủ 48px', async ({ page }) => {
    await openApp(page, '/privacy');
    await expect(visible(page, 'screen-privacy')).toBeVisible();

    const result = await page.evaluate(() => {
      const screen = document.querySelector('[data-testid="screen-privacy"]');
      if (!screen) {
        return { smallText: ['không tìm thấy màn hình'], shortLinks: [] as string[] };
      }
      const smallText: string[] = [];
      for (const element of screen.querySelectorAll('div, span, p, a')) {
        const ownText = Array.from(element.childNodes)
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent?.trim() ?? '')
          .join(' ')
          .trim();
        if (!ownText) {
          continue;
        }
        const size = Number.parseFloat(getComputedStyle(element).fontSize);
        if (size < 16) {
          smallText.push(`${size}px: "${ownText.slice(0, 40)}"`);
        }
      }
      const shortLinks: string[] = [];
      for (const element of screen.querySelectorAll('[role="link"]')) {
        const rect = element.getBoundingClientRect();
        if (rect.height < 47.5) {
          shortLinks.push(`${Math.round(rect.height)}px: ${element.textContent?.trim()}`);
        }
      }
      return { smallText, shortLinks };
    });

    expect(result.smallText).toEqual([]);
    expect(result.shortLinks).toEqual([]);
  });
});
