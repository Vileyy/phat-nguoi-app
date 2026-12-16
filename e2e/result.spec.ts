import { expect, test } from '@playwright/test';

import {
  DATA_AS_OF_LABEL,
  EMPTY_PLATE,
  FOUND_PLATE,
  MOTO_PLATE,
  mockLookupApi,
  openApp,
} from './fixtures';

test.describe('Trang kết quả tra cứu', () => {
  test.beforeEach(async ({ page }) => {
    await mockLookupApi(page);
  });

  test('hiển thị 2 vi phạm thật của biển số mẫu', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);

    await expect(page.getByTestId('screen-result')).toBeVisible();
    await expect(page.getByTestId('result-plate')).toHaveText('49A-890.74');
    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();
    await expect(page.getByTestId('violation-card-vfix2')).toBeVisible();
    await expect(page.getByTestId('result-data-as-of')).toContainText(DATA_AS_OF_LABEL);
    await expect(page.getByTestId('result-sources')).toContainText('Lâm Đồng');
    await expect(page.getByTestId('result-official-link')).toContainText('csgt.bocongan.gov.vn');
  });

  test('hiển thị trạng thái trống với biển số không có vi phạm', async ({ page }) => {
    await openApp(page, `/result?plate=${EMPTY_PLATE}&type=car`);

    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('result-count')).toHaveText('Không tìm thấy vi phạm');
    await expect(page.getByTestId('empty-state').getByText('Không tìm thấy vi phạm')).toBeVisible();
  });

  test('nút thử biển số mẫu chuyển sang kết quả có vi phạm', async ({ page }) => {
    await openApp(page, `/result?plate=${EMPTY_PLATE}&type=car`);
    await expect(page.getByTestId('empty-state')).toBeVisible();

    await page.getByTestId('empty-demo-button').click();

    await expect(page.getByTestId('screen-result')).toBeVisible();
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();
  });

  test('tra cứu xe máy trả về đúng loại phương tiện', async ({ page }) => {
    await openApp(page, `/result?plate=${MOTO_PLATE}&type=motorbike`);

    await expect(page.getByTestId('result-count')).toHaveText('1 vi phạm được ghi nhận');
    await expect(page.getByText('Xe máy', { exact: true })).toBeVisible();
    await expect(page.getByTestId('violation-card-vmoto1')).toBeVisible();
  });

  test('hiển thị lỗi và cho phép thử lại khi nguồn dữ liệu lỗi', async ({ page }) => {
    let failedOnce = false;
    await page.route('**/api/lookup*', async (route) => {
      if (!failedOnce) {
        failedOnce = true;
        await route.fulfill({
          status: 502,
          contentType: 'application/json',
          body: JSON.stringify({
            error: 'upstream_unavailable',
            message: 'Nguồn dữ liệu đang bận. Vui lòng thử lại sau ít phút.',
          }),
        });
        return;
      }
      await route.fallback();
    });

    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);

    await expect(page.getByTestId('result-error')).toBeVisible();
    await expect(page.getByText('Không kết nối được nguồn dữ liệu')).toBeVisible();

    await page.getByTestId('result-retry').click();

    await expect(page.getByTestId('result-count')).toHaveText('2 vi phạm được ghi nhận');
    await expect(page.getByTestId('result-error')).toBeHidden();
  });

  test('link lặp query param vẫn hiển thị kết quả, không trắng màn hình', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&plate=${EMPTY_PLATE}&type=car`);

    await expect(page.getByTestId('result-plate')).toHaveText('49A-890.74');
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();
    await expect(page.getByTestId('result-invalid')).toHaveCount(0);
  });

  test('thiếu biển số thì nhắc nhập lại, không báo lỗi kết nối', async ({ page }) => {
    await openApp(page, '/result');

    await expect(page.getByTestId('result-invalid')).toBeVisible();
    await expect(page.getByTestId('result-invalid')).toContainText('Chưa có biển số hợp lệ');
    await expect(page.getByTestId('result-error')).toHaveCount(0);
  });
});
