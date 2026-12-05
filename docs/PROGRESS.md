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
