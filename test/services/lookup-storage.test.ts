import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadLastLookup, saveLastLookup } from '@/services/lookup-storage';
import type { LookupResult } from '@/types/traffic';

const result: LookupResult = {
  plate: '49A89074',
  vehicleType: 'car',
  status: 'found',
  violations: [],
  sources: [],
  dataAsOf: '2026-10-31',
  checkedAt: '2026-12-02T11:21:06+07:00',
  officialUrl: '',
};

const ONE_DAY = 24 * 60 * 60 * 1000;

describe('lookup-storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it('lưu và đọc lại đúng biển số + loại xe', async () => {
    await saveLastLookup(result);

    await expect(loadLastLookup('49A89074', 'car')).resolves.toMatchObject({
      plate: '49A89074',
      status: 'found',
    });
  });

  it('không trả bản lưu của loại xe khác', async () => {
    await saveLastLookup(result);

    await expect(loadLastLookup('49A89074', 'motorbike')).resolves.toBeNull();
  });

  it('không trả bản lưu của biển số khác', async () => {
    await saveLastLookup(result);

    await expect(loadLastLookup('29A12345', 'car')).resolves.toBeNull();
  });

  it('bỏ qua và xoá bản lưu quá 7 ngày', async () => {
    const savedAt = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(savedAt);
    await saveLastLookup(result);

    jest.spyOn(Date, 'now').mockReturnValue(savedAt + 8 * ONE_DAY);
    await expect(loadLastLookup('49A89074', 'car')).resolves.toBeNull();
    await expect(AsyncStorage.getItem('phatnguoi247:last-lookup')).resolves.toBeNull();
  });

  it('bỏ qua dữ liệu hỏng thay vì làm sập màn hình', async () => {
    await AsyncStorage.setItem('phatnguoi247:last-lookup', 'khong-phai-json');

    await expect(loadLastLookup('49A89074', 'car')).resolves.toBeNull();
  });
});
