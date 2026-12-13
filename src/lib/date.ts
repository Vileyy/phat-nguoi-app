/**
 * Ngày công bố của nguồn ở dạng `YYYY-MM-DD` → `DD/MM/YYYY` cho người Việt đọc.
 * Giữ nguyên chuỗi nếu không đúng dạng để không làm mất thông tin.
 */
export function formatDate(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) {
    return value;
  }

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
