const PAGE_URL = 'https://vnetraffic.org/tra-cuu-phat-nguoi-vnetraffic/';
const LOOKUP_URL = 'https://vnetraffic.org/wp-json/vne/v1/lookup';

type Upstream = {
  /** Phản hồi cho các lần tìm kiếm, tính theo thứ tự gọi. */
  lookups: (() => Response | Promise<Response>)[];
  nonce?: string;
};

/** Nạp lại route để xoá cache/nonce giữa các test. */
function loadRoute() {
  jest.resetModules();
  return require('@/app/api/lookup+api') as typeof import('@/app/api/lookup+api');
}

function mockUpstream({ lookups, nonce = 'nonce1' }: Upstream): jest.Mock {
  let lookupIndex = 0;
  const fetchMock = jest.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (url === PAGE_URL) {
      return new Response(`<script>window.x = {"nonce":"${nonce}"}</script>`, { status: 200 });
    }
    if (url === LOOKUP_URL) {
      const next = lookups[lookupIndex] ?? lookups[lookups.length - 1];
      lookupIndex += 1;
      return next();
    }
    throw new Error(`Unexpected fetch: ${url}`);
  });

  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

function rawResult(overrides: Record<string, unknown> = {}) {
  return {
    status: 'found',
    data_as_of: '2026-10-31',
    sources: ['Phòng CSGT Lâm Đồng'],
    checked_at: '2026-12-02T11:21:06+07:00',
    official_url: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    violations: [
      {
        bien_so: '49A89074',
        loi_vi_pham: 'Điều khiển xe rẽ trái tại nơi cấm rẽ trái',
        thoi_gian: 'Từ 12/07 đến 15/09/2026',
        dia_diem: 'Trên địa bàn tỉnh Lâm Đồng',
        don_vi_phat_hien: 'Phòng CSGT Công an tỉnh Lâm Đồng',
        don_vi_giai_quyet: 'Phòng CSGT Công an tỉnh Lâm Đồng',
        dia_chi_giai_quyet: 'Số 53 Hùng Vương, Đà Lạt',
        dien_thoai: '0772 208 686',
        dien_thoai_ghi_chu: 'Có Zalo',
        nguon_url: 'https://vnetraffic.org/cong-bo-lam-dong/',
        nguon_label: 'Chi tiết kỳ công bố',
      },
    ],
    ...overrides,
  };
}

function getRequest(query: string): Request {
  return new Request(`http://localhost:8081/api/lookup?${query}`);
}

