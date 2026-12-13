/**
 * Sinh toàn bộ icon của app từ 1 thiết kế vector duy nhất.
 * Chạy: npm run icons
 *
 * Ý tưởng: biển số xe trắng + kính lúp xanh có dấu tích.
 * - Biển số: nhận ra ngay đây là app tra cứu biển số, đúng bối cảnh Việt Nam.
 * - Kính lúp: hành động "tra cứu".
 * - Dấu tích: kết quả rõ ràng.
 * Hình khối lớn, tương phản cao, đọc được ở 48px cho người lớn tuổi.
 */
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const SIZE = 1024;

const NAVY = '#062B6F';
const BLUE = '#0A47B4';
const PLATE_FILL = '#F7FAFF';
const PLATE_EDGE = '#0A2F6B';
const GREEN = '#12A150';
const GREEN_DARK = '#0B7A3E';

const defs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${BLUE}" />
    <stop offset="1" stop-color="${NAVY}" />
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.42" r="0.62">
    <stop offset="0" stop-color="#4E8CF0" stop-opacity="0.5" />
    <stop offset="1" stop-color="#4E8CF0" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="green" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${GREEN}" />
    <stop offset="1" stop-color="${GREEN_DARK}" />
  </linearGradient>
</defs>`;

const background = `
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)" />
  <rect width="${SIZE}" height="${SIZE}" fill="url(#glow)" />`;

/** Biển số + kính lúp + dấu tích, vẽ trong hệ toạ độ 1024. */
const mark = `
  <rect x="120" y="300" width="620" height="380" rx="64"
    fill="${PLATE_FILL}" stroke="${PLATE_EDGE}" stroke-width="26" />
  <rect x="164" y="344" width="532" height="292" rx="40"
    fill="none" stroke="#C9DBF7" stroke-width="8" />
  <circle cx="690" cy="470" r="150" fill="none" stroke="url(#green)" stroke-width="48" />
  <circle cx="690" cy="470" r="126" fill="${PLATE_FILL}" />
  <path d="M828 610 L900 686" stroke="url(#green)" stroke-width="64" stroke-linecap="round" />
  <path d="M626 470 L672 516 L756 424" fill="none" stroke="url(#green)" stroke-width="42"
    stroke-linecap="round" stroke-linejoin="round" />`;

const centeredMark = `<g transform="translate(${SIZE / 2} ${SIZE / 2}) scale(0.62) translate(${-SIZE / 2} ${-SIZE / 2})">${mark}</g>`;

const fullIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  ${defs}${background}
  <g transform="translate(${SIZE / 2} ${SIZE / 2}) scale(1.02) translate(${-SIZE / 2} ${-SIZE / 2})">
    ${mark}
  </g>
</svg>`;

const adaptiveForeground = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  ${defs}${centeredMark}
</svg>`;

const adaptiveBackground = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  ${defs}${background}
</svg>`;

/**
 * Monochrome: một màu duy nhất, hệ thống tự tô.
 * Biển số là khối đặc, khoét lỗ tròn cho kính lúp, dấu tích nét trắng nằm trong lỗ.
 */
const monochrome = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <g transform="translate(${SIZE / 2} ${SIZE / 2}) scale(0.62) translate(${-SIZE / 2} ${-SIZE / 2})">
    <path fill="#FFFFFF" fill-rule="evenodd"
      d="M184 300h492a64 64 0 0 1 64 64v252a64 64 0 0 1-64 64h-492a64 64 0 0 1-64-64v-252a64 64 0 0 1 64-64z
         M690 344a126 126 0 1 0 0 252a126 126 0 1 0 0-252z" />
    <path d="M626 470 L672 516 L756 424" fill="none" stroke="#FFFFFF" stroke-width="42"
      stroke-linecap="round" stroke-linejoin="round" />
    <path d="M828 610 L900 686" stroke="#FFFFFF" stroke-width="64" stroke-linecap="round" />
  </g>
</svg>`;

const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  ${defs}
  <g transform="translate(${SIZE / 2} ${SIZE / 2}) scale(0.95) translate(${-SIZE / 2} ${-SIZE / 2})">
    ${mark}
  </g>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: SIZE, height: SIZE },
  deviceScaleFactor: 1,
});

async function render(svg, file, transparent = false) {
  await page.setContent(
    `<style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style>${svg}`,
    { waitUntil: 'load' },
  );
  await page.screenshot({
    path: file,
    omitBackground: transparent,
    clip: { x: 0, y: 0, width: SIZE, height: SIZE },
  });
}

const dir = 'assets/images';
await mkdir(dir, { recursive: true });

await render(fullIcon, `${dir}/icon.png`);
await render(adaptiveForeground, `${dir}/android-icon-foreground.png`, true);
await render(adaptiveBackground, `${dir}/android-icon-background.png`);
await render(monochrome, `${dir}/android-icon-monochrome.png`, true);
await render(splash, `${dir}/splash-icon.png`, true);

await run('sips', ['-z', '64', '64', `${dir}/icon.png`, '--out', `${dir}/favicon.png`]);

await browser.close();
await writeFile('assets/icon-source.svg', fullIcon, 'utf8');

console.log('Đã tạo icon trong assets/images và assets/icon-source.svg');
