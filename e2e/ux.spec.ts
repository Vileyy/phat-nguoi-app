import { expect, test } from '@playwright/test';

import { FOUND_PLATE, auditScreen, mockLookupApi, openApp, type Problems } from './fixtures';

test.describe('Chất lượng hiển thị cho người lớn tuổi', () => {
  test.beforeEach(async ({ page }) => {
    await mockLookupApi(page);
  });

  test('mọi màn hình đều có chữ đủ lớn và nút bấm đủ to', async ({ page }) => {
    const screens: Problems[] = [];

    await openApp(page, '/');
    await page.getByTestId('screen-home').waitFor();
    screens.push(await auditScreen(page, 'trang chủ'));

    await page.getByTestId('plate-input').fill(FOUND_PLATE);
    await page.getByTestId('lookup-button').click();
    await page.getByTestId('screen-result').waitFor();
    screens.push(await auditScreen(page, 'kết quả'));

    await page.getByTestId('violation-card-vfix1').click();
    await page.getByTestId('screen-detail').waitFor();
    screens.push(await auditScreen(page, 'chi tiết'));

    await page.goto('/fines');
    await page.waitForFunction(() =>
      Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
    );
    await page.getByTestId('screen-fines').waitFor();
    screens.push(await auditScreen(page, 'mức phạt'));

    await page.goto('/info');
    await page.waitForFunction(() =>
      Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
    );
    await page.getByTestId('screen-info').waitFor();
    screens.push(await auditScreen(page, 'thông tin'));

    await page.goto('/privacy');
    await page.waitForFunction(() =>
      Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
    );
    await page.getByTestId('screen-privacy').waitFor();
    screens.push(await auditScreen(page, 'chính sách quyền riêng tư'));

    const failures = screens.filter((screen) => screen.issues.length > 0);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  });

  test('không tràn ngang trên màn hình hẹp 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });

    for (const path of ['/', '/fines', '/info', '/privacy']) {
      await page.goto(path);
      await page.waitForFunction(() =>
        Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `tràn ngang ở ${path}`).toBeLessThanOrEqual(0);
    }
  });

  test('nút tra cứu và ô nhập biển số dùng được bằng một tay', async ({ page }) => {
    await openApp(page, '/');

    const input = await page.getByTestId('plate-input').boundingBox();
    const button = await page.getByTestId('lookup-button').boundingBox();

    expect(input?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(button?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(button?.width ?? 0).toBeGreaterThanOrEqual(200);
  });
});
