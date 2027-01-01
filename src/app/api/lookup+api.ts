import { normalizePlate } from '@/lib/plate';
import type { LookupResult, VehicleType, Violation } from '@/types/traffic';

const PAGE_URL = 'https://vnetraffic.org/tra-cuu-phat-nguoi-vnetraffic/';
const LOOKUP_URL = 'https://vnetraffic.org/wp-json/vne/v1/lookup';
const OFFICIAL_URL = 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi';
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const NONCE_TTL = 20 * 60 * 1000;
const CACHE_TTL = 10 * 60 * 1000;
const STALE_TTL = 24 * 60 * 60 * 1000;
/** Tổng ngân sách cho cả lần lấy nonce + tra cứu + thử lại, dưới timeout 20 giây của app. */
const LOOKUP_BUDGET = 15 * 1000;

type NonceSession = { nonce: string; expiresAt: number };

type RawViolation = {
  bien_so?: string;
  loi_vi_pham?: string;
  thoi_gian?: string;
  dia_diem?: string;
  don_vi_phat_hien?: string;
  don_vi_giai_quyet?: string;
  dia_chi_giai_quyet?: string;
  dien_thoai?: string;
  dien_thoai_ghi_chu?: string;
  nguon_url?: string;
  nguon_label?: string;
};

type RawResponse = {
  status?: string;
  data_as_of?: string | null;
  sources?: string[];
  violations?: RawViolation[];
  checked_at?: string;
  official_url?: string;
};

let nonceSession: NonceSession | null = null;
const cache = new Map<string, { at: number; result: LookupResult }>();

/** Xoá bản cache quá 24 giờ để không giữ biển số lâu hơn chính sách đã công bố. */
function pruneExpiredCache(now: number): void {
  for (const [key, entry] of cache) {
    if (now - entry.at >= STALE_TTL) {
      cache.delete(key);
    }
  }
}

function hash(value: string): string {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
}

function remainingMs(deadline: number): number {
  const ms = deadline - Date.now();
  if (ms <= 0) {
    throw new Error('Hết thời gian chờ nguồn dữ liệu');
  }
  return ms;
}

async function fetchBeforeDeadline(
  deadline: number,
  url: string,
  init: RequestInit,
): Promise<Response> {
  const ms = remainingMs(deadline);
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Hết thời gian chờ nguồn dữ liệu'));
    }, ms);
  });

  try {
    return await Promise.race([fetch(url, { ...init, signal: controller.signal }), timeout]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

async function fetchNonce(deadline: number, force = false): Promise<string> {
  if (!force && nonceSession && nonceSession.expiresAt > Date.now()) {
    return nonceSession.nonce;
  }

  const response = await fetchBeforeDeadline(deadline, PAGE_URL, {
    headers: { 'user-agent': USER_AGENT, 'accept-language': 'vi,en' },
  });

  if (!response.ok) {
    throw new Error(`Không tải được trang nguồn (${response.status})`);
  }

  const html = await response.text();
  const nonce = html.match(/"nonce":"([A-Za-z0-9]+)"/)?.[1];

  if (!nonce) {
    throw new Error('Không lấy được mã truy cập của nguồn dữ liệu');
  }

  nonceSession = { nonce, expiresAt: Date.now() + NONCE_TTL };
  return nonce;
}

async function callUpstream(
  plate: string,
  type: VehicleType,
  nonce: string,
  deadline: number,
): Promise<Response> {
  return fetchBeforeDeadline(deadline, LOOKUP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': USER_AGENT,
      'accept-language': 'vi,en',
      origin: 'https://vnetraffic.org',
      referer: PAGE_URL,
      'x-wp-nonce': nonce,
    },
    body: JSON.stringify({ plate, type }),
  });
}

