import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LookupResult, VehicleType } from '@/types/traffic';

const STORAGE_KEY = 'phatnguoi247:last-lookup';
/** Bản lưu dùng được 7 ngày; quá hạn thì bỏ để không hiển thị dữ liệu quá cũ. */
const STORED_TTL = 7 * 24 * 60 * 60 * 1000;

type StoredLookup = { savedAt: number; result: LookupResult };

function isStoredLookup(value: unknown): value is StoredLookup {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as { savedAt?: unknown; result?: unknown };
  if (typeof record.savedAt !== 'number' || !record.result || typeof record.result !== 'object') {
    return false;
  }

  const result = record.result as { plate?: unknown; vehicleType?: unknown; violations?: unknown };
  return (
    typeof result.plate === 'string' &&
    typeof result.vehicleType === 'string' &&
    Array.isArray(result.violations)
  );
}

/** Lưu kết quả tra cứu gần nhất để lần sau mất mạng vẫn xem được. */
export async function saveLastLookup(result: LookupResult): Promise<void> {
  try {
    const payload: StoredLookup = { savedAt: Date.now(), result };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Bộ nhớ máy đầy hoặc bị chặn: bỏ qua, tra cứu trực tuyến vẫn chạy bình thường.
  }
}

/** Trả bản lưu nếu đúng biển số + loại xe và còn trong hạn 7 ngày. */
export async function loadLastLookup(
  plate: string,
  vehicleType: VehicleType,
): Promise<LookupResult | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredLookup(parsed)) {
      return null;
    }

    const stillFresh = Date.now() - parsed.savedAt <= STORED_TTL;
    if (!stillFresh) {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const sameLookup = parsed.result.plate === plate && parsed.result.vehicleType === vehicleType;
    return sameLookup ? parsed.result : null;
  } catch {
    return null;
  }
}
