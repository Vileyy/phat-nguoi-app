import { expect, test } from '@playwright/test';

import { openApp, visible } from './fixtures';

test.describe('Điều hướng tab', () => {
  test('chuyển sang tab Mức phạt và đổi loại phương tiện', async ({ page }) => {
    await openApp(page);
    await page.getByTestId('tab-fines').click();

    await expect(page.getByTestId('screen-fines')).toBeVisible();
    await expect(page.getByText('Mức phạt phổ biến')).toBeVisible();
    await expect(page.getByTestId('fines-decree-link')).toContainText('vanban.chinhphu.vn');
    await expect(
      page.getByText('Không chấp hành hiệu lệnh của đèn tín hiệu giao thông'),
    ).toBeVisible();

    await page.getByTestId('fines-motorbike').click();

    await expect(page.getByText('Không đội mũ bảo hiểm khi điều khiển xe mô tô')).toBeVisible();
  });

  test('chuyển sang tab Thông tin và quay lại Trang chủ', async ({ page }) => {
    await openApp(page);
    await visible(page, 'tab-info').click();

    await expect(page.getByTestId('screen-info')).toBeVisible();
    await expect(
      page.getByTestId('screen-info').getByText('Phạt Nguội 24/7', { exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId('official-portal-link')).toContainText('csgt.bocongan.gov.vn');

    await visible(page, 'tab-home').click();

    await expect(page.getByTestId('screen-home')).toBeVisible();
    await expect(page.getByTestId('plate-input')).toBeVisible();
  });

  test('giữ biển số đang nhập khi chuyển tab rồi quay lại', async ({ page }) => {
    await openApp(page);
    await page.getByTestId('plate-input').fill('49A89074');

    await page.getByTestId('tab-fines').click();
    await expect(page.getByTestId('screen-fines')).toBeVisible();

    await visible(page, 'tab-home').click();
    await expect(page.getByTestId('screen-home')).toBeVisible();
    await expect(page.getByTestId('plate-input')).toHaveValue('49A89074');
  });

  test('bấm tab từ màn hình kết quả quay về đúng tab, không mất trạng thái', async ({ page }) => {
    await openApp(page);
    await page.getByTestId('plate-input').fill('49A89074');
    await page.getByTestId('lookup-button').click();
    await expect(page.getByTestId('screen-result')).toBeVisible();

    await visible(page, 'tab-fines').click();
    await expect(page.getByTestId('screen-fines')).toBeVisible();

    await visible(page, 'tab-home').click();
    await expect(page.getByTestId('screen-home')).toBeVisible();
    await expect(page.getByTestId('plate-input')).toHaveValue('49A89074');
  });
});
