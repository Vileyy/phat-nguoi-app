import type { RegulationUpdate } from '@/data/regulation-updates';
import {
  REGULATION_NOTIFICATION_PREFIX,
  getUpcomingRegulationReminders,
  parseRegulationEffectiveAt,
} from '@/lib/regulation-notices';

function update(id: string, effectiveDate: string): RegulationUpdate {
  return {
    id,
    title: `Nghị định ${id}`,
    effectiveDate,
    summary: 'Tóm tắt quy định mới.',
    sourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=1',
  };
}

describe('parseRegulationEffectiveAt', () => {
  it('đổi ngày hiệu lực thành 08:00 giờ Việt Nam (01:00 UTC)', () => {
    expect(parseRegulationEffectiveAt('2027-01-01')?.toISOString()).toBe(
      '2027-01-01T01:00:00.000Z',
    );
  });

  it('bỏ qua chuỗi sai dạng hoặc ngày không có thật', () => {
    expect(parseRegulationEffectiveAt('2027-1-1')).toBeNull();
    expect(parseRegulationEffectiveAt('2027-02-30')).toBeNull();
    expect(parseRegulationEffectiveAt('không phải ngày')).toBeNull();
    expect(parseRegulationEffectiveAt('')).toBeNull();
  });
});

describe('getUpcomingRegulationReminders', () => {
  const now = new Date('2026-12-31T00:00:00+07:00');

  it('chỉ nhắc quy định còn sắp tới, bỏ quy định đã có hiệu lực', () => {
    const reminders = getUpcomingRegulationReminders(
      [
        update('past', '2026-08-15'),
        update('future', '2027-01-01'),
        update('invalid', '2027-02-30'),
      ],
      now,
    );

    expect(reminders).toEqual([
      {
        identifier: `${REGULATION_NOTIFICATION_PREFIX}future`,
        title: 'Quy định mới có hiệu lực hôm nay',
        body: 'Nghị định future: Tóm tắt quy định mới.',
        triggerDate: new Date('2027-01-01T01:00:00.000Z'),
      },
    ]);
  });

  it('không nhắc khi đã đúng thời điểm hiệu lực', () => {
    const reminders = getUpcomingRegulationReminders(
      [update('today', '2027-01-01')],
      new Date('2027-01-01T01:00:00.000Z'),
    );
    expect(reminders).toEqual([]);
  });

  it('xếp lịch nhắc theo thứ tự gần trước', () => {
    const reminders = getUpcomingRegulationReminders(
      [update('later', '2027-06-01'), update('sooner', '2027-01-01')],
      now,
    );
    expect(reminders.map((item) => item.identifier)).toEqual([
      `${REGULATION_NOTIFICATION_PREFIX}sooner`,
      `${REGULATION_NOTIFICATION_PREFIX}later`,
    ]);
  });

  it('trả mảng rỗng khi chưa có quy định sắp hiệu lực', () => {
    expect(getUpcomingRegulationReminders([update('old', '2025-01-01')], now)).toEqual([]);
  });
});
