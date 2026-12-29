// فحص إمكانية الوصول بـ axe-core / Accessibility checks with axe-core
// يفشل فقط على المخالفات critical و serious؛ الباقي يظهر في التقرير.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const PAGES = ['/', '/glossary/', '/anatomy/'];

for (const path of PAGES) {
  test(`axe: no critical/serious violations on ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    if (results.violations.length > blocking.length) {
      console.log(
        `[axe] ${path}: ${results.violations.length - blocking.length} non-blocking violation(s): ` +
          results.violations
            .filter((v) => v.impact !== 'critical' && v.impact !== 'serious')
            .map((v) => `${v.id} (${v.impact})`)
            .join(', ')
      );
    }
    expect(
      blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`),
      `critical/serious axe violations on ${path}`
    ).toEqual([]);
  });
}
