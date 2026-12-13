export type VehicleType = 'car' | 'motorbike' | 'electricbike';

export type LookupStatus = 'found' | 'not_found';

export type Violation = {
  id: string;
  plate: string;
  vehicleType: VehicleType;
  /** Thời gian vi phạm, giữ nguyên như dữ liệu công bố. */
  occurredAt: string;
  location: string;
  behavior: string;
  detector: string;
  resolutionPlace: string;
  address: string;
  hotline: string;
  hotlineNote: string;
  sourceLabel: string;
  sourceUrl: string;
};

export type LookupResult = {
  plate: string;
  vehicleType: VehicleType;
  status: LookupStatus;
  violations: Violation[];
  sources: string[];
  /** Ngày dữ liệu được công bố gần nhất (YYYY-MM-DD). */
  dataAsOf: string | null;
  checkedAt: string;
  officialUrl: string;
  /** `true` khi nguồn lỗi và máy chủ trả bản lưu cũ (tối đa 24 giờ). */
  stale?: boolean;
  /** Vì sao đang hiển thị bản lưu (phía client điền khi mất mạng). */
  staleReason?: 'upstream' | 'offline';
};

export type LookupErrorCode = 'invalid_plate' | 'upstream_unavailable' | 'network' | 'timeout';

export type LookupError = {
  error: LookupErrorCode;
  message?: string;
};
