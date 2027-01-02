import { apiBaseUrl } from '@/lib/api';
import { normalizePlate } from '@/lib/plate';
import { loadLastLookup, saveLastLookup } from '@/services/lookup-storage';
import type { LookupError, LookupResult, VehicleType } from '@/types/traffic';

export class LookupRequestError extends Error {
  code: LookupError['error'];

  constructor(code: LookupError['error'], message: string) {
    super(message);
    this.name = 'LookupRequestError';
    this.code = code;
  }
}

/** Giữ kết quả trong bộ nhớ để mở chi tiết / quay lại tab không phải gọi lại mạng. */
const CACHE_TTL = 2 * 60 * 1000;
/** Mạng di động có thể treo vô hạn: cắt sau 20 giây để người dùng nhận lỗi + nút thử lại. */
const REQUEST_TIMEOUT = 20 * 1000;
const cache = new Map<string, { at: number; result: LookupResult }>();
const inflight = new Map<string, Promise<LookupResult>>();

export function clearLookupCache(): void {
  cache.clear();
}

async function requestOnce(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    return await fetch(url, {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    });
  } catch {
    // Hết thời gian chờ khác với mất mạng: câu báo lỗi phải nói đúng việc cần làm.
    if (controller.signal.aborted) {
      throw new LookupRequestError(
        'timeout',
        'Máy chủ tra cứu phản hồi quá lâu. Vui lòng thử lại.',
      );
    }
    throw new LookupRequestError(
      'network',
      'Không kết nối được máy chủ tra cứu. Vui lòng kiểm tra mạng và thử lại.',
    );
  } finally {
    clearTimeout(timer);
  }
}

async function requestLookup(plate: string, vehicleType: VehicleType): Promise<LookupResult> {
  const url = `${apiBaseUrl()}/api/lookup?plate=${encodeURIComponent(plate)}&type=${vehicleType}`;

  let response: Response;
  try {
    response = await requestOnce(url);
  } catch (error) {
    // Lỗi mạng thường chỉ chớp nhoáng (đổi Wi-Fi/4G, app vừa được đánh thức), còn timeout có thể do
    // nguồn chậm một nhịp: thử lại một lần trước khi bắt người dùng tự bấm "Thử lại".
    if (
      !(error instanceof LookupRequestError) ||
      (error.code !== 'network' && error.code !== 'timeout')
    ) {
      throw error;
    }
    response = await requestOnce(url);
  }

  const body = (await response.json().catch(() => null)) as
    (LookupResult & { error?: string }) | { error?: string; message?: string } | null;

  if (!response.ok || !body || 'error' in body) {
    const payload = (body ?? {}) as { error?: string; message?: string };
    const code: LookupError['error'] =
      payload.error === 'invalid_plate' || payload.error === 'network'
        ? payload.error
        : 'upstream_unavailable';
    const message = payload.message ?? 'Nguồn dữ liệu đang bận. Vui lòng thử lại sau ít phút.';
    throw new LookupRequestError(code, message);
  }

  return body as LookupResult;
}

export async function lookupFines(
  plateInput: string,
  vehicleType: VehicleType,
): Promise<LookupResult> {
  const plate = normalizePlate(plateInput);
  const key = `${plate}:${vehicleType}`;

  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL) {
    return cached.result;
  }

  // Nhiều màn hình có thể hỏi cùng một biển số cùng lúc: chỉ gửi một request.
  const pending = inflight.get(key);
  if (pending) {
    return pending;
  }

  const promise = requestLookup(plate, vehicleType)
    .then(async (result) => {
      cache.set(key, { at: Date.now(), result });
      await saveLastLookup(result);
      return result;
    })
    .catch(async (error: unknown) => {
      // Mất mạng hoặc nguồn lỗi: dùng bản lưu gần nhất để người dùng vẫn xem được.
      if (error instanceof LookupRequestError && error.code !== 'invalid_plate') {
        const stored = await loadLastLookup(plate, vehicleType);
        if (stored) {
          // Chỉ báo mất mạng khi request lỗi thật; timeout/nguồn lỗi phải báo nguồn bận.
          const staleReason: LookupResult['staleReason'] =
            error.code === 'network' ? 'offline' : 'upstream';
          return { ...stored, stale: true, staleReason };
        }
      }
      throw error;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export async function getViolation(
  plateInput: string,
  vehicleType: VehicleType,
  id: string,
): Promise<LookupResult['violations'][number] | null> {
  const result = await lookupFines(plateInput, vehicleType);
  return result.violations.find((violation) => violation.id === id) ?? null;
}
