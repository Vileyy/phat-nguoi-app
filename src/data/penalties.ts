import type { VehicleType } from '@/types/traffic';

export type PenaltyItem = {
  behavior: string;
  amount: string;
  extra?: string;
};

export type PenaltyGroup = {
  vehicle: VehicleType;
  label: string;
  items: PenaltyItem[];
};

/**
 * Xe máy điện được áp mức phạt như xe mô tô / xe gắn máy theo Nghị định
 * 168/2024/NĐ-CP, nên dùng chung danh sách để hai tab luôn khớp nhau.
 */
const TWO_WHEELER_ITEMS: PenaltyItem[] = [
  { behavior: 'Không đội mũ bảo hiểm khi điều khiển xe mô tô', amount: '400 - 600 nghìn' },
  {
    behavior: 'Không chấp hành hiệu lệnh của đèn tín hiệu giao thông',
    amount: '4 - 6 triệu',
    extra: 'Trừ 4 điểm giấy phép lái xe',
  },
  {
    behavior: 'Đi ngược chiều của đường một chiều',
    amount: '4 - 6 triệu',
    extra: 'Trừ 2 điểm giấy phép lái xe',
  },
  {
    behavior: 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)',
    amount: '2 - 3 triệu',
    extra: 'Trừ 4 điểm giấy phép lái xe',
  },
  {
    behavior: 'Dừng, đỗ xe ở lòng đường gây cản trở giao thông',
    amount: '400 - 600 nghìn',
  },
];

export const PENALTY_GROUPS: PenaltyGroup[] = [
  {
    vehicle: 'car',
    label: 'Xe ô tô',
    items: [
      {
        behavior: 'Không chấp hành hiệu lệnh của đèn tín hiệu giao thông',
        amount: '18 - 20 triệu',
        extra: 'Trừ 4 điểm giấy phép lái xe',
      },
      {
        behavior: 'Chạy quá tốc độ quy định từ 10 đến 20 km/h',
        amount: '4 - 6 triệu',
        extra: 'Trừ 2 điểm giấy phép lái xe',
      },
      {
        behavior: 'Chạy quá tốc độ quy định trên 35 km/h',
        amount: '12 - 14 triệu',
        extra: 'Trừ 6 điểm giấy phép lái xe',
      },
      {
        behavior: 'Đi ngược chiều của đường một chiều',
        amount: '18 - 20 triệu',
        extra: 'Trừ 4 điểm giấy phép lái xe',
      },
      {
        behavior: 'Dừng, đỗ xe tại nơi đường giao nhau hoặc điểm đón, trả khách',
        amount: '800 nghìn - 1 triệu',
      },
      {
        behavior: 'Điều khiển xe mà trong hơi thở có nồng độ cồn (mức 1)',
        amount: '6 - 8 triệu',
        extra: 'Trừ 4 điểm giấy phép lái xe',
      },
    ],
  },
  {
    vehicle: 'motorbike',
    label: 'Xe máy',
    items: TWO_WHEELER_ITEMS,
  },
  {
    vehicle: 'electricbike',
    label: 'Xe máy điện',
    items: TWO_WHEELER_ITEMS,
  },
];

export const PENALTY_SOURCE = 'Tham khảo Nghị định 168/2024/NĐ-CP';
