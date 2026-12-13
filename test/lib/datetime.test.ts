import { formatDateTime } from '@/lib/datetime';

describe('formatDateTime', () => {
  it('hiển thị thứ, ngày tháng năm và giờ phút', () => {
    // 13/12/2026 là Chủ nhật; giờ tạo theo giờ máy để test không phụ thuộc múi giờ.
    expect(formatDateTime(new Date(2026, 11, 13, 17, 5))).toBe('Chủ nhật, 13/12/2026 · 17:05');
  });

  it('đệm 0 cho ngày, tháng, giờ và phút', () => {
    expect(formatDateTime(new Date(2026, 0, 5, 7, 9))).toBe('Thứ hai, 05/01/2026 · 07:09');
  });

  it('trả về giờ giữ chỗ khi ngày không hợp lệ', () => {
    expect(formatDateTime(new Date('khong-phai-ngay'))).toBe('--:--');
  });
});
