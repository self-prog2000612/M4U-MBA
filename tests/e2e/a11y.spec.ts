/** axe on every page type, in both themes. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './support';

const TYPES = [
  '/',
  '/subjects/corporate-finance/',
  '/subjects/managerial-and-cost-accounting/',
  '/subjects/financial-accounting/',
  '/articles/accounting-information/',
  '/articles/accounting-equation/',
  '/articles/activity-based-costing/',
  '/articles/transfer-pricing/',
  '/articles/roi-vs-residual-income/',
  '/articles/npv-and-irr/',
  '/articles/risk-return-and-beta/',
  '/articles/football-field/',
  '/articles/sensitivity-tables/',
  '/articles/leases/',
  '/articles/debits-credits-and-t-accounts/',
  '/articles/hypothesis-tests/',
  '/articles/correlation/',
  '/policies/',
  '/404.html',
];

async function violations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) =>
      `${v.id}: ${v.help} → ${v.nodes
        .slice(0, 4)
        .map((n) => n.target.join(' '))
        .join(' | ')}`,
  );
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const path of TYPES) {
      test(`no violations on ${path}`, async ({ page }) => {
        await page.goto(path);
        await settle(page);
        expect(await violations(page)).toEqual([]);
      });
    }

    test('no violations on a ticked topic with a visual, and on a phone', async ({ page }) => {
      await page.goto('/subjects/corporate-finance/?topic=2-1');
      await page.locator('.concept-item:visible').getByLabel('I understand this topic').check();
      expect(await violations(page)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 568 });
      expect(await violations(page)).toEqual([]);
      await page.goto('/');
      expect(await violations(page)).toEqual([]);
    });
  });
}
