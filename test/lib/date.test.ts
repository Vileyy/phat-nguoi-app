import { formatDate } from '@/lib/date';

describe('formatDate', () => {
  it('đổi ngày công bố sang kiểu Việt Nam', () => {
    expect(formatDate('2026-12-06')).toBe('06/12/2026');
    expect(formatDate('2026-01-02')).toBe('02/01/2026');
  });

  it('bỏ khoảng trắng thừa', () => {
    expect(formatDate(' 2026-12-06 ')).toBe('06/12/2026');
  });

  it('giữ nguyên chuỗi lạ và trả null khi không có dữ liệu', () => {
    expect(formatDate('Đang cập nhật')).toBe('Đang cập nhật');
    expect(formatDate(null)).toBeNull();
    expect(formatDate(undefined)).toBeNull();
    expect(formatDate('')).toBeNull();
  });
});
