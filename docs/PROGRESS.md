# Progress

A box is ticked only after its check was run and seen passing in a session.
Steps taken, newest last, are in the log at the bottom.

## Milestones

- [x] 1. Scaffold, tooling, `verify` runner, CI workflow
- [x] 2. Tokens, base styles, self-hosted fonts, layout shell (header, footer, theme)
- [x] 3. Content extraction script, Zod schemas, cross-file integrity, unit tests for the data
- [x] 4. Home page sections (hero + showcase, subjects, sessions, mentor, builder, FAQ, final CTA)
- [x] 5. Subject pages (timeline, topic links, concept panel, progress, next topic, deep links)
- [x] 6. Visual components (24 base + 29 variants, pause/play, reduced motion)
- [x] 7. Guides and calculators (transfer pricing, ROI vs RI)
- [x] 8. SEO: titles, descriptions, canonicals, OG/Twitter, PNG previews, sitemap, robots, favicons, 404
- [x] 9. Security headers, header-applying local server, deploy configs for every host
- [x] 10. Full end-to-end matrix (37 pages × 13 viewports × 3 engines, flows, modes, axe)
- [x] 11. Lighthouse thresholds
- [ ] 12. `npm run verify` green twice in a row; screenshots compared with the prototype

## Checks seen passing

| Check                     | Result                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| `lint`                    | pass                                                                                            |
| `typecheck`               | 0 errors                                                                                        |
| `test:unit`               | 121 / 121                                                                                       |
| `build:verify`            | 37 pages at `/` and at `/m4u/`                                                                  |
| `test:static`             | pass, both builds; largest page 20.9 KB gzipped (limit 100 KB)                                  |
| `test:e2e`, all 3 engines | Chromium 588/588, Firefox 588/588, WebKit 588/588 (1,764 total)                                 |
| `test:lighthouse`         | home 94, subject 100, guide 99 performance; accessibility, best practices, SEO 100 on all three |

## Log

1. Read the prototype, architecture guide and build prompt. Asked four questions (fonts, chips, contacts, host); answers in ASSUMPTIONS.md C1–C4.
2. Installed pinned dependencies. TypeScript held at 6 (D1).
3. Extracted 24 subjects, 210 topics and 10 guides from the prototype with `scripts/extract-prototype.mjs`; unit tests compare every field and every guide word with the prototype.
4. Ported the 53 visuals to TypeScript without inline styles; unit tests compare labels and geometry with the prototype.
5. Built pages and components; first build 37 pages, 0 inline scripts, 0 style attributes.
6. Compared screenshots at 375px and 1440px with the prototype; fixed breadcrumb centring, pause-button padding and showcase link text.
7. Static checks: fixed 442 redundant `for` attributes, 8 table headers without scope, 2 forms without submit (D21, D22).
8. Browser tests (Chromium): fixed 18 axe failures for the logo name (D20), a 327px overflow at 320px (D19), and a false overlap with the sticky header (D25).
9. Previous session ended while the full three-engine run was in progress. This session: re-ran lint, typecheck, unit, builds and static checks (all pass) and committed the pending fixes.
10. Full browser suite run engine by engine: 588/588 in Chromium (4.0 min), Firefox (8.0 min) and WebKit (5.5 min).
11. Lighthouse, first run: home 90, guide 84 (CLS 0.249, blocking time 430 ms on home).
    - Home root cause: 26 of 28 running animations, plus 5 SVG motion paths, belonged to the four invisible showcase slides. Stopped them (D29). Home 90 → 95.
    - Guide root cause: the breadcrumb fits on one line in the fallback font and wraps to two (+28 px) when Instrument Sans arrives.
    - Fix attempt 1: generated metric-matched fallback faces (D30). Paragraphs now match within 0.2%; shift unchanged.
    - Fix attempt 2: a second fallback measured on short labels (D31). Shift unchanged: the line is within 1% of its wrap point.
    - Fix attempt 3 (measured, not applied): forcing one-line breadcrumbs leaves 7 px for the current page at 320 px.
    - Conclusion: removing the font-swap shift needs a rule change (font-display or preload). Asked the developer.
