import { expect, test, type Page } from '@playwright/test';

import { FOUND_PLATE, auditScreen, mockLookupApi, openApp, visible } from './fixtures';

/** Khớp với `MaxContentWidth` trong src/constants/theme.ts. */
const MAX_CONTENT_WIDTH = 520;

const VIEWPORTS = [
  { name: 'điện thoại nhỏ 320×640', width: 320, height: 640 },
  { name: 'máy tính bảng 768×1024', width: 768, height: 1024 },
];

type ScreenCase = {
  name: string;
  path: string;
  screenId: string;
  /** Phần tử chính phải hiển thị trước khi kiểm tra. */
  keyIds: string[];
};

const SCREENS: ScreenCase[] = [
  {
    name: 'trang chủ',
    path: '/',
    screenId: 'screen-home',
    keyIds: ['home-title', 'plate-input', 'lookup-button', 'home-official-link'],
  },
  {
    name: 'kết quả',
    path: `/result?plate=${FOUND_PLATE}&type=car`,
    screenId: 'screen-result',
    keyIds: ['result-plate', 'violation-card-vfix1', 'result-official-link'],
  },
  {
    name: 'chi tiết',
    path: `/detail?plate=${FOUND_PLATE}&type=car&id=vfix1`,
    screenId: 'screen-detail',
    keyIds: ['detail-behavior', 'detail-hotline', 'detail-back-to-result'],
  },
  {
    name: 'mức phạt',
    path: '/fines',
    screenId: 'screen-fines',
    keyIds: ['fines-car', 'fines-decree-link'],
  },
  {
    name: 'thông tin',
    path: '/info',
    screenId: 'screen-info',
    keyIds: ['official-portal-link', 'privacy-link'],
  },
  {
    name: 'quyền riêng tư',
    path: '/privacy',
    screenId: 'screen-privacy',
    keyIds: ['privacy-official-link', 'privacy-email'],
  },
];

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/** Chữ đang hiển thị bị cắt ngang vì khung hẹp hơn nội dung. */
async function clippedText(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    for (const element of document.querySelectorAll('div, span, p')) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (
        rect.width === 0 ||
        rect.height === 0 ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue;
      }
      const ownText = Array.from(element.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent?.trim() ?? '')
        .join(' ');
      if (!ownText) {
        continue;
      }
      if (element.scrollWidth > element.clientWidth + 1 && style.overflowX !== 'visible') {
        found.push(`"${ownText.slice(0, 40)}": ${element.scrollWidth} > ${element.clientWidth}`);
      }
    }
    return found;
  });
}

/** Phần tử đang hiển thị nhưng vượt ra ngoài mép trái/phải của khung nhìn. */
async function elementsOutsideViewport(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    const width = document.documentElement.clientWidth;
    for (const element of document.querySelectorAll('div, span, p, input, textarea')) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (
        rect.width === 0 ||
        rect.height === 0 ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue;
      }
      if (rect.left < -0.5 || rect.right > width + 0.5) {
        const id = element.getAttribute('data-testid') ?? element.textContent?.trim().slice(0, 30);
        found.push(
          `${id}: trái ${Math.round(rect.left)}, phải ${Math.round(rect.right)} / rộng ${width}`,
        );
      }
    }
    return found;
  });
}

test.describe('Bố cục responsive trên màn hình nhỏ và máy tính bảng', () => {
  test.beforeEach(async ({ page }) => {
    await mockLookupApi(page);
  });

  for (const viewport of VIEWPORTS) {
    test(`${viewport.name}: đủ 6 màn hình, không tràn ngang, nút đủ to`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      for (const screen of SCREENS) {
        await openApp(page, screen.path);
        await expect(visible(page, screen.screenId)).toBeVisible();
        for (const keyId of screen.keyIds) {
          await expect(visible(page, keyId), `${screen.name}: thiếu ${keyId}`).toBeVisible();
        }

        expect(
          await horizontalOverflow(page),
          `tràn ngang ở ${screen.name} (${viewport.name})`,
        ).toBeLessThanOrEqual(0);
        expect(
          await elementsOutsideViewport(page),
          `phần tử vượt khung ở ${screen.name} (${viewport.name})`,
        ).toEqual([]);
        expect(await clippedText(page), `chữ bị cắt ở ${screen.name} (${viewport.name})`).toEqual(
          [],
        );

        const audit = await auditScreen(page, screen.name);
        expect(audit.issues, JSON.stringify(audit, null, 2)).toEqual([]);

        if (viewport.width > MAX_CONTENT_WIDTH) {
          const box = await visible(page, 'screen-motion').boundingBox();
          expect(box, `${screen.name}: không đo được khung nội dung`).not.toBeNull();
          if (box) {
            expect(box.width, `${screen.name}: rộng hơn MaxContentWidth`).toBeLessThanOrEqual(
              MAX_CONTENT_WIDTH + 0.5,
            );
            const center = box.x + box.width / 2;
            expect(
              Math.abs(center - viewport.width / 2),
              `${screen.name}: nội dung không căn giữa`,
            ).toBeLessThanOrEqual(1);
          }
        }
      }
    });
  }
});
