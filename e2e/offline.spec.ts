import { expect, test } from '@playwright/test';

import { FOUND_PLATE, mockLookupApi, openApp } from './fixtures';

test.describe('Tra cứu khi mất mạng', () => {
  test('hiển thị bản lưu gần nhất thay vì màn hình lỗi', async ({ page }) => {
    await mockLookupApi(page);
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');

    // Mất mạng thật: chặn hẳn request rồi tải lại trang; bản lưu trên máy vẫn còn.
    await page.unroute('**/api/lookup*');
    await page.route('**/api/lookup*', (route) => route.abort('failed'));

    await page.reload();
    await page.waitForFunction(() =>
      Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
    );

    await expect(page.getByTestId('result-stale')).toBeVisible();
    await expect(page.getByTestId('result-stale')).toContainText('Không có kết nối mạng');
    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();
    await expect(page.getByTestId('result-error')).toHaveCount(0);
  });

  test('báo nguồn dữ liệu đang bận khi máy chủ lỗi nhưng có bản lưu', async ({ page }) => {
    await mockLookupApi(page);
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');

    await page.unroute('**/api/lookup*');
    await page.route('**/api/lookup*', (route) =>
      route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'upstream_unavailable',
          message: 'Nguồn dữ liệu đang bận. Vui lòng thử lại sau ít phút.',
        }),
      }),
    );

    await page.reload();
    await page.waitForFunction(() =>
      Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
    );

    const stale = page.getByTestId('result-stale');
    await expect(stale).toBeVisible();
    await expect(stale).toContainText('Nguồn dữ liệu đang bận, đang hiển thị bản lưu gần nhất.');
    await expect(stale).not.toContainText('Không có kết nối mạng');
    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');
  });
});
