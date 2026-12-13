import { formatAmount, formatPlate, isValidPlate, normalizePlate } from '@/lib/plate';

describe('normalizePlate', () => {
  it('viết hoa và bỏ mọi ký tự không phải chữ/số', () => {
    expect(normalizePlate('29a-123.45')).toBe('29A12345');
    expect(normalizePlate(' 51g 234 56 ')).toBe('51G23456');
  });

  it('trả chuỗi rỗng khi không có ký tự hợp lệ', () => {
    expect(normalizePlate('---')).toBe('');
  });
});

describe('isValidPlate', () => {
  it('nhận biển số ô tô và xe máy phổ biến', () => {
    expect(isValidPlate('29A12345')).toBe(true);
    expect(isValidPlate('49A89074')).toBe(true);
    expect(isValidPlate('29B112345')).toBe(true);
    expect(isValidPlate('29a-123.45')).toBe(true);
  });

  it('từ chối chuỗi rỗng hoặc sai định dạng', () => {
    expect(isValidPlate('')).toBe(false);
    expect(isValidPlate('ABC')).toBe(false);
    expect(isValidPlate('29A123')).toBe(false);
    expect(isValidPlate('2A12345')).toBe(false);
  });
});

describe('formatPlate', () => {
  it('thêm gạch ngang và dấu chấm cho biển 5 số', () => {
    expect(formatPlate('29A12345')).toBe('29A-123.45');
    expect(formatPlate('29b112345')).toBe('29B1-123.45');
  });

  it('để nguyên biển ngắn hơn 7 ký tự', () => {
    expect(formatPlate('29A1')).toBe('29A1');
  });
});

describe('formatAmount', () => {
  it('định dạng tiền theo dấu chấm ngăn cách nghìn', () => {
    expect(formatAmount(18_000_000)).toBe('18.000.000 đ');
  });

  it('trả "Không có" cho mức 0 hoặc âm', () => {
    expect(formatAmount(0)).toBe('Không có');
    expect(formatAmount(-1)).toBe('Không có');
  });
});
