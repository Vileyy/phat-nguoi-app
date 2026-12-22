import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const OUT_DIR = path.resolve(process.cwd(), 'store/screenshots');
const PORT = Number(process.env.PORT ?? 8081);
const BASE_URL = `http://localhost:${PORT}`;

const FAKE_PLATE = '61A12345';
const FAKE_PLATE_DISPLAY = '61A-123.45';

const MOCK_FOUND = {
  plate: FAKE_PLATE,
  vehicleType: 'car',
  status: 'found',
  dataAsOf: '2026-10-31',
  checkedAt: '2026-12-02T11:21:06+07:00',
  officialUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
  sources: ['Phòng CSGT Công an tỉnh Bình Dương'],
  violations: [
    {
      id: 'vdemo1',
      plate: FAKE_PLATE,
      vehicleType: 'car',
      occurredAt: 'Từ 12/07 đến 15/09/2026',
      location: 'Đại lộ Bình Dương, TP. Thủ Dầu Một',
      behavior: 'Điều khiển xe rẽ trái tại nơi có biển báo cấm rẽ trái',
      detector: 'Phòng CSGT Công an tỉnh Bình Dương',
      resolutionPlace: 'Phòng CSGT Công an tỉnh Bình Dương',
      address: 'Số 01 đường Nguyễn Thị Minh Khai, Phú Hòa, Thủ Dầu Một',
      hotline: '0274 3822 309',
      hotlineNote: 'Số tiếp nhận phản ánh vi phạm',
      sourceLabel: 'Chi tiết kỳ công bố',
      sourceUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    },
    {
      id: 'vdemo2',
      plate: FAKE_PLATE,
      vehicleType: 'car',
      occurredAt: 'Từ 01/08 đến 31/08/2026',
      location: 'Quốc lộ 13, TP. Thuận An, Bình Dương',
      behavior: 'Điều khiển xe chạy quá tốc độ quy định từ 10 đến 20 km/h',
      detector: 'Phòng CSGT Công an tỉnh Bình Dương',
      resolutionPlace: 'Phòng CSGT Công an tỉnh Bình Dương',
      address: 'Số 01 đường Nguyễn Thị Minh Khai, Phú Hòa, Thủ Dầu Một',
      hotline: '0274 3822 309',
      hotlineNote: 'Số tiếp nhận phản ánh vi phạm',
      sourceLabel: 'Chi tiết kỳ công bố',
      sourceUrl: 'https://csgt.bocongan.gov.vn/tra-cuu-phat-nguoi',
    },
  ],
};

