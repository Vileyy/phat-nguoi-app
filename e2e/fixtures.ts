import type { Page } from '@playwright/test';

import type { LookupResult, VehicleType, Violation } from '@/types/traffic';

export const FOUND_PLATE = '49A89074';
export const EMPTY_PLATE = '29A12345';
export const MOTO_PLATE = '29B112345';

export const DATA_AS_OF = '2026-10-31';
/** Cùng ngày nhưng hiển thị kiểu Việt Nam. */
export const DATA_AS_OF_LABEL = '31/10/2026';

function violation(
  id: string,
  plate: string,
  vehicleType: VehicleType,
  overrides: Partial<Violation> = {},
): Violation {
  return {
    id,
    plate,
    vehicleType,
    occurredAt: 'Từ 12/07 đến 15/09/2026',
    location: 'Trên địa bàn tỉnh Lâm Đồng',
    behavior: 'Điều khiển xe rẽ trái tại nơi có biển báo cấm rẽ trái',
    detector: 'Phòng CSGT Công an tỉnh Lâm Đồng',
    resolutionPlace: 'Phòng CSGT Công an tỉnh Lâm Đồng',
    address: 'Số 53 Hùng Vương, phường Lâm Viên, Đà Lạt',
    hotline: '0772 208 686',
    hotlineNote: 'Số tiếp nhận phản ánh, có Zalo',
    sourceLabel: 'Chi tiết kỳ công bố',
    sourceUrl: 'https://vnetraffic.org/cong-bo-lam-dong/#bs-49a89074',
    ...overrides,
  };
}

export const LOOKUP_FIXTURES: Record<string, LookupResult> = {
  [`${FOUND_PLATE}:car`]: {
    plate: FOUND_PLATE,
    vehicleType: 'car',
    status: 'found',
    dataAsOf: DATA_AS_OF,
    checkedAt: '2026-12-02T11:21:06+07:00',
    officialUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    sources: ['Phòng CSGT Công an tỉnh Lâm Đồng (12/07–15/09/2026)'],
    violations: [
      violation('vfix1', FOUND_PLATE, 'car'),
      violation('vfix2', FOUND_PLATE, 'car', {
        occurredAt: 'Từ 01/08 đến 31/08/2026',
        location: 'Quốc lộ 20, huyện Đức Trọng, Lâm Đồng',
        behavior: 'Điều khiển xe chạy quá tốc độ quy định từ 10 đến 20 km/h',
        detector: 'Phòng CSGT Công an tỉnh Lâm Đồng',
      }),
    ],
  },
  [`${EMPTY_PLATE}:car`]: {
    plate: EMPTY_PLATE,
    vehicleType: 'car',
    status: 'not_found',
    dataAsOf: DATA_AS_OF,
    checkedAt: '2026-12-02T11:20:43+07:00',
    officialUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    sources: [],
    violations: [],
  },
  [`${MOTO_PLATE}:motorbike`]: {
    plate: MOTO_PLATE,
    vehicleType: 'motorbike',
    status: 'found',
    dataAsOf: DATA_AS_OF,
    checkedAt: '2026-12-02T11:22:00+07:00',
    officialUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    sources: ['Công an tỉnh Lâm Đồng'],
    violations: [
      violation('vmoto1', MOTO_PLATE, 'motorbike', {
        behavior: 'Không đội mũ bảo hiểm khi điều khiển xe mô tô',
        occurredAt: 'Từ 12/07 đến 15/09/2026',
        location: 'Trên địa bàn tỉnh Lâm Đồng',
      }),
    ],
  },
};

function emptyResult(plate: string, vehicleType: VehicleType): LookupResult {
  return {
    plate,
    vehicleType,
    status: 'not_found',
    dataAsOf: DATA_AS_OF,
    checkedAt: '2026-12-02T11:20:43+07:00',
    officialUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    sources: [],
    violations: [],
  };
}

/**
 * Mở app và chờ React hydrate xong trước khi thao tác.
 * Expo web render HTML tĩnh trước, handler chỉ gắn sau khi hydrate.
 */
export async function openApp(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await page.waitForFunction(() =>
    Boolean((globalThis as { __APP_READY__?: boolean }).__APP_READY__),
  );
}

/** Chặn gọi API thật để test luôn ổn định, không phụ thuộc mạng. */
export async function mockLookupApi(page: Page): Promise<void> {
  await page.route('**/api/lookup*', async (route) => {
    const url = new URL(route.request().url());
    const plate = url.searchParams.get('plate') ?? '';
    const type = (url.searchParams.get('type') as VehicleType) || 'car';
    const body = LOOKUP_FIXTURES[`${plate}:${type}`] ?? emptyResult(plate, type);

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
}

/** Ngưỡng tối thiểu cho người lớn tuổi: chữ đọc được, nút bấm không trượt. */
const MIN_FONT_SIZE = 13;
const MIN_TARGET_SIZE = 44;

export type Problems = { screen: string; issues: string[] };

/** Quét chữ quá nhỏ và nút bấm quá nhỏ trên màn hình đang hiển thị. */
export async function auditScreen(page: Page, screen: string): Promise<Problems> {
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

/**
 * Tab bar xuất hiện ở mọi màn hình đang được giữ trong stack (màn hình cũ bị
 * `display: none`), nên phải lọc theo phần tử đang thực sự hiển thị.
 */
export function visible(page: Page, testId: string) {
  return page.getByTestId(testId).filter({ visible: true }).first();
}
