type LoadOptions = {
  platform: 'web' | 'ios' | 'android';
  env?: string;
  hostUri?: string;
  dev: boolean;
};

/** Nạp lại module để đọc đúng biến môi trường / Platform của từng trường hợp. */
function loadApiBaseUrl({ platform, env, hostUri, dev }: LoadOptions): string {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: platform } }));
  jest.doMock('expo-constants', () => ({
    __esModule: true,
    default: { expoConfig: hostUri ? { hostUri } : undefined },
  }));

  if (env === undefined) {
    delete process.env.EXPO_PUBLIC_API_URL;
  } else {
    process.env.EXPO_PUBLIC_API_URL = env;
  }
  (globalThis as { __DEV__?: boolean }).__DEV__ = dev;

  return (require('@/lib/api') as typeof import('@/lib/api')).apiBaseUrl();
}

describe('apiBaseUrl', () => {
  afterEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    jest.dontMock('react-native');
    jest.dontMock('expo-constants');
  });

  it('trên web gọi cùng origin', () => {
    expect(loadApiBaseUrl({ platform: 'web', dev: true })).toBe('');
  });

  it('ưu tiên EXPO_PUBLIC_API_URL và bỏ dấu / cuối', () => {
    expect(
      loadApiBaseUrl({ platform: 'android', env: 'https://api.example.com/', dev: false }),
    ).toBe('https://api.example.com');
  });

  it('trong dev suy ra IP của Metro từ hostUri', () => {
    expect(loadApiBaseUrl({ platform: 'ios', hostUri: '192.168.1.5:8081', dev: true })).toBe(
      'http://192.168.1.5:8081',
    );
  });

  it('trong dev với localhost trả về cùng origin của Metro', () => {
    expect(loadApiBaseUrl({ platform: 'ios', hostUri: 'localhost:8081', dev: true })).toBe('');
  });

  it('bản production không có hostUri dùng máy chủ đã deploy', () => {
    expect(loadApiBaseUrl({ platform: 'android', dev: false })).toBe(
      'https://phatnguoi247.expo.app',
    );
  });
});
