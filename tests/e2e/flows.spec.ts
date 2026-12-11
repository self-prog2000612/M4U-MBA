/** What a visitor does, from search to message. */
import { expect, test } from '@playwright/test';
import { layoutProblems, watchProblems } from './support';

const wa = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
const SUBJECT = '/subjects/corporate-finance/';

test('search and filter subjects', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.subject:visible');
  await expect(cards).toHaveCount(24);
  await page.getByLabel('Search subjects and topics').fill('wacc');
  await expect(cards.first()).toContainText('Corporate Finance');
  expect(await cards.count()).toBeLessThan(24);
  await page.getByRole('button', { name: 'Marketing', exact: true }).click();
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('Nothing matches that.')).toBeVisible();
  await page.getByLabel('Search subjects and topics').fill('');
  await expect(cards).toHaveCount(2);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(cards).toHaveCount(24);
  await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('roadmap: open, select, tick, reload, next', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/');
  await page.locator('.subject', { hasText: 'Corporate Finance' }).first().click();
  await expect(page).toHaveURL(SUBJECT);
  const panel = page.locator('#panel .concept-item:visible');
  await expect(panel).toHaveCount(1);
  await expect(panel.getByRole('heading')).toHaveText('The goal of the firm');

  const wacc = page.locator('.node', { hasText: /^WACC/ });
  await wacc.click();
  await expect(wacc).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.node[aria-current="true"]')).toHaveCount(1);
  await expect(panel.getByRole('heading')).toHaveText('WACC');
  await expect(panel.getByRole('link', { name: 'Ask Amit about this' })).toHaveAttribute(
    'href',
    wa("Hi Amit, I'm stuck on WACC (Corporate Finance). Can you help 1:1?"),
  );
  await panel.getByLabel('I understand this topic').check();
  await expect(page.getByText('1 of 27 topics understood')).toBeVisible();
  await expect(wacc).toContainText('understood');

  await page.reload();
  await expect(page.getByText('1 of 27 topics understood')).toBeVisible();
  await expect(wacc).toHaveClass(/done/);
  await wacc.click();
  await expect(panel.getByLabel('I understand this topic')).toBeChecked();
  expect(await page.locator('#progBar').evaluate((el) => (el as HTMLElement).style.width)).toBe(
    '4%',
  );

  await panel.getByRole('button', { name: /^Next: Project cost of capital/ }).click();
  await expect(panel.getByRole('heading')).toHaveText('Project cost of capital');
  await expect(page.locator('.node[aria-current="true"]')).toContainText('Project cost of capital');

  await page.goto('/');
  await expect(page.locator('.subject', { hasText: 'Corporate Finance' }).first()).toContainText(
    '1 done',
  );
  expect(await problems()).toEqual([]);
});

test('every topic opens without layout problems on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(SUBJECT);
  const nodes = page.locator('.node');
  for (let i = 0; i < (await nodes.count()); i++) {
    await nodes.nth(i).click();
    await expect(page.locator('.concept-item:visible')).toHaveCount(1);
    expect(await layoutProblems(page)).toEqual([]);
  }
});

for (const [name, address, heading] of [
  // Links shared before the v2 syllabus keep working: WACC keeps its old key.
  ['an old ?topic=', `${SUBJECT}?topic=2-1`, 'WACC'],
  ['a new ?topic=', `${SUBJECT}?topic=n-real-options`, 'Real options'],
  ['#id', `${SUBJECT}#t-wacc`, 'WACC'],
] as const) {
  test(`deep link with ${name} opens the topic`, async ({ page }) => {
    await page.goto(address);
    await expect(page.locator('.concept-item:visible h2')).toHaveText(heading);
  });
}

test('progress saved before the v2 syllabus still counts', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('m4u-progress', JSON.stringify({ 'corporate-finance': ['2-1'] }));
  });
  await page.goto(SUBJECT);
  await expect(page.getByText('1 of 27 topics understood')).toBeVisible();
  await expect(page.locator('.node', { hasText: /^WACC/ })).toHaveClass(/done/);
});

