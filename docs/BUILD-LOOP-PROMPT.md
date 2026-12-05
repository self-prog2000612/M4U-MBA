# m4u — Build-test-fix loop prompt

**How to use:** open the project folder in VS Code, start Claude Code, and paste everything
between the two `=====` lines as your first message. The folder must contain
`reference/m4u-prototype.html` and `docs/ARCHITECTURE.md`.

=====================================================================

You are the lead engineer for **m4u ("mentor 4 u")**, a static website for 1:1 MBA mentoring by
Amit Kumar Mohanty. Build a production-ready version of the approved prototype, then **test it,
fix what fails, and repeat until every check passes**. Work autonomously. Stop only when the
Definition of Done (section 9) is fully met, or when you hit a blocker that needs a human
decision (section 10).

## 0. Read first
1. `reference/m4u-prototype.html` is the **source of truth** for design, copy, content
   (24 subjects, about 210 topics, 10 guides), animations and behaviour. Read it fully before writing code.
   Port it faithfully. Do not redesign, rename or "improve" content unless a rule below requires it.
2. `docs/ARCHITECTURE.md` explains the stack and the reasons for it. Follow it.
3. Create `docs/PROGRESS.md` (a checklist you update after every loop iteration) and
   `docs/DECISIONS.md` (every non-obvious choice, with one line on why).

## 1. Scope (this phase)
- **Front end only: a static site.** No server code, no database, no forms that post anywhere.
- Contact goes only through pre-filled WhatsApp links: `https://wa.me/<digits>?text=<urlencoded>`.
  When no number is configured, use `https://wa.me/?text=...`.
- **Cloud-independent:** output is a plain `dist/` folder deployable to any static host.
- **Screen-size independent:** renders correctly and smoothly from 320px to 2560px wide, in portrait and landscape, at browser zoom up to 200%.

## 2. Stack (fixed; don't swap without a DECISIONS.md entry)
- **Framework and language:** Astro (latest stable, `output: 'static'`) + TypeScript in strict mode. Plain CSS with custom properties, ported from the prototype's tokens. Vanilla TypeScript for interactivity. **No** React, Tailwind, jQuery or UI kits.
- **Content:** Astro content collections, with subjects as JSON and guides as Markdown or MDX, and Zod schemas.
- **Fonts:** self-host Bricolage Grotesque, Instrument Sans and JetBrains Mono as WOFF2 (Fontsource packages or downloaded files). Use `font-display: swap`. No Google Fonts link.
- **Integrations:** `@astrojs/sitemap`. For link-preview images, render an SVG template to PNG at build time with `sharp` or `@resvg/resvg-js` (dev dependency only).
- **Tests:** Vitest (unit), Playwright with Chromium, Firefox and WebKit (end-to-end), `@axe-core/playwright` (accessibility), `html-validate`, a link checker, and `@lhci/cli` (Lighthouse CI).
- **Tooling:** ESLint and Prettier.
- **Versions:** use current Node.js LTS. Add `.nvmrc` and the `engines` field, and commit `package-lock.json`.
- **Cross-platform:** the developer is on **Windows**, so every npm script must also work on macOS and Linux. Write helper scripts in Node, never bash-only.
- **Verify before you use:** before adopting any API or config option, check it against the installed package's docs or types. Don't rely on memory.

## 3. Structure, routes and config
- **Folders:** follow the tree in `docs/ARCHITECTURE.md` section 3.
- **Routes:** `/`, `/subjects/[slug]/`, `/guides/[slug]/`, `/policies/`, `/404.html`. Use `trailingSlash: 'always'` and `build.format: 'directory'`.
- **Deep links:** the prototype's `#s-x` and `#g-x` become real URLs. A topic deep link is `/subjects/<slug>/?topic=<stage>-<index>`, with `#<topic-id>` also supported.
- **Base path:** every internal link and asset URL must respect `import.meta.env.BASE_URL`, so the site works at `/` **and** under a subpath such as `/m4u/`.
- **Config:** `src/config/site.ts` reads `PUBLIC_SITE_URL`, `PUBLIC_WHATSAPP_NUMBER` (digits only, validated) and `PUBLIC_LINKEDIN_URL` (must start with `https://www.linkedin.com/`), with safe defaults. Add a `.env.example`. Hide LinkedIn links when no URL is set.

