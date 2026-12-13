import {
  clearLookupCache,
  getViolation,
  lookupFines,
  LookupRequestError,
} from '@/services/fine-lookup';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LookupResult } from '@/types/traffic';

jest.mock('@/lib/api', () => ({ apiBaseUrl: () => 'http://api.test' }));

const result: LookupResult = {
  plate: '49A89074',
  vehicleType: 'car',
  status: 'found',
  violations: [
    {
      id: 'v1',
      plate: '49A89074',
      vehicleType: 'car',
      occurredAt: 'Từ 12/07 đến 15/09/2026',
      location: 'Lâm Đồng',
      behavior: 'Rẽ trái nơi cấm',
      detector: 'Phòng CSGT',
      resolutionPlace: 'Phòng CSGT',
      address: '',
      hotline: '',
      hotlineNote: '',
      sourceLabel: 'Nguồn công bố',
      sourceUrl: '',
    },
  ],
  sources: [],
  dataAsOf: '2026-10-31',
  checkedAt: '2026-12-02T11:21:06+07:00',
  officialUrl: '',
};

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response;
}

describe('lookupFines', () => {
  let fetchMock: jest.Mock;

  beforeEach(async () => {
    clearLookupCache();
    await AsyncStorage.clear();
    fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('gọi đúng endpoint với biển số đã chuẩn hoá', async () => {
    fetchMock.mockResolvedValue(jsonResponse(result));

    await lookupFines('49a-890.74', 'car');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('/api/lookup?plate=49A89074&type=car');
  });

  it('dùng lại kết quả trong bộ nhớ, không gọi mạng lần hai', async () => {
    fetchMock.mockResolvedValue(jsonResponse(result));

    const first = await lookupFines('49A89074', 'car');
    const second = await lookupFines('49A89074', 'car');

    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('gộp các lần gọi song song thành một request', async () => {
    let resolveFetch: (value: Response) => void = () => {};
    fetchMock.mockImplementation(
      () => new Promise<Response>((resolve) => (resolveFetch = resolve)),
    );

    const pending = Promise.all([lookupFines('49A89074', 'car'), lookupFines('49A89074', 'car')]);
    resolveFetch(jsonResponse(result));

    await expect(pending).resolves.toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('map lỗi biển số không hợp lệ từ server', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'invalid_plate', message: 'Biển số không hợp lệ' }, false, 400),
    );

    await expect(lookupFines('29A12345', 'car')).rejects.toMatchObject({
      name: 'LookupRequestError',
      code: 'invalid_plate',
      message: 'Biển số không hợp lệ',
    });
  });

  it('map lỗi mạng thành thông báo thân thiện', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    const error = await lookupFines('29A12345', 'car').catch((cause) => cause);

    expect(error).toBeInstanceOf(LookupRequestError);
    expect(error.code).toBe('network');
    expect(error.message).toContain('kiểm tra mạng');
  });

  it('thử lại một lần khi lỗi mạng chớp nhoáng', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(result));

    await expect(lookupFines('49A89074', 'car')).resolves.toMatchObject({ status: 'found' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('không thử lại khi máy chủ phản hồi lỗi nghiệp vụ', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'upstream_unavailable', message: 'Nguồn đang bận' }, false, 502),
    );

    await expect(lookupFines('29A12345', 'car')).rejects.toMatchObject({
      code: 'upstream_unavailable',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('không cache kết quả lỗi để lần thử lại được gọi mạng', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    await expect(lookupFines('29A12345', 'car')).rejects.toThrow();

    fetchMock.mockResolvedValue(jsonResponse({ ...result, status: 'not_found', violations: [] }));
    await expect(lookupFines('29A12345', 'car')).resolves.toMatchObject({ status: 'not_found' });
  });

  it('bỏ cuộc sau 20 giây khi mạng treo, để màn hình kết quả không quay mãi', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
        }),
    );

    const pending = lookupFines('29A12345', 'car');
    const assertion = expect(pending).rejects.toMatchObject({
      code: 'timeout',
      message: expect.stringContaining('quá lâu'),
    });

    jest.advanceTimersByTime(19_000);
    await Promise.resolve();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(1_000);
    await assertion;

    jest.useRealTimers();
  });

  it('dùng bản lưu gần nhất khi mất mạng', async () => {
    fetchMock.mockResolvedValue(jsonResponse(result));
    await lookupFines('49A89074', 'car');
    clearLookupCache();

    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const offline = await lookupFines('49A89074', 'car');

    expect(offline).toMatchObject({ plate: '49A89074', stale: true, staleReason: 'offline' });
    expect(offline.violations).toHaveLength(1);
  });

  it('không dùng bản lưu của biển số khác khi mất mạng', async () => {
    fetchMock.mockResolvedValue(jsonResponse(result));
    await lookupFines('49A89074', 'car');
    clearLookupCache();

    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(lookupFines('29A12345', 'car')).rejects.toMatchObject({ code: 'network' });
  });
});

describe('getViolation', () => {
  beforeEach(() => {
    clearLookupCache();
    globalThis.fetch = jest.fn().mockResolvedValue(jsonResponse(result)) as unknown as typeof fetch;
  });

  it('tìm vi phạm theo id từ kết quả tra cứu', async () => {
    await expect(getViolation('49A89074', 'car', 'v1')).resolves.toMatchObject({ id: 'v1' });
  });

  it('trả null khi id không tồn tại', async () => {
    await expect(getViolation('49A89074', 'car', 'khong-co')).resolves.toBeNull();
  });
});
