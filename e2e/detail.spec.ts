import { expect, test } from '@playwright/test';

import { FOUND_PLATE, LOOKUP_FIXTURES, MOTO_PLATE, mockLookupApi, openApp } from './fixtures';

test.describe('Chi tiết vi phạm', () => {
  test.beforeEach(async ({ page }) => {
    await mockLookupApi(page);
  });

  test('mở chi tiết từ danh sách kết quả', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();

    await page.getByTestId('violation-card-vfix1').click();

    await expect(page.getByTestId('screen-detail')).toBeVisible();
    await expect(page.getByTestId('screen-detail')).toContainText('Chi tiết kỳ công bố');
    await expect(page.getByTestId('detail-behavior')).toContainText('rẽ trái');
    await expect(page.getByTestId('detail-location')).toContainText('Lâm Đồng');
    await expect(page.getByTestId('detail-detector')).toContainText('Phòng CSGT');
    await expect(page.getByTestId('detail-hotline')).toContainText('0772 208 686');
    await expect(page.getByTestId('detail-source')).toBeVisible();
    await expect(page.getByTestId('detail-official-link')).toContainText('csgt.bocongan.gov.vn');
  });

  test('nút gọi hotline rõ ràng và mở dialer với số đã bỏ khoảng trắng', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await page.getByTestId('violation-card-vfix1').click();
    await expect(page.getByTestId('screen-detail')).toBeVisible();

    const call = page.getByTestId('detail-call');
    await expect(call).toBeVisible();
    await expect(call).toContainText('Gọi 0772 208 686');
    await expect(page.getByRole('button', { name: 'Gọi 0772 208 686' })).toBeVisible();
    const box = await call.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(200);
    await expect(page.getByTestId('detail-hotline')).toContainText('0772 208 686');
    await expect(page.getByText('Số tiếp nhận phản ánh, có Zalo')).toBeVisible();

    const telRequest = page.waitForEvent('request', (request) => request.url().startsWith('tel:'));
    await call.click();
    expect((await telRequest).url()).toBe('tel:0772208686');
  });

  test('không có hotline thì không hiện nút gọi, thông tin khác giữ nguyên', async ({ page }) => {
    const base = LOOKUP_FIXTURES[`${FOUND_PLATE}:car`];
    const withoutHotline = {
      ...base,
      violations: [{ ...base.violations[0], hotline: '', hotlineNote: '' }],
    };
    await page.route('**/api/lookup*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(withoutHotline),
      }),
    );

    await openApp(page, `/detail?plate=${FOUND_PLATE}&type=car&id=vfix1`);

    await expect(page.getByTestId('screen-detail')).toBeVisible();
    await expect(page.getByTestId('detail-hotline')).toHaveCount(0);
    await expect(page.getByTestId('detail-call')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Gọi/ })).toHaveCount(0);
    await expect(page.getByTestId('detail-behavior')).toContainText('rẽ trái');
    await expect(page.getByTestId('detail-location')).toContainText('Lâm Đồng');
    await expect(page.getByTestId('detail-detector')).toContainText('Phòng CSGT');
    await expect(page.getByTestId('detail-resolution')).toContainText('Phòng CSGT');
    await expect(page.getByTestId('detail-address')).toContainText('Số 53 Hùng Vương');
  });

  test('nút quay lại trở về danh sách kết quả', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await page.getByTestId('violation-card-vfix2').click();
    await expect(page.getByTestId('screen-detail')).toBeVisible();

    await page.getByTestId('detail-back-to-result').click();

    await expect(page.getByTestId('screen-result')).toBeVisible();
    await expect(page.getByTestId('violation-card-vfix2')).toBeVisible();
  });

  test('mở trực tiếp bằng URL vẫn hiển thị đúng dữ liệu', async ({ page }) => {
    await openApp(page, `/detail?plate=${MOTO_PLATE}&type=motorbike&id=vmoto1`);

    await expect(page.getByTestId('screen-detail')).toBeVisible();
    await expect(page.getByTestId('detail-behavior')).toContainText('mũ bảo hiểm');
    await expect(page.getByTestId('detail-time')).toContainText('12/07');
  });

  test('id không tồn tại hiển thị thông báo không tải được và quay về tra cứu', async ({
    page,
  }) => {
    await openApp(page, `/detail?plate=${FOUND_PLATE}&type=car&id=khong-ton-tai`);

    await expect(page.getByTestId('detail-missing')).toBeVisible();
    await expect(page.getByTestId('detail-missing')).toContainText('Dữ liệu có thể đã thay đổi');

    await page.getByTestId('detail-back-to-lookup').click();

    await expect(page.getByTestId('screen-home')).toBeVisible();
  });

  test('link thiếu mã vi phạm báo không tải được thay vì quay mãi', async ({ page }) => {
    await openApp(page, `/detail?plate=${FOUND_PLATE}&type=car`);

    await expect(page.getByTestId('detail-missing')).toBeVisible();
    await expect(page.getByTestId('detail-missing')).toContainText('Liên kết không có đủ');
    await expect(page.getByTestId('detail-retry')).toHaveCount(0);

    await page.getByTestId('detail-back-to-lookup').click();

    await expect(page.getByTestId('screen-home')).toBeVisible();
  });

  test('tải chi tiết lỗi hiển thị nút thử lại và quay về trang tra cứu', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/lookup*', async (route) => {
      calls += 1;
      if (calls === 1) {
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

    await openApp(page, `/detail?plate=${FOUND_PLATE}&type=car&id=vfix1`);

    await expect(page.getByTestId('detail-missing')).toBeVisible();
    await expect(page.getByTestId('detail-missing')).toContainText('mất kết nối');
    const retry = page.getByTestId('detail-retry');
    const back = page.getByTestId('detail-back-to-lookup');
    await expect(retry).toBeVisible();
    await expect(back).toBeVisible();
    expect((await retry.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect((await back.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);

    await retry.click();

    await expect(page.getByTestId('screen-detail')).toBeVisible();
    await expect(page.getByTestId('detail-behavior')).toContainText('rẽ trái');
    expect(calls).toBe(2);
  });

  test('nút về trang tra cứu trên màn lỗi đưa về trang chủ', async ({ page }) => {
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

    await openApp(page, `/detail?plate=${FOUND_PLATE}&type=car&id=vfix1`);
    await expect(page.getByTestId('detail-missing')).toBeVisible();

    await page.getByTestId('detail-back-to-lookup').click();

    await expect(page.getByTestId('screen-home')).toBeVisible();
  });

  test('mở chi tiết dùng lại kết quả đã tải, không gọi API lần hai', async ({ page }) => {
    let calls = 0;
    page.on('request', (request) => {
      if (request.url().includes('/api/lookup')) {
        calls += 1;
      }
    });

    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await page.getByTestId('violation-card-vfix1').click();

    await expect(page.getByTestId('screen-detail')).toBeVisible();
    await expect(page.getByTestId('detail-behavior')).toContainText('rẽ trái');
    expect(calls).toBe(1);
  });
});