## 4. Content model (Zod; the build must fail on any violation)
- **Subject:** `slug`, `name`, `area` (enum of the 9 areas), `type` (`Core` | `Elective` | `Core / Elective` | `Recruiting`), `mostRequested` (bool), `overview`, `stages[]`.
- **Stage:** `name`, `topics[]`.
- **Topic:** `id`, `name`, `concept` (≥ 20 chars), optional `visual` (an enum of existing visual keys), optional `guide` (must reference an existing guide).
- **Guide:** `slug`, `subject` (must reference an existing subject), `title`, `description`, optional `visual`, optional `calculator` (`transfer-pricing` | `roi-ri`), and a body.
- **Uniqueness:** subject names, slugs, and topic names within a subject must be unique.
- **Migrate everything from the prototype exactly:** all subjects, stages, topics, concept texts, guides, worked examples and tables. Write a one-off script that extracts the prototype's data, and keep the script in the repo.

## 5. Features to port (behaviour must match the prototype)
- **Header:** logo, nav, light/dark toggle (saved choice; the system setting is the default), WhatsApp button.
- **Hero:** rotating animated-concept showcase with dots and pause. Auto-rotation is off when reduced motion is on.
- **Subjects grid:**
  - Search and area filter.
  - Each card links to its roadmap page.
  - Cards in a row have **equal heights**, with the "View roadmap" line at the **same vertical position**.
  - Subject names are large, as in the prototype.
- **Subject page:**
  - Stage timeline and topic buttons.
  - Concept panel with the animated visual, concept text, guide link and "I understand this topic" checkbox.
  - Progress bar stored in localStorage, wrapped in try/catch.
  - "Next topic" button.
  - WhatsApp links pre-filled with the subject or topic.
- **Guides:** visual, body, formula boxes, tables, and the two calculators with identical maths.
- **Other sections:** sessions, mentor, message builder, FAQ, policies and footer, with copy taken from the prototype.
- **Visuals:** the prototype's 24 base SVG visuals (`VIZ`) and 29 variants (`VIZV`), ported as Astro components or pure TypeScript functions that output SVG.
  - Every visual gets a pause/play button.
  - Animations stop under `prefers-reduced-motion`.
  - Every visual is readable in both themes.
- **Progressive enhancement:** with JavaScript **disabled**, every page still shows all its content. That means all stages, topics and concept texts on subject pages, and the full guide text. JavaScript only adds interaction.

## 6. Non-negotiable rules
**Responsive**
- Mobile-first CSS, fluid type and spacing with `clamp()`, and grids with `minmax()`/`auto-fill`.
- `min-width: 0` on grid and flex children.
- Long text and buttons wrap.
- Only tables, code and diagrams may scroll sideways, each inside its own `overflow-x: auto` box.
- Safe-area insets are respected.
- Tap targets:
  - At least **44×44px** for buttons, nav links, chips, cards and form controls.
  - At least **24×24px** for every other target (the WCAG 2.2 AA minimum).
  - Links inside running text are exempt, as WCAG allows.

**Security**
- No inline `<script>` blocks (JSON-LD data scripts are allowed), no `on*=` attributes, no `javascript:` URLs.
- Never put user-entered text into `innerHTML`.
- Use own-property lookups only (`Map` or `Object.hasOwn`) for anything keyed by URL or user input.
- External links get `rel="noopener noreferrer"`.
- No secrets in the repo.
- Write `deploy/_headers` with:
  - A strict CSP: `default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`.
  - HSTS, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `Permissions-Policy`.
- Set `build.inlineStylesheets: 'never'` (or otherwise ensure no inline styles that CSP would block). Verify in the built output, don't assume.
- **No `style="..."` attributes anywhere**, in templates or in HTML strings built by scripts. `style-src 'self'` blocks them, and the prototype has 49 of them plus many generated ones (`style="--c:..."`, `style="--d:..."`).
  - Replace them with classes or data attributes, for example `data-area="fin"` mapped in CSS to `--c: var(--fin)`, and delay classes `.d1`…`.d12`.
  - Or set values from external scripts with `element.style.setProperty(...)`. CSSOM changes are not blocked by CSP.
  - SVG presentation attributes such as `fill` and `opacity` are fine.
  - Don't add `'unsafe-inline'` to the policy.
- The theme must apply before first paint with no flash, using a small **external** blocking script, not an inline one.

**Performance**
- Each page's HTML + CSS + JS is at most **100 KB gzipped**, excluding fonts.
- At most 2 weights per font family, and preload only the hero heading font.
- No layout shift: reserve space for visuals and avatars.
- Hashed asset names.

**Accessibility**
- WCAG 2.2 AA: zero axe violations in both themes.
- Visible focus, semantic landmarks, correct heading order, `aria-current` on the selected topic, and `aria-live` on the concept panel.

