/**
 * `useLocalSearchParams` trả `string | string[]` cho query param: một link có
 * `?plate=a&plate=b` sẽ thành mảng. Chỉ lấy giá trị đầu để màn hình không nhận
 * mảng vào hàm xử lý chuỗi (trước đây gây trắng màn hình).
 */
export function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}
