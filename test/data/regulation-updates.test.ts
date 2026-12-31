import { REGULATION_UPDATES } from '@/data/regulation-updates';
import { parseRegulationEffectiveAt } from '@/lib/regulation-notices';

describe('danh sách quy định mới', () => {
  it('có ít nhất một mục và không trùng id', () => {
    expect(REGULATION_UPDATES.length).toBeGreaterThan(0);
    const ids = REGULATION_UPDATES.map((update) => update.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mỗi mục có đủ chữ, ngày hiệu lực thật và nguồn chính thức của Chính phủ', () => {
    for (const update of REGULATION_UPDATES) {
      expect(update.title.trim().length).toBeGreaterThan(5);
      expect(update.summary.trim().length).toBeGreaterThan(10);
      expect(parseRegulationEffectiveAt(update.effectiveDate)).not.toBeNull();

      const url = new URL(update.sourceUrl);
      expect(url.protocol).toBe('https:');
      expect(url.hostname).toMatch(/(^|\.)(gov\.vn|chinhphu\.vn)$/);
    }
  });

  it('xếp mục mới nhất lên trước để màn Thông tin dễ đọc', () => {
    const dates = REGULATION_UPDATES.map((update) => update.effectiveDate);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('có mốc pháp lý đang dùng cho bảng mức phạt', () => {
    const ids = REGULATION_UPDATES.map((update) => update.id);
    expect(ids).toContain('nd-168-2024');
    expect(ids).toContain('nd-238-2026');
  });
});