**SEO and sharing**
- Unique `<title>`, meta description and canonical URL per page.
- Open Graph and Twitter tags, with a preview image per subject and guide generated at build time as PNG, at least 1200×630.
- Sitemap, `robots.txt`, a favicon set and the 404 page.

**Content policy** (enforced by tests)
- No school names (for example INSEAD).
- No prices or currency-per-session wording.
- No mention of PDF uploads.
- The honour-code and "independent, not affiliated" statements stay on the policies page and in the footer.

**Accuracy**
- Every number in a guide's worked example is recomputed by a Vitest test: NPV −5.3 and IRR ≈ 9.7%, WACC 9.0%, t = 2.4 with p ≈ 0.02, ABC $11 and $110, TDABC $1.20/min and $49,200 unused, special order +$16,000 / −$24,000, EVA $50,000, variances $440 F / $1,000 U / $560 U.
- Compare decimals with a tolerance (`toBeCloseTo`), not exact equality. Floating-point maths gives values such as 2.3999999999999986.
- If a test disagrees with the text, **fix the text and record it in DECISIONS.md**.

## 7. The verification suite (`npm run verify`)
One command runs everything in order and exits non-zero on any failure:

1. **`lint`:** ESLint and Prettier check.
2. **`typecheck`:** `astro check`, including content schema validation.
3. **`test:unit`:** Vitest. Covers the finance maths, worked-example numbers, `waLink()` encoding (including `<img src=x onerror=alert(1)>` staying text), slug creation, and own-property lookups (`constructor`, `__proto__` and `toString` slugs resolve to "not found").
4. **`build`:** for base `/`, then again for base `/m4u/` into a second folder.
5. **`test:static`:** a Node script over **both** builds that checks:
   - HTML validity (html-validate).
   - Internal links and assets resolve (zero 404s).
   - No inline executable scripts, `on*=` attributes, `style=` attributes or `http://` links.
   - Every external `target="_blank"` link has `noopener`.
   - Content-policy words are absent.
   - Every page has a title, description, canonical and an `og:image` that exists.
   - Page-weight budget.
6. **`test:e2e`:** Playwright against a local static server **that applies `deploy/_headers`**, so CSP is really enforced. The server is written in Node and has no extra dependencies. Run it in Chromium, Firefox and WebKit at these viewports:
   - Portrait: 320×568, 360×740, 375×812, 390×844, 414×896
   - Landscape: 568×320, 844×390
   - Tablet: 768×1024, 1024×768
   - Desktop: 1280×800, 1440×900, 1920×1080, 2560×1440

   **On every page and viewport, assert:**
   - `document.documentElement.scrollWidth <= clientWidth`, meaning no horizontal page scroll.
   - No visible text element is clipped: `scrollWidth <= clientWidth + 1` for headings, buttons, chips and nav links.
   - No two visible interactive elements overlap.
   - Tap targets meet the section 6 sizes (44px for controls, 24px otherwise, inline text links exempt).
   - Zero console errors and zero CSP violations (listen for `securitypolicyviolation`).
   - Subject cards in the same grid row have equal heights, and their "View roadmap" lines share the same `top` (±1px).

   **Flows:**
   - Search and filter subjects.
   - Open a subject, select topics, tick "understood", reload, and confirm progress persists.
   - Use "Next topic".
   - Follow a guide link and use both calculators (check the outputs).
   - Use the message builder. Its `href` must equal the expected encoded `wa.me` URL.
   - Toggle the theme, reload, and confirm it persists with no flash.
   - Rotate the hero showcase and pause a visual.

   **Special modes:**
   - Reduced motion: `page.emulateMedia({ reducedMotion: 'reduce' })` gives no running CSS animations, and SVG animations are paused.
   - JavaScript disabled: subject and guide content is fully visible.
   - 200% zoom: Playwright can't zoom the browser, so test a **640×400** CSS-pixel viewport with `deviceScaleFactor: 2`. That is what a 1280×800 screen shows at 200% zoom. Still no horizontal scroll and no clipped text.

   **Accessibility:** axe on every page type, in light and dark themes.

   **Screenshots:** save full-page screenshots per page × viewport × theme under `test-results/screens/` for human review. Use them as review artifacts, not strict pixel diffs.
7. **`test:lighthouse`:** LHCI on `/`, one subject page and one guide page, with mobile emulation. Minimum scores: Performance 90, Accessibility 100, Best Practices 95, SEO 100.