const SLIDES = [
  {
    file: '01-tra-cuu.png',
    badge: 'TRA CỨU NHANH',
    title: 'Nhập biển số xe<br/>Xem kết quả ngay',
    subtitle: 'Hỗ trợ ô tô, xe máy và xe máy điện',
  },
  {
    file: '02-ket-qua.png',
    badge: 'RÕ RÀNG & DỄ ĐỌC',
    title: 'Hiển thị rõ<br/>lỗi vi phạm nguội',
    subtitle: 'Chữ to rõ, dễ xem cho người lớn tuổi',
  },
  {
    file: '03-chi-tiet.png',
    badge: 'CHI TIẾT VI PHẠM',
    title: 'Biết rõ thời gian,<br/>địa điểm & nơi xử lý',
    subtitle: 'Có sẵn địa chỉ và số điện thoại liên hệ',
  },
  {
    file: '04-muc-phat.png',
    badge: 'NGHỊ ĐỊNH 168/2024',
    title: 'Tra cứu bảng mức phạt<br/>tham khảo nhanh chóng',
    subtitle: 'Phân loại rõ ràng theo từng loại xe',
  },
  {
    file: '05-gioi-thieu.png',
    badge: 'MINH BẠCH NGUỒN TIN',
    title: 'Không cần đăng nhập<br/>Lưu kết quả gần nhất 7 ngày',
    subtitle: 'Ứng dụng tham khảo, không phải ứng dụng chính thức của Cục CSGT',
  },
];

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server chưa sẵn sàng
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start within ${timeoutMs}ms`);
}

function buildFrameHtml(slide, imgBase64) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(165deg, #061b47 0%, #0d3b8c 45%, #1659c7 100%);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 64px 64px 56px 64px;
      position: relative;
    }
    .glow {
      position: absolute;
      top: -160px;
      right: -120px;
      width: 620px;
      height: 620px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(96, 165, 250, 0.28) 0%, rgba(96, 165, 250, 0) 70%);
      pointer-events: none;
    }
    .header {
      text-align: center;
      z-index: 2;
      max-width: 940px;
    }
    .badge {
      display: inline-block;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 999px;
      padding: 10px 26px;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: #dbeafe;
      margin-bottom: 28px;
    }
    h1 {
      font-size: 64px;
      font-weight: 800;
      line-height: 1.18;
      letter-spacing: -0.5px;
      margin-bottom: 20px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.22);
    }
    p {
      font-size: 32px;
      font-weight: 500;
      color: rgba(226, 238, 255, 0.9);
      line-height: 1.35;
    }
    .phone-wrap {
      z-index: 2;
      width: 636px;
      background: #0b1324;
      border-radius: 56px;
      padding: 16px;
      box-shadow:
        0 30px 90px rgba(2, 10, 32, 0.55),
        0 0 0 3px rgba(255, 255, 255, 0.18);
      overflow: hidden;
    }
    .phone-screen {
      width: 100%;
      border-radius: 42px;
      overflow: hidden;
      background: #ffffff;
    }
    .phone-screen img {
      width: 100%;
      height: auto;
      display: block;
    }
    .legal {
      z-index: 2;
      max-width: 940px;
      text-align: center;
      font-size: 22px;
      line-height: 1.45;
      font-weight: 500;
      color: #e2eeff;
      background: rgba(4, 24, 64, 0.38);
      border-radius: 18px;
      padding: 14px 28px;
    }
    .legal strong {
      color: #ffffff;
      font-weight: 700;
    }
  </style>
</head>
<body>
  <div class="glow"></div>
  <div class="header">
    <div class="badge">${slide.badge}</div>
    <h1>${slide.title}</h1>
    <p>${slide.subtitle}</p>
  </div>
  <div class="phone-wrap">
    <div class="phone-screen">
      <img src="data:image/png;base64,${imgBase64}" />
    </div>
  </div>
  <div class="legal">
    <strong>Ảnh minh họa.</strong> Ứng dụng tham khảo độc lập, không phải ứng dụng của Cục CSGT hay
    Bộ Công an. Cổng chính thức: <strong>csgt.bocongan.gov.vn</strong>
  </div>
</body>
</html>`;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const server = spawn('bunx', ['expo', 'start', '--web', '--port', String(PORT)], {
    stdio: 'ignore',
    detached: true,
  });

  try {
    await waitForServer(BASE_URL);

    const browser = await chromium.launch();
    const rawContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    const page = await rawContext.newPage();

    await page.route('**/api/lookup*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_FOUND),
      });
    });

    const rawBuffers = [];

    // 1. Màn hình Tra cứu
    await page.goto(BASE_URL, { waitUntil: 'load' });
    const input = page.locator('input').first();
    await input.waitFor({ state: 'visible', timeout: 45000 });
    await input.fill(FAKE_PLATE_DISPLAY);
    await page.waitForTimeout(400);
    rawBuffers.push(await page.screenshot());

    // 2. Màn hình Kết quả tra cứu
    await page.goto(`${BASE_URL}/result?plate=${FAKE_PLATE}&type=car`, {
      waitUntil: 'networkidle',
    });
    await page.waitForTimeout(1000);
    rawBuffers.push(await page.screenshot());

    // 3. Màn hình Chi tiết vi phạm
    await page.locator('text=Điều khiển xe rẽ trái').first().click();
    await page.waitForTimeout(800);
    rawBuffers.push(await page.screenshot());

    // 4. Màn hình Bảng mức phạt
    await page.goto(`${BASE_URL}/fines`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    rawBuffers.push(await page.screenshot());

    // 5. Màn hình Giới thiệu
    await page.goto(`${BASE_URL}/info`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    rawBuffers.push(await page.screenshot());

    await rawContext.close();

    // Render 5 ảnh khung Play Store 1080x1920
    const frameContext = await browser.newContext({
      viewport: { width: 1080, height: 1920 },
      deviceScaleFactor: 1,
    });
    const framePage = await frameContext.newPage();

    for (let i = 0; i < SLIDES.length; i++) {
      const html = buildFrameHtml(SLIDES[i], rawBuffers[i].toString('base64'));
      await framePage.setContent(html, { waitUntil: 'load' });
      await framePage.screenshot({ path: path.join(OUT_DIR, SLIDES[i].file) });
    }

    // Feature graphic 1024x500: cùng bố cục, kèm tuyên bố độc lập + nguồn chính thức.
    const iconBase64 = readFileSync('store/icon-512.png').toString('base64');
    await framePage.setViewportSize({ width: 1024, height: 500 });
    await framePage.setContent(
      `<!DOCTYPE html>
      <html lang="vi"><head><meta charset="utf-8" /><style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1024px; height: 500px; overflow: hidden; padding: 44px 56px;
          display: flex; align-items: center; gap: 44px;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
          background: linear-gradient(120deg, #061b47 0%, #0d3b8c 55%, #1659c7 100%);
          color: #fff;
        }
        .left { flex: 1; display: flex; flex-direction: column; gap: 14px; }
        .badge {
          align-self: flex-start; border: 1px solid rgba(255,255,255,0.28);
          background: rgba(255,255,255,0.16); border-radius: 999px;
          padding: 8px 20px; font-size: 18px; font-weight: 700; letter-spacing: 1px; color: #dbeafe;
        }
        h1 { font-size: 58px; line-height: 1.08; font-weight: 800; }
        p { font-size: 24px; line-height: 1.35; color: #dbeafe; }
        .pills { display: flex; gap: 12px; }
        .pill { font-size: 19px; font-weight: 700; padding: 8px 18px; border-radius: 10px; background: rgba(255,255,255,0.16); }
        .legal { align-self: flex-start; margin-top: 4px; font-size: 18px; line-height: 1.4; color: #e2eeff; background: rgba(4,24,64,0.38); border-radius: 12px; padding: 10px 16px; }
        .legal strong { color: #fff; }
        .icon { width: 300px; height: 300px; border-radius: 56px; overflow: hidden; flex: none; box-shadow: 0 24px 60px rgba(2,10,32,0.45), 0 0 0 3px rgba(255,255,255,0.2); }
        .icon img { width: 100%; height: 100%; display: block; }
      </style></head><body>
        <div class="left">
          <div class="badge">ỨNG DỤNG THAM KHẢO ĐỘC LẬP</div>
          <h1>Phạt Nguội 24/7</h1>
          <p>Kiểm tra vi phạm giao thông nhanh chóng, chữ lớn dễ đọc, miễn phí.</p>
          <div class="pills"><span class="pill">Ô tô</span><span class="pill">Xe máy</span><span class="pill">Xe máy điện</span></div>
          <div class="legal">Không phải ứng dụng của Cục CSGT hay Bộ Công an.<br />Cổng chính thức: <strong>csgt.bocongan.gov.vn</strong></div>
        </div>
        <div class="icon"><img src="data:image/png;base64,${iconBase64}" /></div>
      </body></html>`,
      { waitUntil: 'load' },
    );
    await framePage.screenshot({ path: 'store/feature-graphic.png' });

    await browser.close();
    console.log('Captured 5 Play Store screenshots and feature graphic to', OUT_DIR);
  } finally {
    try {
      process.kill(-server.pid);
    } catch {
      // ignore
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