12. Developer answered "as per the design". Preloaded the body font (D32), the one option that keeps the designed fonts on screen. Lighthouse: home 94, subject 100, guide 99; all thresholds pass.
13. v2 syllabus (design in `references/v2-design`): 24 subjects now have 517 topics (was 210), restructured stages, rewritten concepts, a topic search on every subject page, 51 new visuals (Financial Accounting, Managerial & Cost Accounting) and an activity-based costing article at `/articles/activity-based-costing/`. Generated by `npm run extract:v2` (D35–D44).
    - Every original topic is kept with its old progress key, so saved ticks and old `?topic=` links still work (unit and browser tests).
    - Built subject pages and the article were compared with the design markup region by region: identical apart from D41–D43.
    - Static checks failed once on "Harvard" in the article text; reworded (D42).
14. Article phase, Managerial & Cost Accounting (D45–D53): 13 articles at `/articles/<slug>/`, each with six sections and a sourced real-company case. 7 guides replaced; their addresses forward to the articles. Build: 43 pages + 7 forwarding pages.
    - Every number in every article is recomputed in `tests/unit/accuracy.test.ts`; `tests/unit/content.test.ts` checks section order, headings, opening visual and source links.
    - Company facts were checked against the cited pages before writing; unsupported figures were left out (e.g. Mobil's cash-flow figures, a GM profit estimate).
    - Four independent reviewers (3 articles each): all PASS WITH FIXES, no arithmetic errors. Fixed: claims credited to the wrong person or wider than the source (GM, AlixPartners, Best Buy labels, the car-maker study period), a wrong reason in the time-driven ABC survey comparison, the EVA growth test, and added missing course content (after-tax and multi-product break-even, the planned-volume overhead rate, the customer cost hierarchy, shadow price, scorecard initiatives).
    - Checks after fixes: lint, typecheck, 243 unit tests, static checks, Chromium browser suite 672/672.
15. Article phase, Corporate Finance (D54–D57): 13 articles, from time value of money to real options, each with six sections and a sourced real-world case. The `npv-irr` and `wacc` guides replaced; their addresses forward to the articles. Build: 54 pages + 9 forwarding pages.
    - Every number is recomputed in `tests/unit/accuracy.test.ts` (the old NPV and WACC guide checks moved to the articles).
    - Four independent reviewers (3–4 articles each): all PASS WITH FIXES, no arithmetic errors. Fixed: the Channel Tunnel debt at the 2006 bankruptcy (£6.2bn, not £8bn) and the study credited with the "better off" verdict, the profitability-index definition, the real-options option value ($227.3 by the stated formula), Ofwat's CAPM range, the Amazon letter example, the WACC sanity test, unlabelled readings (Toys "R" Us, Apple, DUCs), and added missing content (effective annual rate, credit spreads, sources of growth, pecking order, IRR by trial and error, the CMA redetermination).
    - Checks after fixes: lint, typecheck, 289 unit tests, static checks (54 pages + 9 forwarding pages), Chromium browser suite 829/829.
16. Article phase, Valuation & Financial Modelling (D58–D60): 13 articles, from the three-statement model to valuing loss-making growth firms, each with six sections and a sourced real-world case (Coca-Cola, Netflix, See's Candies, Twitter, Microsoft and Activision Blizzard, General Electric, Kraft Heinz, Uber). Build: 67 pages + 9 forwarding pages.
    - Every number is recomputed in `tests/unit/accuracy.test.ts`.
    - Four independent reviewers (3–4 articles each): all PASS WITH FIXES, no arithmetic errors. Fixed: a misleading Twitter comparison (deal multiples looked twice trading multiples mainly because they use 2021 rather than forecast 2023 EBITDA), the effect of tax on the loss-making firm's value (shown: $215.56m falls to $145.36m), totals shown as sums of rounded figures ($1,726.80m), a wrong reading of the sensitivity grid, Coca-Cola's minority-interest and restricted-cash lines, Damodaran's Uber bridge and share-count update, Kraft Heinz wording (funding of the dividend, shares fell 26% at the open), unsupported or unlabelled readings (GE, IATA, Activision's $1.5bn gap, implied growth), the Activision 10-K link, and missing glosses (EBITDA, DCF, PV, plug figure).
    - Checks after fixes: lint, typecheck, 338 unit tests, static checks (67 pages + 9 forwarding pages), Chromium browser suite 1016/1016.
17. Article phase, Financial Accounting (D61–D62): 13 articles, from the accounting equation to earnings quality, each opening with its topic's drawing and with a sourced real-world case (Apple, Satyam, Microsoft, Tesco, NVIDIA, ExxonMobil, the cloud giants' servers, Microsoft and Nokia, Citigroup, Walmart and Apple, Carillion). Build: 80 pages + 9 forwarding pages.
    - Every number is recomputed in `tests/unit/accuracy.test.ts`.
    - Four independent reviewers (3–4 articles each): all PASS WITH FIXES, no arithmetic errors. Fixed: US ASC 842 operating leases treated as if they were IFRS 16, the Microsoft–Nokia total read as a wrong sum ($5.1bn + $2.2bn is $7.3bn; other write-downs make $7.5bn), the deferred tax everyday example (a refund is current tax, not deferred tax), Carillion's cash story (slower supplier payments of £301.5m propped up cash flow; profit after tax £129.5m used like for like), the Tesco source date, unlabelled readings, and missing content (lower of cost and net realisable value, the LIFO conformity rule, IAS 16 reviews and parts, US vs IFRS impairment tests, temporary differences, the valuation allowance, leverage as all liabilities).
    - Checks after fixes: lint, typecheck, 379 unit tests, static checks (80 pages + 9 forwarding pages), Chromium browser suite 1203/1203.
