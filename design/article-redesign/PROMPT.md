# Article redesign brief: Financial Accounting (v4)

The brief every Financial Accounting article must follow. It was written from a review of the
current "Accounting equation" article. The prototype `accounting-equation-v2.html`, in this
folder, is the reference build (`accounting-equation.html` is the earlier v3, kept for comparison).

**Decisions so far (from review):** light mode only (no dark mode for now); a wide layout that
uses the whole screen; every example in US dollars ($) with international companies; an
interview-questions section in every article.

---

## 1. The prompt (use this to build every article)

> Rebuild the article **[TOPIC]** for an MBA student meeting the idea for the first time. The
> student must be able to (a) say the idea in one sentence, (b) do the calculation without help,
> (c) read the idea in a real company's published accounts, and (d) answer it in an interview.
>
> Keep the six sections in this order: **Definition → Example → Numerical example → Real company →
> Key takeaways → Common mistakes**. Then add **Interview questions** (about 6, each with a
> topic tag and difficulty, a "Show the worked answer" reveal, a mini worksheet that balances,
> and a "What it tests" line), and finish with a **Check yourself** quiz.
>
> **Money and companies:** every figure is in US dollars with a $ sign. Made-up examples use $
> (in $ thousands where that keeps the numbers small, labelled with a "$ THOUSANDS" chip). Real
> examples use international companies (Apple, NVIDIA, McDonald's, Starbucks and so on) taken
> from their 10-K or annual report. Never use rupees, lakh or crore.
>
> **Layout:** use the full width of a desktop screen. Put the table of contents on a sticky left
> rail, and place related pieces side by side: text beside its chart; stepper list, chart and
> running totals in three columns; statement table, chart and explanation in three columns;
> cards in 3 to 5 column grids. Prose lines stay under about 70 characters. The page should be
> wide, not deep. Collapse to one column on phones.
>
> Every article must include **at least three interactive pieces**:
>
> 1. **A stepper** that walks through the numerical example one step at a time. Each step shows
>    what changed, why, and a running check, such as "120 = 48 + 72 ✓", with a running-totals
>    table beside it.
> 2. **A sandbox** with 3 to 5 sliders. The student changes the inputs and watches the result and
>    the chart update live. The sandbox must make the article's key rule visible (here, the
>    equation always balances).
> 3. **A real-company explorer**: the company's actual statement as a table first. Hovering over,
>    tapping or tabbing to a line draws an arrow to where that line sits in the chart and explains
>    it. A year switch shows how the picture changes over time.
>
> Use the design system in section 3 of this brief, word for word. Use only figures from primary
> sources (10-K, annual report, regulator). Label any figure we derive "our calculation" and any
> interpretation "our reading". Every number must be recomputed in a unit test.

---

## 2. What is wrong with the current article (review)