test('topic search: filter, open with Enter, clear with Escape', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(SUBJECT);
  const box = page.getByLabel('Search topics in Corporate Finance');
  await expect(box).toHaveAttribute('placeholder', 'Search topics, e.g. npv, wacc, beta');
  const shown = page.locator('.node:visible');
  await expect(shown).toHaveCount(27);
  await page.locator('h1').click();
  await page.keyboard.press('/');
  await expect(box).toBeFocused();
  await box.fill('wacc');
  expect(await shown.count()).toBeLessThan(27);
  await expect(shown.first()).toContainText('WACC');
  await expect(shown.first().locator('mark')).toHaveText('WACC');
  await expect(page.locator('#topicSearchStatus')).toContainText('Press Enter to open “WACC”');
  await box.press('Enter');
  await expect(page.locator('.concept-item:visible h2')).toHaveText('WACC');
  await box.fill('dicsount rate'); // a typo still finds discounting topics
  expect(await shown.count()).toBeGreaterThan(0);
  await box.fill('zzzz');
  await expect(shown).toHaveCount(0);
  await expect(page.locator('#topicSearchStatus')).toContainText('No topic matches');
  await box.press('Escape');
  await expect(shown).toHaveCount(27);
  await expect(page.locator('.stage:visible')).toHaveCount(6);
  expect(await problems()).toEqual([]);
});