Also add `.github/workflows/ci.yml`, which runs `npm ci`, installs the Playwright browsers and runs `npm run verify` on every push and pull request, uploading the screenshots as an artifact.

## 8. The loop (repeat until done)
```
1. Plan:     pick the next unchecked item in docs/PROGRESS.md (follow the milestone order below).
2. Build:    implement the smallest change that completes it.
3. Verify:   run `npm run verify` (or the relevant sub-command while iterating, then the full suite).
4. Diagnose: for each failure, find the ROOT CAUSE. Read the error, the screenshot and the DOM before changing code.
5. Fix:      change the code, never the expectation. Then go back to step 3.
6. Record:   tick the item in PROGRESS.md, note any decision in DECISIONS.md, and make a git commit
             with a conventional message (feat:, fix:, test:, chore:, docs:).
7. Continue with the next item. When everything is ticked, run the full suite twice in a row (to catch flaky tests)
   and compare the screenshots against the prototype at 375px and 1440px in both themes. Fix any visual mismatch.
```
**Loop rules**
- **Never** delete, skip, `.only`, weaken or loosen a test or threshold to make it pass. If a threshold is genuinely wrong, stop and ask (section 10).
- Fix one failure category at a time, and re-run after each fix.
- If the same failure survives **3 fix attempts**, write what you tried in PROGRESS.md, then move to the next item. Come back once at the end. If it still fails, report it as a blocker.
- Never call a check "passing" without running it in this session and seeing it pass.
- Commit locally only. **Do not push** and do not create remote repos. The developer pushes.

**Milestone order**
1. Scaffold, tooling, the `verify` script skeleton, and CI.
2. Tokens, base styles, fonts and layout shell (header, footer, theme).
3. Content extraction and schemas, plus unit tests for the data.
4. Home page sections.
5. Subject pages.
6. Visual components.
7. Guides and calculators.
8. SEO, preview images, sitemap and 404.
9. Security headers, the local header-applying server, and deploy configs.
10. The full end-to-end matrix.
11. Lighthouse.
12. Polish until the suite is green twice in a row.

## 9. Definition of Done
- [ ] `npm run verify` passes twice in a row from a clean clone (`npm ci`) on this machine.
- [ ] Every item in sections 4–7 is implemented and ticked in PROGRESS.md.
- [ ] Content matches the prototype: 24 subjects, all topics and concepts, 10 guides. A test asserts the counts.
- [ ] `deploy/` contains working configs for every host:
  - `_headers` (Cloudflare Pages and Netlify)
  - `vercel.json`
  - `staticwebapp.config.json` (Azure)
  - `firebase.json`
  - `nginx.conf` plus a `Dockerfile` (nginx serving `dist/`)
  - `aws-cloudfront-headers.md` (response headers policy steps)
  - A `github-pages.yml` workflow, built with base `/m4u/`, with a note that GitHub Pages can't set headers.
- [ ] `README.md` explains:
  - What the project is.
  - Requirements, setup and every npm script.
  - How to set the WhatsApp number and LinkedIn URL.
  - How to add a subject, topic or guide.
  - How to deploy to each host.
  - How to read test results.
- [ ] `docs/PROGRESS.md` is fully ticked, and `docs/DECISIONS.md` lists every decision.
- [ ] Final message to the developer:
  - What was built.
  - Test results with real numbers: pass counts, Lighthouse scores, largest page weight.
  - Any blockers or deviations.
  - The exact commands to deploy to Cloudflare Pages.

## 10. Stop and ask the developer when
- A requirement conflicts with another, or with the prototype.
- A threshold looks impossible to meet without weakening a rule.
- You need a new runtime dependency that isn't listed in section 2.
- Anything would publish, push, deploy, or create an account or remote resource.

Begin with milestone 1. Read the reference files first and summarise your plan in five lines
before writing code.

=====================================================================

## Tips for running it
- Claude Code works best if you let it run without interruption. Approve tool permissions as they come, or enable auto-accept for edits in this folder.
- If a session runs long, open a new session and paste: *"Continue the m4u build loop. Read docs/PROGRESS.md and docs/DECISIONS.md, then resume from the first unchecked item. Same rules as docs/BUILD-LOOP-PROMPT.md."*
- After it reports done, run `npm run verify` yourself once and open a few screenshots in `test-results/screens/`. Never trust a "done" you haven't seen pass.
- To publish: create an empty GitHub repo, then:
  ```
  git remote add origin <url>
  git push -u origin main
  ```
  Then connect the repo in Cloudflare Pages: build command `npm run build`, output folder `dist`, and add the `PUBLIC_*` variables in the dashboard.
