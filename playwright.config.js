// Playwright config — مقاسات موبايلات متعددة + ديسكتوب
// التثبيت (مرة واحدة):  npm install && npx playwright install --with-deps chromium
// التشغيل:               npm test
const { defineConfig, devices } = require('@playwright/test');

const PORT = 4173;
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;

// عرض الشاشة × الارتفاع — من أصغر موبايل شائع حتى الديسكتوب
const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 740 },   // Galaxy / small Android
  { name: 'mobile-390', width: 390, height: 844 },   // iPhone 14/15
  { name: 'mobile-412', width: 412, height: 915 },   // Pixel / large Android
  { name: 'tablet-768', width: 768, height: 1024 },  // iPad portrait
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['list']] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: VIEWPORTS.map((v) => ({
    name: v.name,
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: v.width, height: v.height },
      isMobile: v.width < 768,
      hasTouch: v.width < 768,
    },
  })),
  // يقدّم الموقع الثابت محليًا أثناء الاختبار (يُلغى لو BASE_URL خارجي)
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `python3 -m http.server ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
