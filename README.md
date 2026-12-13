# Phạt Nguội 24/7

Ứng dụng Expo (React Native) tra cứu phạt nguội theo biển số xe ô tô, xe máy và xe máy điện.

> **Nguồn dữ liệu:** app gọi API thật qua route nội bộ `src/app/api/lookup+api.ts`. Route này
> tổng hợp các đợt công bố vi phạm của CSGT từ vnetraffic.org (có cache 10 phút, tự làm mới mã
> truy cập khi hết hạn). Cổng chính thức của Cục CSGT yêu cầu xác thực VNeTraffic mức 2 và chưa
> mở API công khai, nên dữ liệu có thể chậm hơn thực tế vài ngày.

## Màn hình

| Route     | Nội dung                                                           |
| --------- | ------------------------------------------------------------------ |
| `/`       | Nhập biển số, chọn loại phương tiện (ô tô / xe máy / xe máy điện)  |
| `/result` | Danh sách vi phạm của biển số vừa tra cứu                          |
| `/detail` | Chi tiết một vi phạm: thời gian, hành vi, mức phạt, nơi giải quyết |
| `/fines`  | Bảng mức phạt tham khảo theo loại phương tiện                      |
| `/info`   | Giới thiệu ứng dụng, cách tra cứu, nguồn dữ liệu                   |

Kết quả tra cứu gần nhất được lưu trên máy 7 ngày, nên khi mất mạng app vẫn hiện lại kết quả đó
kèm nhãn "đang hiển thị bản lưu gần nhất". Nếu màn hình nào lỗi khi render, app hiện màn hình dự
phòng có nút "Thử lại" / "Về trang chủ" thay vì trắng màn hình.

Biển số có vi phạm để thử: `49A89074` (ô tô, 2 vi phạm). Biển số không có trong dữ liệu công bố sẽ
hiển thị trạng thái "Không tìm thấy vi phạm".

## Chạy dự án

```bash
bun install
bunx expo start          # iOS / Android
bunx expo start --web    # bản web dùng cho Playwright
```

## Icon

Toàn bộ icon (launcher, adaptive Android, monochrome, splash, favicon) được sinh từ một file SVG
nguồn bằng `bun run icons` — sửa thiết kế trong `scripts/generate-icons.mjs` rồi chạy lại.

## Deploy

| Thành phần      | Địa chỉ                                  |
| --------------- | ---------------------------------------- |
| Web + API route | https://phatnguoi247.expo.app            |
| API tra cứu     | https://phatnguoi247.expo.app/api/lookup |

Bản web và API được deploy lên Expo Hosting (project `@viley/phat-nguoi-app`):

```bash
bunx expo export --platform web   # xuất bản web + API route vào dist/
bunx eas-cli deploy --prod        # đẩy lên https://phatnguoi247.expo.app
```

App Android/iOS gọi API qua biến `EXPO_PUBLIC_API_URL` (đã set trong `eas.json` cho profile
`preview` và `production`; `src/lib/api.ts` cũng có sẵn địa chỉ mặc định). Build bản nội bộ để gửi
tester:

```bash
bunx eas-cli build -p android --profile preview   # APK
bunx eas-cli build -p android --profile production # AAB cho CH Play
```

## Kiểm tra chất lượng

Quy ước và tiêu chuẩn chi tiết nằm trong [AGENTS.md](./AGENTS.md). Chạy toàn bộ cổng kiểm tra:

```bash
bun run check           # lint + typecheck + format:check + unit test (Jest)
bun run test            # unit test
bun run test:e2e        # Playwright (tự bật expo web ở cổng 8081)
bun run test:e2e:ui     # Playwright UI mode
bun run format          # prettier --write .
bunx expo-doctor        # kiểm tra dependency/cấu hình (phải 20/20)
```

Lần đầu chạy test cần cài browser: `bunx playwright install chromium`.
E2E có thêm `e2e/ux.spec.ts` chặn các lỗi dành cho người lớn tuổi: chữ nhỏ hơn 13px,
nút nhỏ hơn 44px, tràn ngang trên màn 320px.

## Cấu trúc

```
src/
  app/            # route của expo-router (mỗi file là một màn hình)
  app/(tabs)/     # 3 tab chính: trang chủ, mức phạt, thông tin (giữ trạng thái khi đổi tab)
  app/api/        # route API phía server (proxy nguồn dữ liệu CSGT)
  components/     # screen shell, bottom nav, thẻ vi phạm, icon (app-icon)
  constants/      # màu sắc, spacing, danh sách loại phương tiện
  data/           # bảng mức phạt tham khảo
  lib/            # chuẩn hoá / định dạng biển số
  services/       # lớp truy vấn dữ liệu (có cache trong bộ nhớ 2 phút)
  types/          # kiểu dữ liệu dùng chung
test/             # unit test Jest (mirror của src/)
e2e/              # test Playwright (luồng chính + cổng UX cho người lớn tuổi)
```

## Ghi chú pháp lý

Kết quả chỉ mang tính tham khảo, không thay thế thông báo xử phạt của cơ quan có thẩm quyền.
Ứng dụng không thu thập thông tin cá nhân của người dùng.
