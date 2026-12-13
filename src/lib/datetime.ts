const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Giờ trên máy người dùng → `Chủ nhật, 13/12/2026 · 17:45`. */
export function formatDateTime(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    return '--:--';
  }

  const weekday = WEEKDAYS[date.getDay()];
  const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${weekday}, ${day} · ${time}`;
}
