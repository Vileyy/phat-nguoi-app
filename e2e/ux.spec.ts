import { expect, test, type Page } from '@playwright/test';

import { FOUND_PLATE, mockLookupApi, openApp } from './fixtures';

/** Ngưỡng tối thiểu cho người lớn tuổi: chữ đọc được, nút bấm không trượt. */
const MIN_FONT_SIZE = 13;
const MIN_TARGET_SIZE = 44;

type Problems = { screen: string; issues: string[] };

async function auditScreen(page: Page, screen: string): Promise<Problems> {
  const issues = await page.evaluate(
    ({ minFont, minTarget }) => {
      const found: string[] = [];
      const isVisible = (element: Element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          style.visibility !== 'hidden' &&
          style.opacity !== '0'
        );
      };

      for (const element of document.querySelectorAll('div, span, p, input, textarea')) {
        if (!isVisible(element)) {
          continue;
        }
        const ownText = Array.from(element.childNodes)
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent?.trim() ?? '')
          .join(' ');
        if (!ownText) {
          continue;
        }
        const size = Number.parseFloat(getComputedStyle(element).fontSize);
        if (size < minFont) {
          found.push(`chữ ${size}px: "${ownText.slice(0, 40)}"`);
        }
      }

      for (const element of document.querySelectorAll(
        '[role="button"], [role="tab"], [role="link"], input, a',
      )) {
        if (!isVisible(element)) {
          continue;
        }
        const rect = element.getBoundingClientRect();
        // Bo góc + tỉ lệ điểm ảnh có thể trả 43.99 cho hộp 44px.
        if (rect.height < minTarget - 0.5 || rect.width < minTarget - 0.5) {
          const id =
            element.getAttribute('data-testid') ?? element.textContent?.trim().slice(0, 30);
          found.push(
            `nút ${Math.round(rect.width)}x${Math.round(rect.height)} < ${minTarget}: ${id}`,
          );
        }
      }

      return found;
    },
    { minFont: MIN_FONT_SIZE, minTarget: MIN_TARGET_SIZE },
  );

  return { screen, issues };
}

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

    const failures = screens.filter((screen) => screen.issues.length > 0);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  });

  test('không tràn ngang trên màn hình hẹp 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });

    for (const path of ['/', '/fines', '/info']) {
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
