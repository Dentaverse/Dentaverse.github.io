// اختبارات دخان أساسية على كل مقاس شاشة / Smoke tests per viewport
const { test, expect } = require('@playwright/test');

const PAGES = ['/', '/glossary/', '/anatomy/', '/anatomy/bank/'];

for (const path of PAGES) {
  test(`loads without horizontal overflow: ${path}`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response.status(), `${path} should return 200`).toBe(200);
    await expect(page).toHaveTitle(/.+/);

    // لا تمرير أفقي — أهم فحص موبايل
    const overflow = await page.evaluate(() => {
      const el = document.documentElement;
      return el.scrollWidth - el.clientWidth;
    });
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
  });
}

test('homepage is Arabic RTL with a visible heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('h1, h2').first()).toBeVisible();
});

test('no uncaught console errors on homepage', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(errors).toEqual([]);
});
