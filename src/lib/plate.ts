const PLATE_PATTERN = /^\d{2}[A-Z]{1,2}\d{4,6}$/;

export function normalizePlate(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidPlate(value: string): boolean {
  return PLATE_PATTERN.test(normalizePlate(value));
}

/** 29A12345 -> 29A-123.45, 29B112345 -> 29B1-123.45 */
export function formatPlate(value: string): string {
  const plate = normalizePlate(value);
  if (plate.length < 7) {
    return plate;
  }
  const head = plate.slice(0, -5);
  const tail = plate.slice(-5);
  if (tail.length === 5) {
    return `${head}-${tail.slice(0, 3)}.${tail.slice(3)}`;
  }
  return `${head}-${tail}`;
}

export function formatAmount(amount: number): string {
  if (amount <= 0) {
    return 'Không có';
  }
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${grouped} đ`;
}
