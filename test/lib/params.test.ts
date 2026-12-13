import { firstParam } from '@/lib/params';

describe('firstParam', () => {
  it('trả chuỗi khi query param chỉ có một giá trị', () => {
    expect(firstParam('49A89074')).toBe('49A89074');
  });

  it('lấy giá trị đầu tiên khi link lặp lại query param', () => {
    expect(firstParam(['49A89074', '29A12345'])).toBe('49A89074');
  });

  it('trả chuỗi rỗng khi thiếu tham số', () => {
    expect(firstParam(undefined)).toBe('');
    expect(firstParam([])).toBe('');
  });
});