18. Article phase, Business Statistics (D63–D66): 13 articles, from descriptive statistics to simple regression, each with six sections and a sourced real-world case (Goldman Sachs International, Cologuard, the UK Lotto, United Airlines, Motorola, the Gates Foundation, Gallup, Guinness, Amgen, Pfizer and BioNTech, Microsoft Bing, Google Flu Trends, the Big Mac index). The last guide (`hypothesis`) is replaced and forwards to its article. Build: 92 pages + 10 forwarding pages.

    - Every number is recomputed in `tests/unit/accuracy.test.ts`.

19. Wide interactive article design (D67–D70): the accounting equation article rebuilt to `design/article-redesign/PROMPT.md`, in light and dark mode, with a stepper, a five-slider sandbox, an Apple balance-sheet explorer (FY2024–FY2026), six interview questions and a quiz. Waiting for developer approval before the other Financial Accounting articles follow.
    - Contrast checked in both themes by `tests/unit/fx-contrast.test.ts`; the article joins the axe, layout-matrix and zoom checks, plus a flow test of every interactive.

20. Financial Accounting roadmap (D71–D72): three stages (8, 12 and 6 topics) in the old roadmap layout; 519 topics site-wide. The 12 old-design articles stay linked until each is rebuilt.
    - Checks: lint, typecheck, unit tests (roadmap order, kept progress keys, drawings and articles), static checks, and the Financial Accounting browser tests including axe in both themes.

21. Accounting information article (D73), the first Financial Accounting topic, in the wide design: a statement matcher on a taco truck’s four linked statements, a five-finding materiality stepper, an auditor sandbox (size first, then qualitative factors, per SAB 99), and NVIDIA’s real 10-K by reader, with FY2024–FY2026 figures and the 31-day filing. The roadmap now links it; 14 Financial Accounting articles, 66 site-wide.
    - Checks: number tests in `tests/unit/accuracy.test.ts` (statements tie, matcher answers, materiality verdicts, NVIDIA balances and dates), axe in both themes, layout matrix, zoom, no-JS reading, a flow test of every interactive and a roadmap test that opens both Stage 1 articles.
