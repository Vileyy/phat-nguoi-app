import type { RegulationUpdate } from '@/data/regulation-updates';

export const REGULATION_CHANNEL_ID = 'regulations';
export const REGULATION_NOTIFICATION_PREFIX = 'regulation-';
/** Nhắc lúc 08:00 giờ Việt Nam để không đánh thức người dùng sớm. */
export const REGULATION_NOTIFY_HOUR = 8;

export type RegulationReminder = {
  identifier: string;
  title: string;
  body: string;
  triggerDate: Date;
};

/**
 * Ngày hiệu lực `YYYY-MM-DD` → thời điểm 08:00 giờ Việt Nam (UTC+7).
 * Trả về null nếu chuỗi sai định dạng hoặc không phải ngày có thật.
 */
export function parseRegulationEffectiveAt(effectiveDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(effectiveDate);
  if (!match) {
    return null;
  }

  const [, year, month, day] = match;
  const utc = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    utc.getUTCFullYear() !== Number(year) ||
    utc.getUTCMonth() !== Number(month) - 1 ||
    utc.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  const hour = String(REGULATION_NOTIFY_HOUR).padStart(2, '0');
  const date = new Date(`${effectiveDate}T${hour}:00:00+07:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Các quy định chưa tới ngày hiệu lực, sắp xếp theo thời điểm nhắc gần nhất. */
export function getUpcomingRegulationReminders(
  updates: readonly RegulationUpdate[],
  now: Date = new Date(),
): RegulationReminder[] {
  return updates
    .flatMap((update) => {
      const triggerDate = parseRegulationEffectiveAt(update.effectiveDate);
      if (!triggerDate || triggerDate.getTime() <= now.getTime()) {
        return [];
      }

      return [
        {
          identifier: `${REGULATION_NOTIFICATION_PREFIX}${update.id}`,
          title: 'Quy định mới có hiệu lực hôm nay',
          body: `${update.title}: ${update.summary}`,
          triggerDate,
        },
      ];
    })
    .sort((a, b) => a.triggerDate.getTime() - b.triggerDate.getTime());
}
