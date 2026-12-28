import { expect, test, type Locator } from '@playwright/test';

import {
  DATA_AS_OF_LABEL,
  EMPTY_PLATE,
  FOUND_PLATE,
  LOOKUP_FIXTURES,
  MOTO_PLATE,
  mockLookupApi,
  openApp,
} from './fixtures';

async function expectReadableText(locator: Locator): Promise<void> {
  const metrics = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      fontSize: Number.parseFloat(style.fontSize),
      lineHeight: Number.parseFloat(style.lineHeight),
    };
  });
  const label = await locator.innerText();
  expect(metrics.fontSize, `cỡ chữ "${label}"`).toBeGreaterThanOrEqual(14);
  expect(metrics.lineHeight, `giãn dòng "${label}"`).toBeGreaterThanOrEqual(19);
}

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

  test('thẻ vi phạm đủ thời gian, hành vi, địa điểm và Chi tiết, không lặp nguồn', async ({
    page,
  }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);

    const card = page.getByTestId('violation-card-vfix1');
    await expect(card).toBeVisible();
    await expect(card).toContainText('Từ 12/07 đến 15/09/2026');
    await expect(card).toContainText('Điều khiển xe rẽ trái tại nơi có biển báo cấm rẽ trái');
    await expect(card).toContainText('Trên địa bàn tỉnh Lâm Đồng');
    await expect(card.getByText('Chi tiết', { exact: true })).toBeVisible();
    await expect(card).not.toContainText('Chi tiết kỳ công bố');
  });

  test('chữ phụ và trạng thái màn kết quả đủ lớn, dễ đọc', async ({ page }) => {
    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
    await expect(page.getByTestId('violation-card-vfix1')).toBeVisible();

    await expectReadableText(page.getByTestId('result-data-as-of'));
    await expectReadableText(page.getByTestId('result-sources'));

    const card = page.getByTestId('violation-card-vfix1');
    await expectReadableText(card.getByText('Từ 12/07 đến 15/09/2026'));
    await expectReadableText(card.getByText('Trên địa bàn tỉnh Lâm Đồng'));
    await expectReadableText(card.getByText('Chi tiết', { exact: true }));
  });

  test('chữ trạng thái đang tải đủ lớn', async ({ page }) => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/api/lookup*', async (route) => {
      await gate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(LOOKUP_FIXTURES[`${FOUND_PLATE}:car`]),
      });
    });

    try {
      await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);
      const loading = page.getByTestId('result-loading');
      await expect(loading).toBeVisible();
      await expectReadableText(loading.getByText('Đang tra cứu dữ liệu...'));
    } finally {
      release?.();
    }
  });

  test('chữ cảnh báo bản lưu đủ lớn và giữ nguyên lời nhắn', async ({ page }) => {
    const base = LOOKUP_FIXTURES[`${FOUND_PLATE}:car`];
    await page.route('**/api/lookup*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...base, stale: true, staleReason: 'upstream' }),
      }),
    );

    await openApp(page, `/result?plate=${FOUND_PLATE}&type=car`);

    const stale = page.getByTestId('result-stale');
    const message = 'Nguồn dữ liệu đang bận, đang hiển thị bản lưu gần nhất.';
    await expect(stale).toBeVisible();
    await expect(stale).toContainText(message);
    await expectReadableText(stale.getByText(message));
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
