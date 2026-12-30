import { expect, test } from '@playwright/test';

import { PENALTY_GROUPS } from '@/data/penalties';

import { openApp, visible } from './fixtures';

const VEHICLES = ['car', 'motorbike', 'electricbike'] as const;
const CAR_BEHAVIORS =
  PENALTY_GROUPS.find((group) => group.vehicle === 'car')?.items.map((item) => item.behavior) ?? [];

test.describe('Bảng mức phạt dễ đọc cho người lớn tuổi', () => {
  test('cỡ chữ số tiền, ghi chú và tab phương tiện đủ lớn', async ({ page }) => {
    await openApp(page, '/fines');
    await expect(visible(page, 'screen-fines')).toBeVisible();

    const amount = await page
      .getByText('18 - 20 triệu', { exact: true })
      .first()
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          fontSize: Number.parseFloat(style.fontSize),
          fontWeight: Number.parseFloat(style.fontWeight),
        };
      });
    expect(amount.fontSize, 'cỡ chữ số tiền').toBeGreaterThanOrEqual(16);
    expect(amount.fontWeight, 'độ đậm số tiền').toBeGreaterThanOrEqual(700);

    const extraSize = await page
      .getByText('Trừ 4 điểm giấy phép lái xe', { exact: true })
      .first()
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
    expect(extraSize, 'cỡ chữ ghi chú').toBeGreaterThanOrEqual(14);

    const tabs = await page.evaluate(
      (vehicles) => {
        return vehicles.map((vehicle) => {
          const tab = document.querySelector(`[data-testid="fines-${vehicle}"]`);
          if (!tab) {
            return { vehicle, height: 0, labelFont: 0 };
          }
          let labelFont = Infinity;
          for (const element of tab.querySelectorAll('*')) {
            const text = Array.from(element.childNodes)
              .filter((node) => node.nodeType === Node.TEXT_NODE)
              .map((node) => node.textContent?.trim() ?? '')
              .join(' ');
            if (text) {
              labelFont = Math.min(
                labelFont,
                Number.parseFloat(getComputedStyle(element).fontSize),
              );
            }
          }
          return { vehicle, height: tab.getBoundingClientRect().height, labelFont };
        });
      },
      [...VEHICLES],
    );

    for (const tab of tabs) {
      expect(tab.height, `${tab.vehicle}: chiều cao tab`).toBeGreaterThanOrEqual(47.5);
      expect(tab.labelFont, `${tab.vehicle}: cỡ chữ nhãn tab`).toBeGreaterThanOrEqual(16);
    }
  });

  test('giữ một cột, không tràn ngang ở 320px và còn đủ testID, liên kết cũ', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openApp(page, '/fines');
    await expect(visible(page, 'screen-fines')).toBeVisible();

    for (const vehicle of VEHICLES) {
      await expect(visible(page, `fines-${vehicle}`)).toBeVisible();
    }
    await expect(visible(page, 'fines-decree-link')).toBeVisible();
    await expect(visible(page, 'fines-decree-link')).toContainText('vanban.chinhphu.vn');
    await expect(page.getByText('Tham khảo Nghị định 168/2024/NĐ-CP').first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'tràn ngang').toBeLessThanOrEqual(0);

    expect(CAR_BEHAVIORS.length).toBeGreaterThan(1);
    const boxes = [];
    for (const behavior of CAR_BEHAVIORS) {
      const box = await page.getByText(behavior, { exact: true }).boundingBox();
      expect(box, `thiếu mục: ${behavior}`).not.toBeNull();
      if (box) {
        boxes.push(box);
      }
    }
    for (let index = 1; index < boxes.length; index += 1) {
      const previous = boxes[index - 1];
      const current = boxes[index];
      expect(current.x, 'các thẻ phải cùng một cột').toBeCloseTo(previous.x, 0);
      expect(current.y, 'các thẻ phải xếp dọc').toBeGreaterThanOrEqual(
        previous.y + previous.height,
      );
    }
  });
});
