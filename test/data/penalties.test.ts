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
