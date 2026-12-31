import { readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { openApp, visible } from './fixtures';

const appConfig = JSON.parse(readFileSync(path.join(__dirname, '..', 'app.json'), 'utf8')) as {
  expo?: { version?: string };
};
const appVersion = appConfig.expo?.version ?? '';

function sentenceCount(text: string): number {
  return (text.match(/[.!?](?=\s|$)/g) ?? []).length;
}

test.describe('Màn Thông tin ứng dụng', () => {
  test('copy ngắn gọn, giữ đủ tuyên bố pháp lý và liên kết bắt buộc', async ({ page }) => {
    await openApp(page, '/info');
    const info = visible(page, 'screen-info');
    await expect(info).toBeVisible();

    await expect(info.getByText('Phạt Nguội 24/7', { exact: true })).toBeVisible();
    await expect(info.getByTestId('info-version')).toHaveText(`Phiên bản ${appVersion} · Miễn phí`);

    for (const id of ['info-sources-text', 'info-disclaimer-text', 'info-privacy-text']) {
      const paragraph = info.getByTestId(id);
      await expect(paragraph).toBeVisible();
      const text = (await paragraph.innerText()).replace(/\s+/g, ' ').trim();
      expect(text, `${id} không được rỗng`).not.toBe('');
      expect(sentenceCount(text), `${id}: ${text}`).toBeLessThanOrEqual(2);
    }

    await expect(info.getByTestId('info-sources-text')).toContainText('vnetraffic.org');
    await expect(info.getByTestId('info-disclaimer-text')).toContainText(
      'không phải ứng dụng chính thức của Cục Cảnh sát',
    );
    await expect(info.getByTestId('info-disclaimer-text')).toContainText(
      'không thay thế thông báo xử phạt của cơ quan có thẩm quyền',
    );
    await expect(info.getByTestId('info-privacy-text')).toContainText(
      'biển số và loại phương tiện',
    );
    await expect(info.getByTestId('info-privacy-text')).toContainText('24 giờ');
    await expect(info.getByTestId('info-privacy-text')).toContainText('7 ngày');

    const portal = info.getByTestId('official-portal-link');
    await expect(portal).toBeVisible();
    await expect(portal).toContainText('csgt.bocongan.gov.vn');
    expect((await portal.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);

    const privacy = info.getByTestId('privacy-link');
    await expect(privacy).toBeVisible();
    await expect(privacy).toContainText('Đọc chính sách quyền riêng tư');
    expect((await privacy.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
  });

  test('hiển thị quy định mới kèm ngày hiệu lực và nguồn chính thức', async ({ page }) => {
    await openApp(page, '/info');
    const notices = visible(page, 'regulation-notices');
    await expect(notices).toBeVisible();
    await expect(notices).toContainText('Quy định mới');

    const latest = notices.getByTestId('regulation-notice-nd-238-2026');
    await expect(latest).toContainText('Nghị định 238/2026/NĐ-CP');
    await expect(latest).toContainText('15/08/2026');
    const older = notices.getByTestId('regulation-notice-nd-168-2024');
    await expect(older).toContainText('Nghị định 168/2024/NĐ-CP');
    await expect(older).toContainText('01/01/2025');

    const link = latest.getByTestId('regulation-link-nd-238-2026');
    await expect(link).toBeVisible();
    await expect(link).toContainText('Cổng thông tin Chính phủ');
    expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
  });

  test('chữ nội dung ≥16px và chữ phụ ≥14px', async ({ page }) => {
    await openApp(page, '/info');
    await expect(visible(page, 'screen-info')).toBeVisible();

    const sizes = await page.evaluate(() => {
      const fontSize = (id: string) => {
        const element = document.querySelector(`[data-testid="${id}"]`);
        return element ? Number.parseFloat(getComputedStyle(element).fontSize) : 0;
      };
      return {
        sources: fontSize('info-sources-text'),
        disclaimer: fontSize('info-disclaimer-text'),
        privacy: fontSize('info-privacy-text'),
        version: fontSize('info-version'),
      };
    });

    expect(sizes.sources).toBeGreaterThanOrEqual(16);
    expect(sizes.disclaimer).toBeGreaterThanOrEqual(16);
    expect(sizes.privacy).toBeGreaterThanOrEqual(16);
    expect(sizes.version).toBeGreaterThanOrEqual(14);
  });

  test('không lặp lại đồng hồ của trang chủ', async ({ page }) => {
    await openApp(page);
    await visible(page, 'tab-info').click();
    const info = visible(page, 'screen-info');
    await expect(info).toBeVisible();

    await expect(info.getByTestId('local-clock')).toHaveCount(0);
  });
});