function mapViolation(
  plate: string,
  vehicleType: VehicleType,
  raw: RawViolation,
  index: number,
): Violation {
  const behavior = raw.loi_vi_pham?.trim() || 'Không có mô tả hành vi';
  const occurredAt = raw.thoi_gian?.trim() || 'Không rõ thời gian';
  const sourceUrl = raw.nguon_url ?? '';

  return {
    id: `v${hash(`${plate}|${behavior}|${occurredAt}|${sourceUrl}|${index}`)}`,
    plate,
    vehicleType,
    occurredAt,
    location: raw.dia_diem?.trim() || 'Không rõ địa điểm',
    behavior,
    detector: raw.don_vi_phat_hien?.trim() || 'Không rõ đơn vị',
    resolutionPlace: raw.don_vi_giai_quyet?.trim() || 'Không rõ nơi giải quyết',
    address: raw.dia_chi_giai_quyet?.trim() || '',
    hotline: raw.dien_thoai?.trim() || '',
    hotlineNote: raw.dien_thoai_ghi_chu?.trim() || '',
    sourceLabel: raw.nguon_label?.trim() || 'Nguồn công bố',
    sourceUrl,
  };
}

async function lookupUpstream(plate: string, vehicleType: VehicleType): Promise<LookupResult> {
  const deadline = Date.now() + LOOKUP_BUDGET;
  let nonce = await fetchNonce(deadline);
  let response = await callUpstream(plate, vehicleType, nonce, deadline);

  // Nonce hết hạn hoặc bị xoay: lấy lại một lần rồi thử lại, vẫn trong ngân sách chung.
  if (response.status === 403 || response.status === 401) {
    nonce = await fetchNonce(deadline, true);
    response = await callUpstream(plate, vehicleType, nonce, deadline);
  }

  if (!response.ok) {
    throw new Error(`Nguồn dữ liệu trả về lỗi ${response.status}`);
  }

  const raw = (await response.json()) as RawResponse;
  const violations = (raw.violations ?? []).map((item, index) =>
    mapViolation(plate, vehicleType, item, index),
  );

  return {
    plate,
    vehicleType,
    status: violations.length > 0 ? 'found' : 'not_found',
    violations,
    sources: raw.sources ?? [],
    dataAsOf: raw.data_as_of ?? null,
    checkedAt: raw.checked_at ?? new Date().toISOString(),
    officialUrl: raw.official_url ?? OFFICIAL_URL,
  };
}

const VEHICLE_TYPES: VehicleType[] = ['car', 'motorbike', 'electricbike'];

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const plate = normalizePlate(searchParams.get('plate') ?? '');
  const requestedType = searchParams.get('type');
  const vehicleType =
    requestedType && VEHICLE_TYPES.includes(requestedType as VehicleType)
      ? (requestedType as VehicleType)
      : 'car';

  if (!/^\d{2}[A-Z]{1,2}\d{4,6}$/.test(plate)) {
    return Response.json(
      { error: 'invalid_plate', message: 'Biển số không hợp lệ' },
      { status: 400 },
    );
  }

  const cacheKey = `${plate}:${vehicleType}`;
  const now = Date.now();
  pruneExpiredCache(now);
  const cached = cache.get(cacheKey);

  if (cached && now - cached.at < CACHE_TTL) {
    return Response.json(cached.result, {
      headers: { 'cache-control': 'public, max-age=300' },
    });
  }

  try {
    const result = await lookupUpstream(plate, vehicleType);
    cache.set(cacheKey, { at: now, result });
    return Response.json(result, {
      headers: { 'cache-control': 'public, max-age=300' },
    });
  } catch (error) {
    // Nguồn lỗi tạm thời: trả dữ liệu cũ (nếu còn trong 24h) kèm cờ stale.
    if (cached && now - cached.at < STALE_TTL) {
      return Response.json({ ...cached.result, stale: true });
    }

    // Chi tiết kỹ thuật chỉ ghi log; người dùng luôn nhận câu tiếng Việt dễ hiểu.
    console.error('[lookup] nguồn dữ liệu lỗi:', error);
    return Response.json(
      {
        error: 'upstream_unavailable',
        message: 'Nguồn dữ liệu đang bận. Vui lòng thử lại sau ít phút.',
      },
      { status: 502 },
    );
  }
}