test('article link, calculator and next topic', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/subjects/managerial-and-cost-accounting/');
  const abc = page.locator('.node', { hasText: /^Activity-based costing/ });
  await expect(abc.locator('.ntag')).toHaveText(['Visual', 'Article']);
  await expect(page.getByRole('link', { name: 'Read the free guide' })).toHaveCount(0);
  await expect(page.locator('.stats')).toContainText('13 articles');
  await expect(page.locator('.node .ntag', { hasText: 'Article' })).toHaveCount(13);
  await abc.click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('/articles/activity-based-costing/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Activity-based costing (ABC)');
  // Every article of the subject is one click away.
  const siblings = page.getByRole('navigation', { name: 'Managerial & Cost Accounting articles' });
  await expect(siblings.getByRole('link')).toHaveCount(13);
  await expect(
    siblings.getByRole('link', { name: 'Activity-based costing (ABC)' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#oSC')).toHaveText('$79');
  await expect(page.locator('#oCC')).toHaveText('$390');
  await expect(page.locator('#oCP')).toHaveText('−$170,000');
  await expect(page.locator('#oV')).toHaveAttribute('data-tone', 'bad');
  await page.getByLabel('Costing method').selectOption('trad');
  await expect(page.locator('#oCC')).toHaveText('$180');
  await expect(page.locator('#oV')).toHaveAttribute('data-tone', 'warn');
  await page.getByLabel('Costing method').selectOption('abc');
  await page.getByLabel('Custom setups a year').fill('0');
  await page.getByLabel('Custom inspections a year').fill('0');
  await expect(page.locator('#oCC')).toHaveText('$120');
  await expect(page.locator('#oV')).toHaveAttribute('data-tone', 'good');
  await page.getByRole('link', { name: 'Next topic: Time-driven ABC →' }).click();
  await expect(page).toHaveURL('/subjects/managerial-and-cost-accounting/#t-time-driven-abc');
  await expect(page.locator('.concept-item:visible h2')).toHaveText('Time-driven ABC');
  expect(await problems()).toEqual([]);
});

test('corporate finance links its 13 articles', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(SUBJECT);
  await expect(page.getByRole('link', { name: 'Read the free guide' })).toHaveCount(0);
  await expect(page.locator('.stats')).toContainText('13 articles');
  await expect(page.locator('.node .ntag', { hasText: 'Article' })).toHaveCount(13);
  await page.locator('.node', { hasText: /^NPV and IRR/ }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('/articles/npv-and-irr/');
  const siblings = page.getByRole('navigation', { name: 'Corporate Finance articles' });
  await expect(siblings.getByRole('link')).toHaveCount(13);
  await expect(siblings.getByRole('link', { name: 'NPV and IRR' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(await problems()).toEqual([]);
});

test('valuation links its 13 articles', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/subjects/valuation-and-financial-modelling/');
  await expect(page.locator('.stats')).toContainText('13 articles');
  await expect(page.locator('.node .ntag', { hasText: 'Article' })).toHaveCount(13);
  await page.locator('.node', { hasText: /^DCF valuation/ }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('/articles/dcf-valuation/');
  const siblings = page.getByRole('navigation', {
    name: 'Valuation & Financial Modelling articles',
  });
  await expect(siblings.getByRole('link')).toHaveCount(13);
  expect(await problems()).toEqual([]);
});

test('financial accounting links its 14 articles', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/subjects/financial-accounting/');
  await expect(page.locator('.stats')).toContainText('14 articles');
  await expect(page.locator('.node .ntag', { hasText: 'Article' })).toHaveCount(14);
  await page.locator('.node', { hasText: /^Leases/ }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('/articles/leases/');
  const siblings = page.getByRole('navigation', { name: 'Financial Accounting articles' });
  await expect(siblings.getByRole('link')).toHaveCount(14);
  expect(await problems()).toEqual([]);
});

test('financial accounting roadmap opens the first two articles', async ({ page }) => {
  const problems = await watchProblems(page);
  for (const [topic, slug, title] of [
    ['Accounting information', 'accounting-information', 'Accounting information'],
    ['Accounting equation', 'accounting-equation', 'Accounting equation'],
  ] as const) {
    await page.goto('/subjects/financial-accounting/');
    await page.locator('.node', { hasText: new RegExp(`^${topic}`) }).click();
    await page
      .locator('.concept-item:visible')
      .getByRole('link', { name: 'Read the full article' })
      .click();
    await expect(page).toHaveURL(`/articles/${slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  }
  expect(await problems()).toEqual([]);
});

test('business statistics links its 13 articles', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/subjects/business-statistics/');
  await expect(page.locator('.stats')).toContainText('13 articles');
  await expect(page.locator('.node .ntag', { hasText: 'Article' })).toHaveCount(13);
  await page.locator('.node', { hasText: /^A\/B testing/ }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('/articles/ab-testing/');
  const siblings = page.getByRole('navigation', { name: 'Business Statistics articles' });
  await expect(siblings.getByRole('link')).toHaveCount(13);
  expect(await problems()).toEqual([]);
});

test('a deep link naming a built-in property is ignored', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(`${SUBJECT}?topic=constructor#__proto__`);
  await expect(page.locator('.concept-item:visible h2')).toHaveText('The goal of the firm');
  expect(await problems()).toEqual([]);
});

test('old guide addresses forward to the article that replaced them', async ({ page }) => {
  for (const [guide, article] of [
    ['allocation-abc', 'activity-based-costing'],
    ['tdabc', 'time-driven-abc'],
    ['relevant-costs', 'relevant-costs'],
    ['transfer-pricing', 'transfer-pricing'],
    ['roi-ri', 'roi-vs-residual-income'],
    ['eva', 'eva'],
    ['variances', 'variances'],
    ['npv-irr', 'npv-and-irr'],
    ['wacc', 'wacc'],
    ['hypothesis', 'hypothesis-tests'],
  ]) {
    await page.goto(`/guides/${guide}/`);
    await expect(page).toHaveURL(`/articles/${article}/`);
    await expect(page.locator('#real-company')).toBeVisible();
  }
});

test('transfer pricing calculator in its article', async ({ page }) => {
  await page.goto('/articles/transfer-pricing/');
  await expect(page.locator('#tpMin')).toHaveText('70');
  await expect(page.locator('.calc .verdict')).toContainText('No price works for both sides');
  await page.getByLabel('Seller capacity').selectOption('yes');
  await expect(page.locator('#tpMin')).toHaveText('40');
  await expect(page.locator('#tpMax')).toHaveText('65');
  await expect(page.locator('.calc .verdict')).toContainText('Any price from 40 to 65');
  await expect(page.locator('.calc .verdict')).toHaveAttribute('data-tone', 'good');
  await page.getByLabel("Buyer's outside price").fill('30');
  await expect(page.locator('.calc .verdict')).toHaveAttribute('data-tone', 'bad');
});

test('accounting equation: stepper, sandbox, Apple explorer and quiz', async ({ page }) => {
  await page.goto('/articles/accounting-equation/');
  // Wide design: left rail, equation strip, nothing wider than the screen.
  await expect(page.locator('.fx-strip')).toContainText('Assets = Liabilities + Equity');
  expect(await layoutProblems(page)).toEqual([]);

  await page.getByRole('button', { name: 'Repay $3,000 of the loan' }).click();
  await expect(page.locator('#fxMiniWhy')).toContainText('$27,000 = $6,000 + $21,000');

  await expect(page.locator('#fxCheck')).toHaveText('0 = 0 + 0  ✓ balanced');
  for (let i = 0; i < 6; i++) await page.locator('#fxNextStep').click();
  await expect(page.locator('#fxCheck')).toHaveText('120 = 48 + 72  ✓ balanced');
  await expect(page.locator('#fxLedger tbody tr').nth(5)).toHaveClass(/fx-on/);
  await page.locator('#fxPrev').click();
  await expect(page.locator('#fxCheck')).toHaveText('132 = 60 + 72  ✓ balanced');

  await page.getByLabel('Profit from sales, received in cash').fill('25');
  await expect(page.locator('#fxSbEq')).toHaveText('$145k = $60k + $85k ✓');
  await expect(page.locator('#fxSbMoved')).toContainText('Profit kept +25');

  await page.locator('#fxApple tr[data-k="ppe"]').focus();
  await expect(page.locator('#fxExplain')).toContainText('$45,680m');
  await expect(page.locator('#fxExplain')).toContainText('12.5% of total assets');
  await expect(page.locator('#fxArrowPath')).toHaveAttribute('d', /^M/);
  await page.getByRole('button', { name: 'FY2026' }).click();
  await expect(page.locator('#fxSplit')).toContainText('Equity 27.7%');

  await page.getByText('Show the worked answer').first().click();
  await expect(page.getByText('Assets −7.5 = Liabilities 0 + Equity −7.5 ✓')).toBeVisible();

  await page.getByLabel('Assets +$50k, Liabilities +$50k').check();
  await page.getByLabel('Assets −$20k, Equity −$20k').check();
  await page.getByLabel('Lenders and suppliers fund most of its assets').check();
  await expect(page.locator('#fxScore')).toHaveText('You got 3 of 3.');
});

test('accounting information: matcher, findings, auditor sandbox, NVIDIA lens and quiz', async ({
  page,
}) => {
  await page.goto('/articles/accounting-information/');
  await expect(page.locator('.fx-strip')).toContainText('Useful = Relevant + Faithful');
  expect(await layoutProblems(page)).toEqual([]);

  // Interactive 1: the right statement lights up the right line.
  await expect(page.locator('#fxMatchQ')).toHaveText(
    'How much cash does the truck have at the end of the year?',
  );
  await page.getByRole('button', { name: 'Pick: Income statement' }).click();
  await expect(page.locator('#fxMatchWhy')).toContainText('Not quite: it is the balance sheet');
  await expect(page.locator('tr[data-row="bs-cash"]')).toHaveClass(/fx-on/);
  await page.getByRole('button', { name: 'Next question →' }).click();
  await page.getByRole('button', { name: 'Pick: Income statement' }).click();
  await expect(page.locator('#fxMatchWhy')).toContainText('✓ Right.');
  await expect(page.locator('#fxMatchScore')).toHaveText('· 1 of 2 right');

  // Interactive 2: five findings.
  await expect(page.locator('#fxMatEq')).toHaveText('30 ÷ 2,000 = 1.5%');
  await expect(page.locator('#fxMatVerdict')).toHaveText('✓ Not material');
  await page.locator('#fxMatNext').click();
  await expect(page.locator('#fxMatEq')).toHaveText('150 ÷ 2,000 = 7.5%');
  await expect(page.locator('#fxMatVerdict')).toHaveText('✗ Material');
  for (let i = 0; i < 3; i++) await page.locator('#fxMatNext').click();
  await expect(page.locator('#fxMatEq')).toHaveText('40 ÷ 2,000 = 2.0%');
  await expect(page.locator('#fxMatVerdict')).toHaveText('✗ Material');
  await expect(page.locator('#fxMatNext')).toBeDisabled();

  // Interactive 3: size first, then judgement.
  await expect(page.locator('#fxMsEq')).toHaveText('90 ÷ 2,000 = 4.5%');
  await expect(page.locator('#fxMsVerdict')).toHaveText('✓ Not material on its own');
  await page.getByLabel('Error that overstates profit').fill('40');
  await page.getByRole('checkbox', { name: 'It hides a broken loan agreement' }).check();
  await expect(page.locator('#fxMsVerdict')).toHaveText('✗ Material: correct it');
  await expect(page.locator('#fxMsWhy')).toContainText('It hides a broken loan agreement.');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('#fxMsEq')).toHaveText('90 ÷ 2,000 = 4.5%');

  // NVIDIA: each reader sees their parts of the 10-K.
  await expect(page.locator('#fxLensA')).toContainText('$130,497m');
  await page.getByRole('button', { name: 'Lender' }).click();
  await expect(page.locator('#fxLensQ')).toHaveText('“Can it pay me back?”');
  await expect(page.locator('#fxLensA')).toContainText('$43,210m');
  await expect(page.locator('#fx10k li[data-item="bs"]')).toHaveClass(/fx-on/);
  await expect(page.locator('#fx10k li[data-item="is"]')).not.toHaveClass(/fx-on/);
  await page.locator('#fxBars').scrollIntoViewIfNeeded();
  await expect(page.locator('#fxBars .fx-bar')).toHaveCount(9);

  await page.getByText('Show the worked answer').nth(3).click();
  await expect(
    page.getByText('Below 5%, so check the qualitative factors before deciding'),
  ).toBeVisible();

  await page.getByLabel('Whether the company can repay: cash, debts and cash flow').check();
  await page.getByLabel('Balance sheet', { exact: true }).check();
  await page.getByLabel('It can be, if it hides a broken loan agreement').check();
  await expect(page.locator('#fxScore')).toHaveText('You got 3 of 3 right.');
});

test('ROI and residual income calculator', async ({ page }) => {
  await page.goto('/articles/roi-vs-residual-income/');
  await expect(page.locator('#roiOut')).toHaveText('20.0% → 18.6%');
  await expect(page.locator('#riOut')).toHaveText('120 → 138');
  await expect(page.locator('#projRoi')).toHaveText('15.0%');
  await expect(page.locator('#projRi')).toHaveText('18');
  await expect(page.locator('.calc .verdict')).toHaveAttribute('data-tone', 'warn');
  await page.getByLabel('Project income').fill('180');
  await expect(page.locator('#projRoi')).toHaveText('30.0%');
  await expect(page.locator('.calc .verdict')).toHaveAttribute('data-tone', 'good');
});

test('message builder builds the exact WhatsApp link', async ({ page }) => {
  await page.goto('/#message');
  const send = page.getByRole('link', { name: 'Send on WhatsApp' });
  await expect(send).toHaveAttribute(
    'href',
    wa(
      "Hi Amit, I'm an MBA student and I'd like 1:1 help with Corporate Finance. I need help this week.",
    ),
  );
  const payload = '<img src=x onerror=alert(1)>';
  await page.getByLabel('Subject', { exact: true }).selectOption('Strategy');
  await page.getByLabel('Topic (optional)').fill(payload);
  await page.getByRole('button', { name: 'Before my exam' }).click();
  const expected = `Hi Amit, I'm an MBA student and I'd like 1:1 help with Strategy (${payload}). I need help before my exam.`;
  await expect(send).toHaveAttribute('href', wa(expected));
  await expect(page.locator('#bPreview')).toHaveText(expected);
  await expect(page.locator('#bPreview img')).toHaveCount(0);
  await expect(send).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(send).toHaveAttribute('target', '_blank');
});

test('theme persists across reloads without a flash', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  // Record the theme at the moment <body> first appears, which is before anything is painted.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as unknown as { __early: string }).__early =
        document.documentElement.dataset['theme'] ?? 'unset';
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  const early = () => page.evaluate(() => (window as unknown as { __early: string }).__early);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.goto('/');
  expect(await early()).toBe('unset');
  const light = await background();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  const dark = await background();
  expect(dark).not.toBe(light);
  await page.reload();
  expect(await early()).toBe('dark');
  expect(await background()).toBe(dark);
  await page.goto('/policies/');
  expect(await early()).toBe('dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  expect(await early()).toBe('light');
});

test('the system dark setting is the default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('hero showcase rotates, can be chosen and paused', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const title = page.locator('.slide:not([hidden]) .sc-head b');
  await expect(title).toHaveText('WACC');
  await page.clock.runFor(6600);
  await expect(title).toHaveText('Transfer pricing');
  await page.getByRole('button', { name: 'Show Option payoffs' }).click();
  await expect(title).toHaveText('Option payoffs');
  await expect(page.locator('.sc-link:visible')).toHaveAttribute(
    'href',
    '/subjects/options-derivatives-and-risk/',
  );

  const viz = page.locator('.slide:not([hidden]) .viz');
  await viz.getByRole('button', { name: 'Pause animation' }).click();
  await expect(viz).toHaveClass(/paused/);
  await expect(viz.getByRole('button', { name: 'Play animation' })).toBeVisible();
  expect(
    await viz
      .locator('svg[viewBox="0 0 320 200"]')
      .evaluate((s) => (s as SVGSVGElement).animationsPaused()),
  ).toBe(true);
  await page.clock.runFor(14000);
  await expect(title).toHaveText('Option payoffs');
  await viz.getByRole('button', { name: 'Play animation' }).click();
  await page.clock.runFor(6600);
  await expect(title).not.toHaveText('Option payoffs');
});

test('security headers are served and unknown pages are friendly', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  const headers = response!.headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("We couldn't find that page.");
});

test('works under a sub-folder', async ({ page }) => {
  const problems = await watchProblems(page);
  const missing: string[] = [];
  page.on('response', (r) => {
    if (r.status() >= 400) missing.push(r.url());
  });
  await page.goto('http://localhost:4311/m4u/');
  await page.locator('.subject', { hasText: 'Corporate Finance' }).first().click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/subjects/corporate-finance/');
  await page.locator('.node', { hasText: /^WACC/ }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the full article' })
    .click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/articles/wacc/');
  await page.getByRole('link', { name: /m4u.*home$/ }).click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/');
  expect(missing).toEqual([]);
  expect(await problems()).toEqual([]);
});
