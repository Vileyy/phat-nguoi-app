import { PENALTY_GROUPS, PENALTY_SOURCE } from '@/data/penalties';
import { VEHICLE_OPTIONS, vehicleLabel } from '@/constants/vehicles';
import type { VehicleType } from '@/types/traffic';

const VEHICLE_TYPES: VehicleType[] = ['car', 'motorbike', 'electricbike'];

describe('bảng mức phạt', () => {
  it('có đủ ba loại phương tiện mà màn hình chọn được', () => {
    expect(PENALTY_GROUPS.map((group) => group.vehicle).sort()).toEqual([...VEHICLE_TYPES].sort());
  });

  it('mỗi loại có ít nhất một mức phạt với hành vi và số tiền rõ ràng', () => {
    for (const group of PENALTY_GROUPS) {
      expect(group.items.length).toBeGreaterThan(0);
      for (const item of group.items) {
        expect(item.behavior.trim().length).toBeGreaterThan(10);
        expect(item.amount).toMatch(/\d/);
      }
    }
  });

  it('không lặp hành vi trong cùng một loại phương tiện', () => {
    for (const group of PENALTY_GROUPS) {
      const behaviors = group.items.map((item) => item.behavior);
      expect(new Set(behaviors).size).toBe(behaviors.length);
    }
  });

  it('ghi rõ nguồn pháp lý', () => {
    expect(PENALTY_SOURCE).toContain('168/2024');
  });

  it('khớp mức phạt và trừ điểm theo Nghị định 168/2024/NĐ-CP', () => {
    const item = (vehicle: VehicleType, behavior: string) =>
      PENALTY_GROUPS.find((group) => group.vehicle === vehicle)?.items.find(
        (entry) => entry.behavior === behavior,
      );

    expect(item('car', 'Đi ngược chiều của đường một chiều')).toEqual({
      behavior: 'Đi ngược chiều của đường một chiều',
      amount: '18 - 20 triệu',
      extra: 'Trừ 4 điểm giấy phép lái xe',
    });
    expect(item('car', 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)')).toEqual({
      behavior: 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)',
      amount: '6 - 8 triệu',
      extra: 'Trừ 4 điểm giấy phép lái xe',
    });
    expect(item('car', 'Dừng, đỗ xe tại nơi đường giao nhau hoặc điểm đón, trả khách')).toEqual({
      behavior: 'Dừng, đỗ xe tại nơi đường giao nhau hoặc điểm đón, trả khách',
      amount: '800 nghìn - 1 triệu',
    });

    for (const vehicle of ['motorbike', 'electricbike'] as const) {
      expect(item(vehicle, 'Đi ngược chiều của đường một chiều')).toEqual({
        behavior: 'Đi ngược chiều của đường một chiều',
        amount: '4 - 6 triệu',
        extra: 'Trừ 2 điểm giấy phép lái xe',
      });
      expect(item(vehicle, 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)')).toEqual({
        behavior: 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)',
        amount: '2 - 3 triệu',
        extra: 'Trừ 4 điểm giấy phép lái xe',
      });
      expect(item(vehicle, 'Dừng, đỗ xe ở lòng đường gây cản trở giao thông')).toEqual({
        behavior: 'Dừng, đỗ xe ở lòng đường gây cản trở giao thông',
        amount: '400 - 600 nghìn',
      });
    }
  });
});

describe('danh sách loại phương tiện', () => {
  it('có đủ ba lựa chọn trên màn hình trang chủ', () => {
    expect(VEHICLE_OPTIONS.map((option) => option.key)).toEqual(VEHICLE_TYPES);
  });

  it('mỗi lựa chọn có nhãn ngắn và nhãn đầy đủ', () => {
    for (const option of VEHICLE_OPTIONS) {
      expect(option.label.length).toBeGreaterThan(3);
      expect(option.shortLabel.length).toBeGreaterThan(2);
    }
  });

  it('vehicleLabel trả nhãn đúng và có phương án dự phòng', () => {
    expect(vehicleLabel('car')).toBe('Xe ô tô');
    expect(vehicleLabel('motorbike')).toBe('Xe máy');
    expect(vehicleLabel('electricbike')).toBe('Xe máy điện');
    expect(vehicleLabel('khong-ton-tai' as VehicleType)).toBe('Xe ô tô');
  });
});