describe('GET /api/lookup', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('trả 400 khi biển số không hợp lệ và không gọi nguồn', async () => {
    const fetchMock = mockUpstream({ lookups: [] });
    const { GET } = loadRoute();

    const response = await GET(getRequest('plate=ABC&type=car'));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe('invalid_plate');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('map dữ liệu nguồn sang kết quả của app', async () => {
    mockUpstream({ lookups: [() => Response.json(rawResult())] });
    const { GET } = loadRoute();

    const response = await GET(getRequest('plate=49a-890.74&type=car'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.plate).toBe('49A89074');
    expect(body.status).toBe('found');
    expect(body.dataAsOf).toBe('2026-10-31');
    expect(body.violations).toHaveLength(1);
    expect(body.violations[0]).toMatchObject({
      plate: '49A89074',
      behavior: 'Điều khiển xe rẽ trái tại nơi cấm rẽ trái',
      hotline: '0772 208 686',
      sourceLabel: 'Chi tiết kỳ công bố',
    });
    expect(body.violations[0].id).toMatch(/^v[0-9a-z]+$/);
  });

  it('dùng trường thay thế khi nguồn thiếu dữ liệu', async () => {
    mockUpstream({
      lookups: [() => Response.json(rawResult({ violations: [{}, {}] }))],
    });
    const { GET } = loadRoute();

    const body = await (await GET(getRequest('plate=29A12345&type=car'))).json();

    expect(body.status).toBe('found');
    expect(body.violations[0].behavior).toBe('Không có mô tả hành vi');
    expect(body.violations[0].location).toBe('Không rõ địa điểm');
    expect(new Set(body.violations.map((item: { id: string }) => item.id)).size).toBe(2);
  });

  it('cache 10 phút: lần gọi thứ hai không chạm nguồn', async () => {
    const fetchMock = mockUpstream({ lookups: [() => Response.json(rawResult())] });
    const { GET } = loadRoute();

    await GET(getRequest('plate=49A89074&type=car'));
    const second = await GET(getRequest('plate=49A89074&type=car'));

    expect(second.status).toBe(200);
    expect(second.headers.get('cache-control')).toContain('max-age=300');
    // 1 lần tải trang lấy nonce + 1 lần gọi nguồn.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('tự lấy lại nonce khi nguồn trả 403', async () => {
    const fetchMock = mockUpstream({
      lookups: [() => new Response('forbidden', { status: 403 }), () => Response.json(rawResult())],
    });
    const { GET } = loadRoute();

    const response = await GET(getRequest('plate=49A89074&type=car'));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('trả 502 trước timeout 20 giây của app khi nguồn treo', async () => {
    jest.useFakeTimers();
    try {
      const fetchMock = jest.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
          }),
      ) as unknown as typeof fetch;
      globalThis.fetch = fetchMock;
      const { GET } = loadRoute();

      const pending = GET(getRequest('plate=49A89074&type=car'));
      await jest.advanceTimersByTimeAsync(15_000);
      const response = await pending;
      const body = await response.json();

      expect(response.status).toBe(502);
      expect(body.error).toBe('upstream_unavailable');
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
    }
  });

  it('lần thử lại sau 403 vẫn dùng chung ngân sách 15 giây', async () => {
    jest.useFakeTimers();
    try {
      let lookupCount = 0;
      const fetchMock = jest.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url === PAGE_URL) {
          return Promise.resolve(
            new Response('<script>window.x = {"nonce":"nonce1"}</script>', { status: 200 }),
          );
        }
        lookupCount += 1;
        if (lookupCount === 1) {
          return Promise.resolve(new Response('forbidden', { status: 403 }));
        }
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
        });
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;
      const { GET } = loadRoute();

      const pending = GET(getRequest('plate=49A89074&type=car'));
      await jest.advanceTimersByTimeAsync(15_000);
      const response = await pending;

      expect(response.status).toBe(502);
      expect(lookupCount).toBe(2);
      expect(fetchMock).toHaveBeenCalledTimes(4);
    } finally {
      jest.useRealTimers();
    }
  });

  it('trả 502 khi không tải được trang lấy nonce', async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    const { GET } = loadRoute();

    const response = await GET(getRequest('plate=49A89074&type=car'));

    expect(response.status).toBe(502);
  });

  it('trả 502 khi nguồn lỗi và chưa có bản lưu', async () => {
    mockUpstream({ lookups: [() => new Response('boom', { status: 500 })] });
    const { GET } = loadRoute();

    const response = await GET(getRequest('plate=49A89074&type=car'));
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toBe('upstream_unavailable');
    expect(body.message).toBe('Nguồn dữ liệu đang bận. Vui lòng thử lại sau ít phút.');
  });

  it('trả bản lưu kèm cờ stale khi nguồn lỗi trong vòng 24 giờ', async () => {
    const now = Date.now();
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    mockUpstream({ lookups: [() => Response.json(rawResult())] });
    const { GET } = loadRoute();

    await GET(getRequest('plate=49A89074&type=car'));

    // Quá TTL 10 phút nhưng còn trong 24 giờ.
    clock.mockReturnValue(now + 15 * 60 * 1000);
    globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
      if (String(input) === PAGE_URL) {
        throw new Error('offline');
      }
      return new Response('boom', { status: 500 });
    }) as unknown as typeof fetch;

    const response = await GET(getRequest('plate=49A89074&type=car'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.stale).toBe(true);
    expect(body.violations).toHaveLength(1);
  });

  it('xoá bản cache quá 24 giờ thay vì giữ trong bộ nhớ', async () => {
    const now = Date.now();
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    mockUpstream({ lookups: [() => Response.json(rawResult())] });
    const { GET } = loadRoute();

    await GET(getRequest('plate=49A89074&type=car'));

    const deleteSpy = jest.spyOn(Map.prototype, 'delete');
    clock.mockReturnValue(now + 25 * 60 * 60 * 1000);
    globalThis.fetch = jest.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;

    const response = await GET(getRequest('plate=49A89074&type=car'));

    expect(response.status).toBe(502);
    expect(deleteSpy).toHaveBeenCalledWith('49A89074:car');
  });
});
