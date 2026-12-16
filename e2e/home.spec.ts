import { expect, test } from '@playwright/test';

import { FOUND_PLATE, mockLookupApi, openApp } from './fixtures';

test.describe('Trang chủ', () => {
  test.beforeEach(async ({ page }) => {
    await mockLookupApi(page);
    await openApp(page);
  });

  test('hiển thị tiêu đề và form tra cứu', async ({ page }) => {
    await expect(page.getByTestId('screen-home')).toBeVisible();
    await expect(page.getByText('Tra cứu phạt nguội miễn phí')).toBeVisible();
    await expect(page.getByTestId('plate-input')).toBeVisible();
    await expect(page.getByTestId('lookup-button')).toBeVisible();
    await expect(page.getByTestId('home-official-link')).toContainText('csgt.bocongan.gov.vn');
    await expect(page.getByText('không phải ứng dụng của Cục CSGT')).toBeVisible();
  });

  test('hiển thị ngày giờ hiện tại', async ({ page }) => {
    await expect(page.getByTestId('local-clock').filter({ visible: true }).first()).toHaveText(
      /^Bây giờ: .*\d{2}\/\d{2}\/\d{4} · \d{2}:\d{2}$/,
    );
  });

  test('báo lỗi khi biển số để trống', async ({ page }) => {
    await page.getByTestId('lookup-button').click();

    await expect(page.getByTestId('plate-error')).toHaveText(
      'Biển số chưa hợp lệ. Ví dụ đúng: 29A12345',
    );
    await expect(page.getByTestId('screen-home')).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test('báo lỗi khi biển số sai định dạng', async ({ page }) => {
    await page.getByTestId('plate-input').fill('XYZ');
    await page.getByTestId('lookup-button').click();

    await expect(page.getByTestId('plate-error')).toBeVisible();
    await expect(page.getByTestId('screen-home')).toBeVisible();
  });

  test('biển số mẫu được điền vào ô nhập', async ({ page }) => {
    await page.getByTestId('demo-plate').click();

    await expect(page.getByTestId('plate-input')).toHaveValue(FOUND_PLATE);
  });

  test('gõ chữ thường tự chuyển thành in hoa như biển số thật', async ({ page }) => {
    await page.getByTestId('plate-input').fill('61a-002.72');

    await expect(page.getByTestId('plate-input')).toHaveValue('61A-002.72');
  });

  test('gõ biển số hợp lệ sẽ chuyển sang trang kết quả', async ({ page }) => {
    await page.getByTestId('plate-input').fill('49a89074');
    await page.getByTestId('lookup-button').click();

    await expect(page.getByTestId('screen-result')).toBeVisible();
    await expect(page).toHaveURL(/\/result\?/);
  });
});
