# Decisions

One line of choice, one line of why. Assumptions are in [ASSUMPTIONS.md](ASSUMPTIONS.md).

| #   | Decision                                                                                                    | Why                                                                                                                 |
| --- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| D1  | TypeScript 6, not 7                                                                                         | `@astrojs/check` and `typescript-eslint` do not yet support 7.                                                      |
| D2  | Node 26 in `.nvmrc`; `engines` ≥ 22.23.4                                                                    | 26 is the current LTS; 22.23.4 is Astro's minimum.                                                                  |
| D3  | Variable fonts (Fontsource), one file per family and subset                                                 | Developer asked for the exact design (4 weights) over the 2-weight rule. **Deviation from section 6.**              |
| D4  | Filter chips scroll sideways up to 920px, wrap above                                                        | Developer asked for the design, suited to every screen. **Deviation from "only tables, code and diagrams scroll".** |
| D5  | `@astrojs/markdown-satteri` added to configure Astro's default Markdown processor                           | Smart punctuation would change the prototype's characters.                                                          |
| D6  | `@fontsource/*` static fonts, a small WOFF unpacker and `@resvg/resvg-js` for preview images (dev only)     | The renderer cannot read WOFF2, and system fonts differ between machines.                                           |
| D7  | `vite.build.assetsInlineLimit: 0`                                                                           | Stops small scripts being inlined, which the CSP blocks.                                                            |
| D8  | Theme script imported as a `?url` asset                                                                     | External, blocking, content-hashed.                                                                                 |
| D9  | Topic ids are `t-<slug>`; deep links also accept `?topic=<stage>-<index>`                                   | The prefix avoids clashing with other element ids.                                                                  |
| D10 | Subjects and guides carry an `order` field                                                                  | Files have no inherent order; the prototype's order is meaningful.                                                  |
| D11 | Topic "buttons" are links styled as buttons                                                                 | They work without JavaScript and can be opened or shared.                                                           |
| D12 | All concept panels are in the HTML; JavaScript shows one                                                    | Progressive enhancement and search indexing.                                                                        |
| D13 | Showcase slides share one grid cell                                                                         | Rotating never shifts the layout.                                                                                   |
| D14 | Inline `style` attributes became classes (`d18`, `len60`, `data-area`)                                      | `style-src 'self'`. A unit test checks every delay class exists.                                                    |
| D15 | Moving dots are hidden under reduced motion                                                                 | Paused at time zero they pile up in a corner.                                                                       |
| D16 | Changes from the prototype's CSS are gathered in `adaptations.css`                                          | Easy to audit.                                                                                                      |
| D17 | Desktop concept panel is height-limited and scrolls                                                         | A sticky panel taller than the window hides its own buttons.                                                        |
| D18 | Logo tagline hidden below 400px                                                                             | Header would otherwise overflow at 320px.                                                                           |
| D19 | Roadmap topic tags may wrap                                                                                 | They widened a 320px screen to 327px (found by test).                                                               |
| D20 | Logo has no `aria-label`; hidden word "home" added                                                          | axe: accessible name must contain the visible text.                                                                 |
| D21 | Builder is a `div`, labels sit beside controls                                                              | It never submits (html-validate), and each control is named by its label only.                                      |
| D22 | Table headers have `scope="col"`; formula and table boxes are focusable regions                             | Valid, keyboard-scrollable tables.                                                                                  |
| D23 | Footer gains an honour-code sentence                                                                        | Required by the content policy; missing in the prototype.                                                           |
| D24 | CI audits runtime dependencies only (`npm audit --omit=dev`)                                                | The 4 moderate advisories come from `@lhci/cli`'s old `glob`, never shipped.                                        |
| D25 | Overlap test treats sticky elements as a separate layer only after scrolling                                | A stuck header over scrolled content is intended; at the top of the page detection is unchanged.                    |
| D26 | `verify` is a Node script with fixed `PUBLIC_*` values                                                      | Cross-platform and independent of a local `.env`.                                                                   |
| D27 | Lighthouse uses Playwright's Chromium                                                                       | Same browser on every machine.                                                                                      |
| D28 | `lib/data.ts` validates cross-file references                                                               | Per-file schemas cannot see other files.                                                                            |
| D29 | Invisible showcase slides do not animate; their SVG motion is paused                                        | They were 26 of 28 running animations on the home page (430 ms blocking time).                                      |
| D30 | Generated fallback faces (`size-adjust`, ascent/descent overrides) over Arial, Liberation Sans, Courier New | The architecture guide asks for matching fallback metrics, to limit shifts when web fonts swap in.                  |
| D31 | Short labels (breadcrumbs, nav, buttons, chips) use a fallback measured on labels                           | Capital-heavy labels are 2–4% wider than running text in Instrument Sans.                                           |

## Worked-example numbers

All were recomputed by `tests/unit/accuracy.test.ts`. No text needed correcting.
