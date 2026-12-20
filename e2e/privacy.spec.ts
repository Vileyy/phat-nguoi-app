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

  test('màn Thông tin hiển thị ngày giờ hiện tại', async ({ page }) => {
    await openApp(page);
    await visible(page, 'tab-info').click();

    await expect(visible(page, 'local-clock')).toHaveText(
      /^Bây giờ: .*\d{2}\/\d{2}\/\d{4} · \d{2}:\d{2}$/,
    );
  });
});
