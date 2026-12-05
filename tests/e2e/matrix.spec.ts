/** Every page at every viewport, in every browser. */
import { expect, test } from '@playwright/test';
import {
  expectFooterReachable,
  layoutProblems,
  pageName,
  PAGES,
  settle,
  VIEWPORTS,
  watchProblems,
} from './support';

for (const [width, height] of VIEWPORTS) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height } });

    for (const path of PAGES) {
      test(`layout ${path}`, async ({ page, browserName }) => {
        const problems = await watchProblems(page);
        await page.goto(path);
        await settle(page);
        expect(await layoutProblems(page)).toEqual([]);
        await expectFooterReachable(page);
        expect(await problems()).toEqual([]);

        // Review artifacts, one engine only. Taken last: capturing injects styles of its own.
        if (browserName === 'chromium') {
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          for (const scheme of ['light', 'dark'] as const) {
            await page.emulateMedia({ colorScheme: scheme });
            await page.screenshot({
              path: `test-results/screens/${pageName(path)}/${width}x${height}-${scheme}.png`,
              fullPage: true,
              animations: 'disabled',
            });
          }
        }
      });
    }
  });
}