| Area                | Problem                                                                                                                            | Fix                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Background          | Dark mode is navy-blue (#0c111c). Long reading on blue feels cold and tiring, and the green/amber chart colours look muddy on it.  | Warm paper background, light mode only (section 3.1).                                                                                                              |
| Width               | Everything sits in a narrow centre column, so a desktop screen is mostly empty on both sides and the page is very long.            | Wide layout: left rail plus side-by-side content (section 3.4).                                                                                                    |
| Currency            | Rupee examples next to a dollar-based Apple case.                                                                                  | US dollars everywhere; international companies only.                                                                                                               |
| Hierarchy           | The definition, formula, steps and lesson are all plain paragraphs or similar grey boxes, so nothing stands out as "the one idea". | Each kind of content gets its own card style: idea, formula, worksheet, case file, lesson.                                                                         |
| Calculations        | Steps are a numbered list ("Step 3… Step 5…") under a static table. The student cannot see the balance being kept.                 | A worksheet surface with a graph-paper tint, a stepper with a running ✓ check, and "what moved" chips.                                                             |
| Real company        | The text says "Assets $364,980m" but shows no statement, no logo and no picture of the split.                                      | A case-file header with logo, ticker, filing, date and headline totals; the real (condensed) balance sheet; and an arrow from each line to its block in the chart. |
| Colour meaning      | Assets, liabilities and equity have no fixed colours, so the drawing and the text do not connect.                                  | Fixed meaning colours across all Financial Accounting articles: Assets teal, Liabilities amber, Equity violet. Always paired with a label, never colour alone.     |
| Interview readiness | Nothing links the topic to the questions students are asked.                                                                       | An interview-questions section with worked answers.                                                                                                                |
| Rendering bug       | "Equity is72": a line break before `<b>` in the source loses the space. Found in 24 built articles.                                | Fix site-wide separately; add a built-HTML check.                                                                                                                  |
| Engagement          | No way to try anything; no self-check.                                                                                             | Three interactive pieces, interview questions and a 3-question quiz with instant explanations.                                                                     |

---

## 3. Design system

### 3.1 Colour: "Warm paper", light mode only

| Token            | Value                 | Use                       |
| ---------------- | --------------------- | ------------------------- |
| `--bg`           | `#F6F3EC`             | Page background           |
| `--surface`      | `#FFFDF8`             | Cards                     |
| `--sunk`         | `#EFEADF`             | Worksheets, table headers |
| `--line`         | `#E2DBCC`             | Borders, grid             |
| `--fg`           | `#1F1D1A`             | Text                      |
| `--muted`        | `#6B665C`             | Secondary text            |
| `--assets`       | `#0E7C66`             | Assets                    |
| `--liab`         | `#B86E00`             | Liabilities               |
| `--equity`       | `#6A4FC4`             | Equity                    |
| `--ok` / `--bad` | `#1D7A3E` / `#B3261E` | Checks, wrong answers     |

- Text contrast is at least 4.5:1 on `--bg` and `--surface`.
- No dark mode for these articles for now (decision from review).

### 3.2 Type

| Role                      | Font                | Size / weight                                               |
| ------------------------- | ------------------- | ----------------------------------------------------------- |
| Title                     | Bricolage Grotesque | 38–58px / 700, tight letter-spacing                         |
| Section (h2)              | Bricolage Grotesque | 30px / 700, numbered chip before it                         |
| Sub-step (h3)             | Instrument Sans     | 19px / 650                                                  |
| Body                      | Instrument Sans     | 17.5px / 1.65 line height, max about 70 characters per line |
| Numbers, formulas, tables | JetBrains Mono      | tabular figures, right-aligned                              |
| Labels, kickers           | JetBrains Mono      | 12px uppercase, letter-spaced                               |

### 3.3 Content cards (each kind of content has one look)

| Card               | Look                                                                                        | Holds                                                 |
| ------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **Big idea**       | Surface card, thick left rule in the subject colour, 20px text                              | The one-sentence definition                           |
| **Formula**        | Centred mono, each term coloured by meaning                                                 | The equation(s)                                       |
| **Worksheet**      | `--sunk` background with a faint 24px graph-paper grid                                      | Every calculation, stepper, sandbox and worked answer |
| **Case file**      | Dark header strip with logo, company, ticker, filing, date, headline totals and source chip | The real-company section                              |
| **Lesson**         | Tinted callout with a small label ("The test", "The lesson")                                | One lesson per section                                |
| **Myth → fact**    | Stacked card in a grid, ✗ Myth on top, ✓ Fact below                                         | Common mistakes                                       |
| **Interview card** | Tag and difficulty, question, "Show the worked answer" reveal with a mini worksheet         | Interview questions                                   |

### 3.4 Layout

- Page width up to 1640px with 28px side margins. A 236px sticky left rail holds the table of
  contents, the colour key and "Still stuck?"; the content sits beside it.
- Hero in two columns: title and lede on the left, an "At a glance" card on the right.
- Below 1100px the rail hides; below 960px side-by-side pieces stack into one column.

### 3.5 Interaction rules

- Everything works with a keyboard: sliders use arrow keys, steppers use buttons, table rows are
  focusable, answers open with `<details>`. Tapping works on phones, and hover is never the only
  way in.
- Respect `prefers-reduced-motion`: drop the animation and keep the state change.
- Every live number has an accessible label, and the running check is announced (`aria-live`).
- Charts always show the numbers; colour is never the only signal.
- On the site, scripts and styles go in external files, because the site's content security policy
  bans inline ones. The prototype inlines them only so it opens as a single file.

### 3.6 Real-company rules

- Logo: the company's official logo from its media or brand page, shown small (28px tall) in the
  case-file header with alt text, used only to name the company. The prototype shows a placeholder
  badge until the official file is added.
- Table: show the real statement lines first, then the chart. Where lines are grouped, write
  "Other … (our calculation)" and keep the totals exact.
- Source chip: filing name, date and a link to SEC EDGAR or the annual report.

### 3.7 Per-article checklist

1. Six sections, then interview questions and the quiz, in order.
2. At least three interactive pieces (stepper, sandbox, real-company explorer).
3. Every number recomputed in a unit test; every company figure from a primary source.
4. Light mode; works at 390px, 1366px and 1920px wide with no sideways scroll, and fills the width
   on desktop.
5. All money in $; only international companies.
6. Passes keyboard-only use and axe checks; follows reduced motion.
7. No space-before-bold bugs in the built HTML.
