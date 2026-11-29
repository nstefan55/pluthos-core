# Pluthos Core — System Design Spec

The UI's source of truth: logo, color, typography, layout, components, motion and accessibility, with the token files and assets that implement them.

| | |
|---|---|
| **Status** | Draft v0.2.3 — palette, logo, icons and themes decided (D1–D6); quick add inside the tab bar |
| **Owner** | Nikola Štefančić |
| **Date** | 2026-11-22 (v0.1: 2026-11-20) |
| **Built from** | `claude/pluthos-core-brand-brief.md` (**BB**) · `context/project-spec.md` (**PS**) · `context/feature-spec.md` v0.3 (**FS**) · `context/research/ynab-app-research-spec.md` (**YNAB**) · `context/research/ticktick-app-research-spec.md` (**TT**) · `claude/budgetbakers-app-research-spec.md` (**WAL**) · `context/decisions-log.md` (**DL**) |
| **Role** | This is the "design-system spec" the project spec points to. It answers open point **N9** (typeface, type scale, palette, breakpoints) and holds everything in the `01 System Design` folder. |
| **Feeds** | MVP spec · System Architecture (styling approach) · `05 Prototypes` |
| **Folder** | `01 System Design/` — this file plus `tokens/`, `assets/`, `tools/` and `preview/`. File paths in this document are relative to that folder. |

**How to read this document**

- Four status words, as in the Project Overview:
  - **Decided** — stated by the owner, the project description or the feature spec.
  - **Research** — a pattern taken from the YNAB, TickTick or BudgetBakers research. A design proposal, not a decision.
  - ***(proposed)*** — added by this document to fill a gap.
  - **Open** — no choice made yet.
- `(PS UI/UX)`, `(YNAB §8.3)`, `(TT §14.4)` name the source section behind a rule.
- Token names look like `bg.surface` or `status.warning.text`. Every token has a light and a dark value; the files in `tokens/` are generated from one source and are the values to build with.
- `D1`–`D9` are the open points this document raised (§16). D1–D6 and D9 are now decided; the decisions log (**DL**) records each one. `Q` and `N` numbers are the ones in the project spec.

## 1. At a glance

| | | Status |
|---|---|---|
| **Logo** | The lowercase wordmark **pluthos**, with the Core mark as its o. No "Core" lockup | **Decided** (owner, 2026-11-20; D2) |
| **Palette** | Adriatic & Stone: Adriatic `#0F3B57`, Sea `#236A90`, Stone `#EEEAE2`, Night `#08202F` | **Decided** (D1) |
| **Themes** | Light and dark, following the system setting, with a System · Light · Dark override; "Red means up" gain / loss swap | **Decided** (D4) |
| **Typefaces** | Manrope (headings) · Inter (interface and amounts) · JetBrains Mono (rates, IDs, timestamps) — all SIL Open Font License | *(proposed)* |
| **Grid** | 4 px spacing base; 48 px controls; 44 px minimum touch target | *(proposed)* |
| **Breakpoints** | Compact < 600 · Medium 600–1023 · Expanded 1024–1439 · Wide ≥ 1440 px | *(proposed)* |
| **Navigation** | Search / AI bar on top; five tabs: Dashboard · Expenses · Budget · Portfolio · More; quick-add "+" inside the glass tab bar, right end | *(proposed in FS §2)*; quick add **Decided** (revised 2026-11-23) |
| **Status colors** | Green funded · grey nothing left · yellow underfunded · red overspent; never color alone | **Research** (YNAB §8.3, TT §14.4) |
| **Icons** | Lucide, 24 px, 2 px stroke | **Decided** (D3) |
| **Accessibility target** | WCAG 2.2 AA; 132 token pairs checked, all pass | *(proposed)* |
| **Files** | `tokens/` (JSON, TypeScript, CSS) · `assets/` (logo, app icons, social, fonts) · `tools/` (generators) · `preview/` | — |

## 2. Principles

These come from the feature spec's simplicity rules and the project spec's UI/UX section. Each one names what it means for the interface.

| Principle | In the interface | Source |
|---|---|---|
| **One glance, one answer** | The dashboard's first screen shows Safe-to-Spend and net worth as `display` numbers, with no tap needed. One hero number per screen. | FS §1 |
| **Progressive disclosure** | Four tabs carry the daily loop; everything else is under More or one level deeper. Power features never appear on a first run. | FS §1, §2 |
| **Every number explains itself** | Any amount is tappable and opens "how this is calculated" with the transactions behind it. Amounts are never decorative. | FS §1 |
| **Honest data** | Every price shows its timestamp; every converted amount shows its FX rate and date. Stale values turn grey with an ⓘ. | TT §16 |
| **Calm, not gamified** | No streak flames, badges or motion on a buy or sell. Quiet celebration for process milestones only. Neutral alert copy. | TT §16; BB §1 |
| **Never color alone** | Every state has an icon, a sign or a label as well as a color. | TT §14.4 |
| **Privacy by design** | One tap masks every amount on every surface, including widgets and share images. | F-SEC-06 |
| **Same features at every size** | Phone, tablet and desktop differ in arrangement only. | YNAB §14 item 10; WAL §16 item 1 |
| **One data set, many views** | Lists, charts, calendar and widgets read the same records and use the same components. | TT §3 |

## 3. Logo

### 3.1 The decision

**Decided (owner, 2026-11-20):** the logo is the lowercase wordmark **pluthos**, direction 05 on the brand board, in Adriatic (D1).

- **Why this one** *(from BB §7)* — for an open-source project the repository is the landing page, so the wordmark does most of the work. The Core mark inside it names the product, and its opening says "open, nothing locked".
- **"Core" is not in the logo.** The product is written "Pluthos Core" in text; the logo is "pluthos". **Decided (D2):** there is no `pluthos Core` lockup. If a second Pluthos product ever appears, a lockup is made then.
- **One refinement since the sketch.** In the sketch the o had a 50° wedge, and "pluthos" could read as "pluthcs". The final o is a full ring with a narrow diagonal slit, sized to Manrope's own o. `preview/system-design-overview.png` shows it (that sheet still uses the v0.1 Ink colors).

### 3.2 Construction

| Part | Spec |
|---|---|
| Letters | Manrope ExtraBold (800), lowercase, tracking −0.03 em, converted to outlines |
| The o (Core mark) | A ring with a centre dot. Outer diameter 0.57 em — the height of Manrope's o including overshoot — so it sits on the baseline like a letter |
| Ring weight | 0.13 em, matching the letter stems (Manrope's o is 0.127–0.144 em) |
| Centre dot | Diameter 0.132 em (23% of the ring's diameter) |
| Opening | A parallel-sided slit, 0.6 × the ring weight wide, pointing up and right at 45° |
| Spacing | The o keeps Manrope's side bearings (0.04 em each side) |
| Proportion | Wordmark 3.63 : 1 (width : height, descender to ascender) |

Everything is a filled path — no strokes and no live text — so the files render the same everywhere without Manrope installed.

### 3.3 Variants

| Variant | Use | Files |
|---|---|---|
| **Wordmark** | The default. Headers, README, splash, documents | `assets/logo/svg/pluthos-wordmark-*.svg` |
| **Symbol** | App icon, favicon, avatars, anywhere under 20 px tall or square | `assets/logo/svg/pluthos-symbol-*.svg` |
| **Symbol, small** | 16–31 px. Wider opening and a larger dot so the mark holds at favicon size | `assets/logo/svg/pluthos-symbol-small-*.svg` |

Colorways: `adriatic` (on light), `stone` (on Adriatic or Night), `black` and `white` (one-color print), `currentcolor` (takes the surrounding text color — use this one in the app so the logo follows the theme).

### 3.4 Usage rules *(proposed)*

- **Clear space:** half the o's diameter on every side. Nothing else enters it. See `pluthos-wordmark-construction.svg`.
- **Minimum size:** wordmark 20 px tall on screen (about 73 px wide), 8 mm in print. Below that, use the symbol. Symbol 16 px; use the small variant under 32 px.
- **Color:** Adriatic on Stone or white (9.8 : 1 and 11.8 : 1). Stone on Adriatic or Night (9.8 : 1 and 13.9 : 1). Black or white when only one color prints.
- **Never:** recolor it in Sea or a status color · stretch, rotate or outline it · rebuild it from live text · put it on a photo or busy background · add a currency sign, arrow or tagline inside the clear space · capitalise it.
- **In text:** write **Pluthos Core** (product) or **Pluthos** (short), with a capital P. The lowercase form is the logo only.

### 3.5 App icon

Stone symbol on an Adriatic square, the mark at 54% of the width. The square is full-bleed; iOS and Android apply their own corner mask. Android's adaptive foreground keeps the mark at 42% so it survives a circular crop, on an Adriatic `#0F3B57` background.

**Decided (D5):** iOS gets three 1024 px PNGs from `tools/build_logo.py` — **light** (Stone mark on Adriatic), **dark** (Stone mark on Night), **tinted** (white mark on black, which iOS recolors). They are checked on an iPhone through an EAS cloud build and TestFlight in Phase 1; no Mac is needed. An Icon Composer `.icon` file can be added later if a Mac becomes available.

## 4. Color

### 4.1 Brand palette — Adriatic & Stone

**Decided (D1, 2026-11-22)** — replaces the v0.1 proposal, Ink & Porcelain. The names and anchor values come from the brand brief (BB §6).

| Name | Hex | Role |
|---|---|---|
| **Adriatic** | `#0F3B57` | Brand color (deep sea). Logo, primary text, primary button, hero cards |
| **Sea** | `#236A90` | Accent. Links, focus ring, selection, AI and info |
| **Sea light** | `#7CBCDD` | The accent in dark mode; the dark primary button |
| **Stone** | `#EEEAE2` | App background in light mode (Dalmatian limestone); text on Adriatic |
| **Night** | `#08202F` | App background in dark mode |

Why these: the product already gives **green, grey, yellow and red** fixed meanings (§4.4). A brand color in any of those hues would read as a status, so the brand sits in sea blue. That also rules out gold, the usual "wealth" color (BB §6).

### 4.2 Scales

Full values are in `tokens/tokens.json` under `color`. Anchors in bold.

| Scale | Steps | Used for |
|---|---|---|
| `adriatic` | 50 `#F2F8FC` · 100 `#E2EFF9` · 200 `#C8DEEF` · 300 `#A2C4DE` · 400 `#74A2C5` · 500 `#4B81A7` · 600 `#2C658C` · 700 `#1D5071` · **800 `#0F3B57`** · 900 `#052D45` · **950 `#08202F`** | Brand surfaces, text on brand, hover and pressed states |
| `sea` | 50 `#F3F8FB` · 100 `#E7F2F8` · 200 `#D1E5F2` · **300 `#7CBCDD`** · 400 `#5297BD` · **500 `#236A90`** · 600 `#005880` · 700 `#00486C` · 800 `#003753` · 900 `#00293D` | Accent, info, sequential chart ramp |
| `stone` | 0 `#FFFFFF` · 50 `#F6F4F0` · **100 `#EEEAE2`** · 200 `#E7E1D6` · 300 `#DFD8CC` · 400 `#CEC5B4` · 500 `#B4AA96` | Light surfaces and hairlines (warm) |
| `slate` | 100 `#E8EBF3` · 200 `#D0D4E1` · 300 `#AEB4C4` · 400 `#7E8398` · 500 `#71778A` · 600 `#5A6072` · 700 `#434A5D` · 800 `#2C3247` · 900 `#191E30` | Body and muted text, input borders, neutral status (cool) |
| `night` | surface `#0B2D40` · raised `#10364C` · sunken `#071A26` · line `#173F57` · lineStrong `#6488A1` · brand `#114765` · body `#D5E0E8` · muted `#9AAEBC` · disabled `#506D81` | Dark-mode surfaces, lines and text |
| `green` · `amber` · `red` | 50 · 200 · 300 · 400 · 500 · 700 · 900 each | Status only (§4.4) |

Warm surfaces with cool text is deliberate: Stone keeps long sessions calm, and slate and Adriatic text keep numbers crisp.

### 4.3 Semantic tokens

Build with these, never with scale steps directly. Light / dark values:

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg.app` | `#EEEAE2` | `#08202F` | Screen background |
| `bg.surface` | `#FFFFFF` | `#0B2D40` | Cards, list groups, inputs |
| `bg.raised` | `#FFFFFF` | `#10364C` | Sheets, popovers, menus (with `shadow.2` or `shadow.3`) |
| `bg.sunken` | `#E7E1D6` | `#071A26` | Wells, progress tracks, pressed rows |
| `bg.brand` | `#0F3B57` | `#114765` | Hero card, splash, social images |
| `bg.accentSubtle` | `#F3F8FB` | `#004360` | Selected rows, quick-add chips |
| `border.subtle` | `#DFD8CC` | `#173F57` | Card outlines, dividers |
| `border.strong` | `#71778A` | `#6488A1` | Input and secondary-button outlines (≥ 3 : 1) |
| `border.focus` | `#236A90` | `#7CBCDD` | 2 px focus ring |
| `text.primary` | `#0F3B57` | `#EEEAE2` | Headings, amounts, row titles |
| `text.body` | `#2C3247` | `#D5E0E8` | Running text |
| `text.muted` | `#5A6072` | `#9AAEBC` | Metadata, placeholders, inactive tabs |
| `text.disabled` | `#AEB4C4` | `#506D81` | Disabled labels only |
| `text.onBrand` · `text.onBrandMuted` | `#EEEAE2` · `#C8DEEF` | same | Text on `bg.brand` |
| `text.link` | `#236A90` | `#7CBCDD` | Links, text buttons |
| `action.primary.*` | Adriatic fill (hover `#1D5071`, pressed `#052D45`), Stone label | Sea light fill (hover `#D1E5F2`, pressed `#5297BD`), Night label | The one main action on a screen |
| `action.secondary.*` | Surface fill, `border.strong`, Adriatic label | Surface fill, strong border, Stone label | Other actions |
| `action.accent.*` | Sea fill, white label | Sea light fill, Night label | Ask / AI actions |
| `action.danger.*` | Red 500 fill, white label | Red 400 fill, Night label | Destructive: unjoin, delete, disconnect |
| `overlay.scrim` | `rgba(8,32,47,.48)` | `rgba(2,10,16,.64)` | Behind sheets and dialogs |

Dark mode is its own set of values, not an inversion: surfaces get lighter as they rise, and the primary button changes from Adriatic to Sea light because Adriatic disappears on Night.

### 4.4 Status colors — fixed meaning

**Research** (YNAB §8.3, §5.3, §5.5; TT §14.4; WAL §5.4). These meanings never change, and these colors are never used for anything else.

| Meaning | Token set | Light: text on tint · solid | Dark: text on tint · solid | Icon (Lucide) |
|---|---|---|---|---|
| Funded and on track · target met · gain | `status.positive` | `#17603F` on `#E3F2EA` · `#1F8A5B` | `#7FD6A8` on `#11301F` · `#3FB37D` | `circle-check` |
| Available = 0, nothing underfunded · snoozed · disabled | `status.neutral` | `#434A5D` on `#E8EBF3` · `#71778A` | `#BECBD5` on `#234154` · `#8098A8` | `circle-minus` |
| Underfunded · credit overspending · forecast above the limit · holding out of its allocation band | `status.warning` | `#7A5300` on `#FBF0D2` · `#B0740F` | `#F0C766` on `#3A2C08` · `#D9A21B` | `triangle-alert` (credit: `credit-card`) |
| Cash overspending — act now · loss · failed sync · over-assigned | `status.negative` | `#9B2A20` on `#FBE4E1` · `#C8382F` | `#F5A199` on `#3D1613` · `#E5645A` | `circle-alert` |
| Informational · AI output · linked-profile data | `status.info` | `#00486C` on `#E7F2F8` · `#236A90` | `#B0D6EC` on `#004360` · `#7CBCDD` | `info` |

Each set has four parts: `.text` on `.bg` for pills and banners, `.border` for outlined banners, `.solid` for progress bars, dots and icons.

- **Ready to Assign banner:** positive above zero, neutral at zero ("All money assigned"), negative below zero (YNAB §5.3).
- **Budget forecast** *(Research, WAL §5.4)*: on track → positive; predicted spend above the limit → warning; already over → negative. Show the breakdown behind the forecast (spent + planned + average).
- **Yellow is "amber" on screen.** A pure yellow fails contrast on white, so the solid is `#B0740F` (3.9 : 1 on white, 3.0 : 1 on `bg.sunken` — the tightest pair in the build) and the text is `#7A5300` (6.0 : 1 on its tint).

### 4.5 Gain and loss

**Research** (TT §14.4); the swap is **Decided** (D4).

- `delta.gain` = `#17603F` / `#7FD6A8`; `delta.loss` = `#9B2A20` / `#F5A199`.
- Always paired with **▲ or ▼ and a sign**: `▲ +2.1%`, `▼ −0.8%`. Use the true minus sign (U+2212).
- **In the MVP:** Settings › Appearance › "Red means up" swaps the two tokens and the diverging chart ramp (§4.6), for markets that read red as up. ▲ ▼ and the signs never change, so meaning never depends on color. The `Delta` component and the chart ramps read the swap from one setting.
- Zero change is `text.muted` with no arrow.
- A gain is information, not a reward: no animation, no confetti (§11).

### 4.6 Chart colors

*(proposed)* Chosen by search and checked with a color-vision validator, not by eye.

**Categorical — 8 series, in fixed order.** Assign in this order, never skipping and never by rank; a color follows its category for good.

| Slot | Name | Light | Dark |
|---|---|---|---|
| 1 | iris | `#5B5BD6` | `#666ADC` |
| 2 | teal | `#00938A` | `#0CABA2` |
| 3 | orange | `#D36614` | `#CF630D` |
| 4 | sky | `#0F89CD` | `#2494D9` |
| 5 | magenta | `#9C3084` | `#B74A9D` |
| 6 | blue | `#3769CA` | `#4E82E5` |
| 7 | pink | `#C45480` | `#D86692` |
| 8 | purple | `#72339F` | `#995BCA` |
| — | other | `#AEB4C4` | `#506D81` |

- **No green, yellow or red.** Those are status colors, so a donut slice can never look "overspent".
- **Slot 1 stays iris, not Sea.** Sea is the accent and info color, so a chart series in Sea would read as a link or an AI note, and a search for an 8-color order starting from Sea found none that passed. The v0.1 order was kept; teal and sky were darkened slightly to keep 3 : 1 on Stone, and dark purple was lightened.
- **Checked results:** every neighbouring pair stays distinct under simulated protanopia and deuteranopia — worst pair ΔE 12.1 light, 9.3 dark, against a target of 8. For full color vision the worst neighbouring pair is ΔE 19.7 light, 15.4 dark, against a floor of 15. All 8 are at least 3 : 1 on both surfaces in both themes.
- **Limits:** the order only guarantees *neighbours*. Where any two marks can touch — scatter plots, maps, small multiples — use slots 1–3 only (all three pairs pass in both themes). A ninth category folds into "Other".
- **Labels:** with two or more series, always show a legend; label up to four directly. Chart text uses text tokens, never the series color.

**Category colors — Decided (D6).** A new category takes the next slot in turn (1 → 8, then around again). The user can change it under Category › Colour, choosing from the **same 8 swatches** — there is no free color picker, so every choice keeps the contrast and color-vision guarantees above and none can look like a status. The choice is stored on the category as `colorSlot` (1–8), and a category keeps its color in every chart.

**Sequential — one hue.** Sea 200 → 800 (`#D1E5F2` … `#003753`) for heatmaps such as the contribution year view. For ordered categories (tiers, stages), use the five-step `chart.ordinal` ramp, which starts at Sea 300 (`#7CBCDD`) so the lightest step is still visible.

**Diverging — polarity.** Loss ← neutral → gain, using `status.negative`, `bg.sunken` and `status.positive` steps. Used for the daily-return heatmap. Because it *means* good and bad, it wears status colors and follows the gain / loss swap (D4).

**Linked profiles** *(proposed)*: this profile = slot 1 (iris), linked profile = slot 2 (teal), in every split chart and on the profile badge (F-SEC-08).

**Chrome:** `chart.grid` `#DFD8CC` / `#173F57`, `chart.axis` `#CEC5B4` / `#6488A1`, `chart.label` = `text.muted`.

### 4.7 Contrast results

Computed for 132 token pairs by `tools/build_tokens.py`; the build stops if any pair drops below its threshold. A selection:

| Pair | Light | Dark | Needs |
|---|---|---|---|
| `text.primary` on `bg.app` | 9.8 : 1 | 13.9 : 1 | 4.5 |
| `text.body` on `bg.surface` | 12.7 : 1 | 10.7 : 1 | 4.5 |
| `text.muted` on `bg.app` | 5.2 : 1 | 7.3 : 1 | 4.5 |
| `text.muted` on `bg.sunken` | 4.8 : 1 | 7.7 : 1 | 4.5 |
| `text.link` on `bg.app` | 5.0 : 1 | 8.0 : 1 | 4.5 |
| `text.link` on `bg.sunken` | 4.6 : 1 | 8.5 : 1 | 4.5 |
| `border.strong` on `bg.app` | 3.7 : 1 | 4.4 : 1 | 3.0 |
| Primary button label | 9.8 : 1 | 8.0 : 1 | 4.5 |
| Accent button label | 5.9 : 1 | 8.0 : 1 | 4.5 |
| Danger button label | 5.2 : 1 | 5.0 : 1 | 4.5 |
| Status text on its tint (lowest of five) | 6.0 : 1 | 6.5 : 1 | 4.5 |
| Status solid on `bg.surface` (lowest) | 3.9 : 1 | 4.3 : 1 | 3.0 |
| `delta.gain` / `delta.loss` on `bg.app` | 6.3 / 6.4 : 1 | 9.6 / 8.3 : 1 | 4.5 |

All 132 pairs pass. The tightest are both in light mode on `bg.sunken`: `status.warning.solid` (3.02 : 1 against 3.0) and `text.link` (4.56 : 1 against 4.5). Don't put links or amber marks on anything darker than `bg.sunken`.

## 5. Typography

### 5.1 Typefaces *(proposed)*

| Role | Typeface | Why |
|---|---|---|
| Headings | **Manrope** 700 / 800 | The logo's typeface; geometric, friendly and precise |
| Interface and amounts | **Inter** 400 / 500 / 600 / 700 | Built for screens; has tabular figures so money columns line up |
| Rates, IDs, timestamps | **JetBrains Mono** 400 | The "honest data" layer: FX rates and data ages look like data |

All three are under the SIL Open Font License, so they can ship in a public repository. All three cover Croatian (č ć đ š ž) and the euro sign (checked in the font files). The ▲ ▼ arrows used for deltas exist in Inter and JetBrains Mono but not in Manrope, which is one more reason amounts are never set in Manrope.

### 5.2 Type scale

Sizes are in px on the web and points / sp in the app.

| Token | Typeface · weight | Size / line | Tracking | Use |
|---|---|---|---|---|
| `display` | Inter 700, tabular | 40 / 44 | −0.02 em | Hero amounts: Safe-to-Spend, net worth |
| `h1` | Manrope 800 | 28 / 34 | −0.02 em | Screen titles |
| `h2` | Manrope 800 | 22 / 28 | −0.01 em | Section titles |
| `h3` | Manrope 700 | 17 / 24 | 0 | Card and widget titles |
| `body` | Inter 400 | 16 / 24 | 0 | Running text |
| `bodyStrong` | Inter 600 | 16 / 24 | 0 | Row titles, button labels |
| `callout` | Inter 400 | 15 / 22 | 0 | Secondary rows, inputs |
| `caption` | Inter 400 | 13 / 18 | 0 | Metadata, timestamps, helper text |
| `overline` | Inter 600, uppercase | 12 / 16 | +0.06 em | Labels above a value |
| `micro` | Inter 500 | 10 / 12 | 0 | Tab-bar labels only (10 px since the "+" moved into the bar) |
| `amountLg` | Inter 700, tabular | 22 / 28 | −0.01 em | Card totals |
| `amount` | Inter 600, tabular | 16 / 24 | 0 | Amounts in rows |
| `amountSm` | Inter 500, tabular | 13 / 18 | 0 | Secondary amounts, deltas |
| `mono` | JetBrains Mono 400 | 13 / 18 | 0 | FX rates, IDs, timestamps |

On Expanded and Wide screens: `display` 48 / 52, `h1` 32 / 40, `h2` 24 / 32. Everything else stays.

### 5.3 Rules

- **Amounts are Inter, never Manrope.** Hero numbers use `display`; Manrope is for words.
- **Tabular figures** on every amount (`font-variant-numeric: tabular-nums` / `fontVariant: ['tabular-nums']`) *(proposed in PS UI/UX)*.
- **Right-align amounts in lists** so decimals line up.
- **Sentence case** everywhere, including buttons and titles. Uppercase only in `overline`.
- **Nothing under 11 px**, except the 10 px tab-bar labels.
- **Honor the system text size.** Layouts must survive 200% text; rows grow, they don't clip.
- **Line length** 45–75 characters for running text on desktop.

### 5.4 Numbers, money and dates

Locale and date format come from Profile (F-SEC-01); the formatting detail is *(proposed)*.

- Format with the platform's `Intl.NumberFormat` and `Intl.DateTimeFormat`, using the profile's locale. Never build strings by hand: `1.234,56 €` under `hr-HR`, `€1,234.56` under `en-IE`.
- A wallet's amounts show in the wallet's currency; totals show in the base currency (F-ACC-04).
- **Converted amounts** carry a `mono` caption with the rate and its date: `1 USD = 0.92 EUR · 18 Nov 2026` (TT §16).
- **Prices** carry their time; older than the freshness limit they turn `text.muted` with an ⓘ (TT §14.4).
- Outflows show a true minus (`−€86.40`); inflows show no sign in lists and a `+` only in deltas.
- Amount inputs accept `+ − × /` typed inline (YNAB §8.2) and parse numbers by locale, so `112,50` works under `hr-HR` (TT §13.15).

## 6. Layout

### 6.1 Spacing, shape and depth *(proposed)*

| Group | Tokens |
|---|---|
| **Spacing** (4 px base) | `0` 0 · `0.5` 2 · `1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 20 · `6` 24 · `8` 32 · `10` 40 · `12` 48 · `16` 64 |
| **Radius** | `xs` 6 (tags) · `sm` 10 (chips, small buttons) · `md` 14 (buttons, inputs) · `lg` 16 (cards) · `xl` 20 (hero cards, sheets) · `full` (pills, avatars) |
| **Borders** | 1 px `border.subtle` on cards and dividers; 1.5 px `border.strong` on inputs; 2 px `border.focus` ring with a 2 px gap |
| **Shadows** | `shadow.1` 0 1 2 / 6% · `shadow.2` 0 4 12 / 10% · `shadow.3` 0 12 32 / 16%, all in Night `#08202F` |
| **Sizes** | Control 48 · small control 36 · list row min 56 · tab bar 64 (floating glass) · quick-add button 52, inside the tab bar · icon 24 / 20 / 16 · status pill 24 · progress bar 6 |

- **Flat by default.** Cards are separated by a border, not a shadow. Shadows are for things that float: the glass tab bar (`shadow.2`), sheets and menus (`shadow.3`).
- **Screen padding:** 20 px Compact, 24 px Medium, 32 px Expanded and up. Gap between cards: 12 px; between sections: 24 px.
- **Touch targets** are at least 44 × 44 px, with 8 px between neighbours.

### 6.2 Breakpoints and panes

Sizes and pane behaviour are *(proposed)*; the three-pane desktop is **Research** (YNAB §8.1; TT §6.1, §14.1).

| Class | Width | Navigation | Panes |
|---|---|---|---|
| **Compact** (phone) | < 600 | Top search bar · floating glass tab bar with the quick-add "+" at its right end | One column. Detail opens as a pushed screen or a bottom sheet. |
| **Medium** (tablet, small window) | 600–1023 | Tab bar becomes a 72 px side rail | Two panes: list + detail |
| **Expanded** (desktop web) | 1024–1439 | 264 px sidebar: tabs, then the account with its wallets and their products, each with a balance; collapsible | Three panes: sidebar · main · 360 px inspector |
| **Wide** | ≥ 1440 | Same | Same; main content capped at 1200 px |

- The same features exist in every class; only the arrangement changes.
- On Expanded and up: keyboard shortcuts and a command menu (`⌘K` / `Ctrl K`) (YNAB §8.2; TT §6.3).
- Respect safe areas on phones: the floating tab bar sits above the bottom inset. A bottom edge blur, like the one under the top bar, keeps content from showing raw beneath it.
- View settings (sort, grouping, collapsed sidebar) can differ per device (TT §5.6).

### 6.3 Navigation *(proposed in FS §2)*

| Area | Spec |
|---|---|
| **Top bar** | Search bar (48 px, `radius.md`, placeholder "Search…" in the MVP; "Ask or search…" once the V1 assistant ships) and the avatar button, which opens the login switcher. Present on every screen. Below it on the Dashboard: the scope switch This login · Work login · Combined (Q10: linked figures are totals only). Budget has its own account picker (Q1f). |
| **Tabs** | Dashboard · Expenses · Budget · Portfolio · More (the Portfolio tab opens the Investments screen; **Decided**, DL "Quick-add button position"). Icon 24 + `micro` label. Active: `text.primary` and a filled icon; inactive: `text.muted`. |
| **More** | Net Worth & Planning · Habits · Reports · Household · Settings (Connections, Security, Profile, Developer) |
| **Quick add** | **Decided** (DL "Quick-add button position", revised 2026-11-23): a 52 px round "+" inside the floating glass tab bar, at its right end, Adriatic fill (`action.primary`; Sea light in dark mode). Nothing floats over the content, so no list needs extra padding for it. Tap for the quick-add sheet; long-press for voice (TT §14.2). Tablet rail: "+" at the top of the rail. Desktop web: "Add transaction" in the top bar. |
| **Scope switch** | Segmented control — This login · Work login · Combined — at the top of Dashboard and analytics when logins are joined (F-SEC-08). Linked figures are totals only (Q10). Separate from the login switcher (avatar) and from the account picker on Budget. |

## 7. Icons and imagery

- **Icon set — Decided (D3):** Lucide — open source (ISC licence), `lucide-react-native` in the app, so it fits an open repository.
- **Sizes:** 24 px default, 20 px in dense rows, 16 px inline with `caption` text. Stroke 2 px, round caps. Icons take `currentColor`.
- **Filled vs outline:** outline everywhere; the active tab and a triggered alert use the filled form (TT §14.4). Lucide has no filled set, so the filled form fills the icon's closed shapes with `currentColor`; an icon with no closed shape gets the bolder label and an indicator instead. A small `Icon` wrapper handles size, color and the filled state, so the rule lives in one place.
- **Icon-only buttons** always carry an accessibility label.
- **No emoji as icons.** Users may still type emoji in their own category names.
- **Category icons:** a Lucide icon on a 36 px circle tinted with the category's chart color (its `colorSlot`, D6) at 12%.
- **Merchant logos** (F-EXP-01): 36 px, `radius.sm`, on `bg.surface` with a subtle border; fall back to the merchant's initial on `bg.sunken`.
- **Illustration and photography:** none in the MVP. Empty states use a 48 px icon, one sentence and one action *(D8)*.

## 8. Components

Specs are *(proposed)* unless a source is named. Each is one shared component used on phone and web.

### 8.1 Actions and inputs

| Component | Spec |
|---|---|
| **Button — primary** | 48 high, `radius.md`, 20 px side padding, `bodyStrong` label, `action.primary`. One per screen. Hover and pressed use `bgHover` / `bgPressed`; disabled is `bg.sunken` with `text.disabled`. |
| **Button — secondary** | Same size; `bg.surface` with a 1.5 px `border.strong` |
| **Button — text** | No fill; `text.link`; 44 px minimum hit area |
| **Button — danger** | `action.danger`. Always behind a confirmation that names what will happen. |
| **Icon button** | 44 × 44 hit area, 24 px icon, `radius.full` hover wash in `bg.sunken` |
| **Text input** | 48 high, `radius.md`, `bg.surface`, 1.5 px `border.strong`, `callout` text, label above in `caption`. Focus: 2 px `border.focus`. Error: `status.negative.solid` border plus an icon and a message below. |
| **Amount input** | Large `display` field with the currency beside it; number pad on phone; inline calculator; locale-aware parsing |
| **Search / AI bar** | 48 high, search icon, "Search…" in the MVP, "Ask or search…" from V1. Typing a question switches from search to ask (F-AI-02) and shows a Sea "Ask" chip (`action.accent`). |
| **Chip** | 32 high, `radius.full`, `bg.accentSubtle` with `status.info.text`. In quick add, each recognised piece (amount, date, category) is a chip; tapping it turns it back into text (TT §5.7). |
| **Segmented control** | 36 high, `bg.sunken` track, selected segment `bg.surface` with `shadow.1` |
| **Switch · checkbox · radio** | Platform-native shapes, tinted with `action.accent.bg` |

### 8.2 Data display

| Component | Spec |
|---|---|
| **Card / widget** | `bg.surface`, 1 px `border.subtle`, `radius.lg`, 16 px padding. Title in `h3`. The whole card is one tap target that opens its tab (F-DASH-01). Reorder by long-press and drag. |
| **Hero card** | `bg.brand`, `radius.xl`, 20 px padding. `overline` label, `display` amount in `text.onBrand`, one `caption` line below. Used for Safe-to-Spend. |
| **List row** | Minimum 56 high, 16 px side padding. Left: 36 px icon or logo. Middle: `bodyStrong` title, `caption` subtitle. Right: `amount`, right-aligned. Divider 1 px `border.subtle`, inset to the text. |
| **Transaction row** | A list row with merchant, category and wallet. Unapproved imports show a Sea dot (`status.info.solid`). Swipe right to approve, left to skip, with undo (YNAB §8.2). |
| **Budget category row** | Name, Available as a status pill, and a 6 px progress bar. One color per bar, from §4.4. Spending categories: the fill is what's spent. Goals, bills and saving: the fill is what's funded. The track is the rest. Tap a negative Available to cover it. |
| **Status pill** | 24 high, `radius.full`, 10 px side padding, 12 px / 600 label, `status.*.text` on `status.*.bg`, with a leading icon when the label alone could be misread |
| **Banner** | Full-width strip under the top bar: `status.*.bg`, icon, one sentence, one action. Used for Ready to Assign, expired bank consent, offline. |
| **Delta** | `amountSm` with ▲ or ▼, a sign and `delta.gain` / `delta.loss` |
| **Holdings row** | Name and ticker · value · weight vs target as a thin band bar (amber and ⚠ when out of band) · P/L delta (TT §14.1, §14.4) |
| **Price** | Value in `amount`, then time in `mono` `caption`. Stale: `text.muted` and ⓘ. |
| **Profile badge** | 20 px circle in the profile's color with its initial; shown on every piece of linked data. Linked data has no edit controls (F-SEC-08). |
| **Connection status** | Institution, last-sync time, a refresh action, and a countdown to consent expiry (F-ACC-02; WAL §16 item 7) |
| **Alert bell** | Outline = armed · filled with a badge = triggered · bell with "zz" = snoozed · grey = disabled (TT §14.4) |
| **Privacy mask** | Amounts become `••••` in `text.muted`; percentages stay (TT §14.4). Toggle: an eye icon in the top bar. |

### 8.3 Containers and feedback

| Component | Spec |
|---|---|
| **Bottom sheet** (Compact) | `bg.raised`, top corners `radius.xl`, 36 × 4 px grabber, `overlay.scrim` behind. Used for quick add, detail and "how is this calculated". |
| **Inspector** (Expanded and up) | The same content as the bottom sheet, in the 360 px right pane |
| **Dialog** | For confirmation only. 320–480 wide, `radius.xl`, primary action on the right. |
| **Toast** | Bottom of the screen, `bg.brand` with `text.onBrand`, 4 seconds, with **Undo** after any reversible action — approve, move money, drag to a new date (TT §13.7) |
| **Empty state** | 48 px icon, one sentence, one primary action |
| **Loading** | Skeleton blocks in `bg.sunken` matching the final layout. No spinners on full screens. |
| **Error** | Inline, next to what failed, in plain words with a way forward. Never a bare code. |

## 9. Charts

From F-DASH-02: one shared chart set — line / area, bar, donut, progress bars and rings first; Sankey and calendar later (suggested phasing: MVP, then V1). The marks are *(proposed)*.

| Chart | Marks |
|---|---|
| **Line / area** | 2 px line, round joins. Area fill is the line color at 12%. No dots except the scrubbed point (8 px, with a 2 px surface ring). |
| **Bar** | 4 px rounded top, flat base on the axis, 2 px gap between bars. Income vs expenses uses slots 1 and 2, never green and red. |
| **Donut** | Ring thickness 22% of the radius, 2 px surface gap between slices, total in the centre in `amountLg`. At most 6 slices plus "Other". |
| **Progress bar** | 6 px, `radius.full`, track `bg.sunken`, fill `status.*.solid` |
| **Progress ring** | Stroke 10% of the diameter; same colors as the bar |
| **Sankey** (V1) | Flows at 40% of their source color; labels outside the nodes |
| **Calendar** (V1) | Sequential or diverging ramp per day (§4.6); today outlined in `border.focus` |

Rules:

- **One y-axis.** Never two scales on one chart; use two charts.
- **Timeframes:** 1M · 3M · YTD · 1Y · All · custom, as a segmented control above the chart.
- **Scrub for values:** touch or hover shows a crosshair and a tooltip with exact values; tapping a point drills into the transactions behind it.
- **Axes and grid recede:** `chart.grid` hairlines, `chart.label` text, no chart border.
- **Legend:** always present for two or more series; never rely on color alone.
- **Table view:** every chart has a "show as table" option, for screen readers and for checking numbers.
- **Privacy Mode:** axis values and tooltips are masked; shapes stay.

## 10. Patterns

| Pattern | Rule | Source |
|---|---|---|
| **How is this calculated** | Tapping an amount opens a sheet with the formula in words, the inputs and the list of transactions. Safe-to-Spend shows each subtracted line. | FS §1; F-BUD-04 |
| **Privacy Mode** | One tap masks amounts everywhere, including linked figures, widgets and share images. Home-screen widgets start masked. No live price on the lock screen. | F-SEC-06; TT §14.2 |
| **Review queue** | New imports sit at the top of Expenses with a count. Card mode on phone: swipe to approve or skip. List mode on web: keyboard `A` to approve. | YNAB §6.3, §8.2 |
| **Reversible recognition** | Whatever the app recognises — a quick-add chip, an auto-category, a matched transfer — can be undone in one tap. | TT §5.7 |
| **Linked profiles** | A profile badge on every linked figure; no edit controls on linked data; the scope switch updates every widget in place. | F-SEC-08 |
| **AI answers** | Shown in an info-tinted block (`status.info.bg`) with the numbers, links to the transactions behind them and the data's timestamp. Always labelled as informational. No AI answer before consent. | PS Features §7 (AI rules); TT §16 |
| **Alerts and notifications** | Neutral, factual copy. A triggered alert becomes an item to review, not just a notification. | TT §13.5, §16 |
| **Habits** | One widget and one screen. A ring per habit; completion is a quiet check. Skipped days don't break anything visible. | F-HAB-01; TT §5.9 |
| **Destructive actions** | Confirmation that names the consequence ("Unjoin — both profiles lose access now"). | F-SEC-08 |
| **Offline** | A neutral banner; edits queue and show a small "pending" clock until synced. | PS Tech Stack |

## 11. Motion and micro-interactions

*(proposed)* — calm is a rule, not a taste (TT §16).

| Token | Value | Use |
|---|---|---|
| `duration.fast` | 120 ms | Presses, toggles, hover |
| `duration.base` | 200 ms | Sheets, tabs, chip changes |
| `duration.slow` | 320 ms | Screen transitions, chart draw-in |
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Things that move and stay |
| `easing.enter` · `easing.exit` | `(0, 0, 0, 1)` · `(0.4, 0, 1, 1)` | Things that appear · leave |

- **Allowed:** fades, short slides, progress bars filling, numbers updating in place.
- **Not allowed:** bounces, confetti, pulsing prices, count-up animations on balances, anything on a buy or a sell.
- **Quiet celebration** for process milestones only — a goal funded, a loan paid off: the ring closes, a check appears, one line of text. Nothing else (YNAB §11; TT §16).
- **Reduce motion:** when the system setting is on, slides become fades and durations drop to zero.
- **Haptics** *(proposed)*: a light tap on approve, complete and toggle. None on money moving.

Interactions carried over from the project spec (PS UI/UX): tap any number · privacy toggle · reversible chips · long-press "+" for voice · inline calculator · swipe to review · swipe a category to move money · drag writes data with an undo toast · chart scrubbing · scope switch.

## 12. Accessibility

Target: **WCAG 2.2 level AA** *(proposed)*.

- **Contrast:** text 4.5 : 1, large text and UI outlines 3 : 1. The token build enforces it (§4.7).
- **Never color alone:** every status has an icon or label; gains and losses have ▲ ▼ and a sign; charts have legends and a table view.
- **Touch targets:** 44 × 44 px minimum.
- **Text size:** honor the system setting up to 200%; no fixed-height text containers.
- **Screen readers:** amounts are read as money ("eighty-six euros forty, outflow"), not digit by digit. Charts expose a summary and the table view. Privacy Mode reads "hidden".
- **Focus:** a visible 2 px `border.focus` ring on every interactive element on the web; logical tab order; no keyboard traps in sheets.
- **Motion:** honor Reduce Motion (§11).
- **Language:** set the screen's language so Croatian and English are pronounced correctly.
- **Color-vision:** chart palette validated for protanopia and deuteranopia (§4.6); status never depends on telling green from red.

## 13. Voice in the interface

The full voice is in the brand brief (BB §3). In the UI it comes down to five rules:

1. **Calm.** "You're on track. €412 is safe to spend until payday." No exclamation marks.
2. **Clear.** Answer first, detail one tap deeper. Plain words over finance terms.
3. **Honest.** Show the rate, the date and the source. Say what failed and what to do.
4. **Respectful.** State the fact; the user decides. "Stocks are 72% of your portfolio. Your target is 60%." Never "Sell now".
5. **Open.** No upsell copy anywhere — there is nothing to upsell.

Buttons say what happens ("Add wallet", "Import CSV", "Unjoin profile"), not "OK" or "Submit".

## 14. Tokens and implementation

### 14.1 Files

| File | Format | For |
|---|---|---|
| `tokens/tokens.json` | W3C Design Tokens format, with aliases | The reference; design tools and any token pipeline |
| `tokens/theme.ts` | Typed TypeScript objects: `light`, `dark`, `typography`, `space`, `radius`, `size`, `shadow`, `motion`, `breakpoint` | The React Native app and the shared web target |
| `tokens/tokens.css` | CSS custom properties, light by default, dark through `prefers-color-scheme` and `[data-theme="dark"]` | Any plain-web surface: docs site, landing page |

All three are generated by `tools/build_tokens.py`, so they always agree. To change a value, edit it there and run the script again; it re-checks contrast and the chart palette before writing. `theme.ts` type-checks under `tsc --strict`.

### 14.2 Using them

**Decided (D9, N10):** the app styles with **Uniwind** (Tailwind v4 for React Native) on top of `tokens.css`; `theme.ts` serves code that needs raw values (charts, native props, the `Icon` wrapper).

- **Theme (D4):** follow the system scheme (`useColorScheme` in the app, `prefers-color-scheme` on the web), with a System · Light · Dark override in Settings › Appearance, stored per device. Components read tokens by role (`bg-surface`, `theme.bg.surface`), never a hex.
- **Fonts in the app:** load static weights from `@expo-google-fonts/manrope`, `@expo-google-fonts/inter` and `@expo-google-fonts/jetbrains-mono`; the family names in `theme.ts` match those packages. Variable fonts are unreliable in React Native, so the variable files in `assets/fonts/` are for the web and for design tools.
- **Fonts on the web:** `@font-face` from the variable files, with `font-display: swap`.
- **Logo in the app:** render `pluthos-wordmark-currentcolor.svg` with `react-native-svg` and color it with `text.primary`, so it follows the theme.
- **Money maths** stays in the shared domain package (PS Tech Stack); this layer only formats.

### 14.3 Naming

`group.role[.part]` — `bg.app`, `text.muted`, `status.warning.text`, `action.primary.bgHover`. Scale steps (`adriatic.800`) appear only inside the token files.

## 15. Asset index

```
01 System Design/
├── system-design-spec.md              this document
├── preview/
│   └── system-design-overview.png     logo, color, type and components on one sheet (v0.1 colors; not regenerated)
├── tokens/
│   ├── tokens.json
│   ├── theme.ts
│   └── tokens.css
├── assets/
│   ├── logo/
│   │   ├── svg/   wordmark, symbol, symbol-small (adriatic, stone, black, white, currentcolor)
│   │   │          + pluthos-wordmark-construction.svg (clear space, baseline, x-height)
│   │   └── png/   wordmark at 28 pt @1x/@2x/@3x and 1200 px wide; symbol at 64–512 px
│   ├── app-icons/
│   │   ├── expo/  icon · ios-dark · ios-tinted · adaptive-icon · adaptive-icon-monochrome
│   │   │          · splash-icon · splash-icon-dark · favicon
│   │   └── web/   favicon.svg · favicon.ico · apple-touch-icon · icon-192 · icon-512
│   │              · icon-maskable-512 · site.webmanifest
│   ├── social/    github-social-preview-1280x640.png · og-image-1200x630.png
│   │              · readme-header-light.svg · readme-header-dark.svg
│   └── fonts/     Manrope, Inter, JetBrains Mono (variable .ttf) + their OFL licence texts
└── tools/
    ├── build_tokens.py                writes the three token files; checks contrast first
    ├── build_logo.py · logo.py        writes every logo, icon and social file
    └── README.md                      what each script needs and how to run it
```

**Expo configuration** — key names from the Expo documentation (checked 2026-11-20); confirm against the SDK version the project pins:

```json
{
  "expo": {
    "icon": "./assets/app-icons/expo/icon.png",
    "ios": {
      "icon": {
        "light": "./assets/app-icons/expo/icon.png",
        "dark": "./assets/app-icons/expo/ios-dark.png",
        "tinted": "./assets/app-icons/expo/ios-tinted.png"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/app-icons/expo/adaptive-icon.png",
        "monochromeImage": "./assets/app-icons/expo/adaptive-icon-monochrome.png",
        "backgroundColor": "#0F3B57"
      }
    },
    "web": { "favicon": "./assets/app-icons/expo/favicon.png" },
    "plugins": [
      ["expo-splash-screen", {
        "image": "./assets/app-icons/expo/splash-icon.png",
        "imageWidth": 200,
        "backgroundColor": "#EEEAE2",
        "dark": { "image": "./assets/app-icons/expo/splash-icon-dark.png", "backgroundColor": "#08202F" }
      }]
    ]
  }
}
```

- `icon.png` is 1024 × 1024, square, with no transparency and no rounded corners, as Expo requires. The splash images are 1024 × 1024 PNGs with a transparent background.
- `web.favicon` was not on the page checked; confirm that key in the app config reference.
- The Expo page does not say how the iOS `dark` and `tinted` images should look, so those two files are a best guess (Stone on Night; white on black). **D5:** they are checked on an iPhone through TestFlight in Phase 1.
- From Expo SDK 54, an Icon Composer `.icon` file can replace the three iOS images; not used for now (D5, needs a Mac).
- The web manifest uses `theme_color` `#0F3B57` and `background_color` `#EEEAE2`.

**README header for GitHub:**

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/social/readme-header-dark.svg">
  <img src="assets/social/readme-header-light.svg" alt="pluthos" width="360">
</picture>
```

## 16. Open points

| # | Point | Where |
|---|---|---|
| D1 | **Palette.** Decided: Adriatic & Stone (DL). | §4.1 |
| D2 | **The "Core" lockup.** Decided: dropped; "Core" in text only (DL). | §3.1 |
| D3 | **Icon set.** Decided: Lucide, with a shared `Icon` wrapper for filled states (DL). | §7 |
| D4 | **Theme defaults.** Decided: follow the system with an override; "Red means up" swap in the MVP (DL). | §4.5, §14.2 |
| D5 | **iOS icon variants.** Decided: three PNGs, checked through TestFlight in Phase 1 (DL). | §3.5, §15 |
| D6 | **Category colors.** Decided: auto-assigned from the 8 chart slots; the user may pick any of the same 8 (`category.colorSlot`) (DL). | §4.6 |
| D7 | **Brand-use note.** An open-source licence covers the code, not the name and logo. The licence is decided (N7: AGPL-3.0); the trademark / brand-use note is still open. | BB §8 |
| D8 | **Illustration style** for empty states and onboarding, if any. **Open.** | §7 |
| D9 | **Styling approach.** Decided with N10: Uniwind (Tailwind v4) over `tokens.css` (DL). | §14.2 |

Carried from the project spec and still relevant here: **Q7** (web and mobile at launch, or mobile first — decides how soon the Expanded layout is needed), **Q8** (habit-tracker scope), **Q10** (how deep linked-profile drill-down goes — decides where profile badges appear).

**N9 status:** closed. Palette decided (D1) and the tokens rebuilt from it; typeface, type scale and breakpoints stand as defined here.

## Sources

- **BB** — `claude/pluthos-core-brand-brief.md`, Draft v0.2 (2026-11-20), and the brand board *Pluthos Core — Brand direction*
- **PS** — `context/project-spec.md`, Draft v0.1 (2026-11-15), section "UI/UX Design System"
- **FS** — `context/feature-spec.md`, Draft v0.3 (2026-11-15)
- **YNAB** — `context/research/ynab-app-research-spec.md` (2026-11-04): §5.3, §5.5, §5.7, §8.1–8.3
- **TT** — `context/research/ticktick-app-research-spec.md` (2026-11-05): §5.7, §6.1–6.3, §13.15, §14.1–14.4, §16
- **WAL** — `claude/budgetbakers-app-research-spec.md` (2026-11-15): §5.4, §9.5, §16
- **DL** — `context/decisions-log.md`: D1–D6, D9 (2026-11-22)
- Owner's logo decision, 2026-11-20
- Expo documentation, checked 2026-11-20: [Splash screen and app icon](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/)
- Fonts: [Manrope](https://github.com/googlefonts/manrope), [Inter](https://github.com/rsms/inter), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) — SIL Open Font License 1.1, files from the Google Fonts repository
- Contrast: WCAG 2 ratios, computed. Chart palette: OKLab ΔE with Machado–Oliveira–Fernandes (2009) color-vision simulation, computed.

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.2.3 | 2026-11-23 | Quick add moved inside the glass tab bar (right end); "Search…" placeholder for the MVP; login switcher, scope switch and Budget account picker separated (§1, §5, §6) |
| v0.2.2 | 2026-11-22 | Quick-add button changed to option A: floating above the tab bar on the right; Portfolio label kept (§6.3) |
| v0.2.1 | 2026-11-22 | Quick-add button placed beside the tab bar; Investments tab labelled Portfolio (§6.3) |
| v0.2 | 2026-11-22 | D1–D6 applied: Adriatic & Stone scales and semantic tokens (light and dark), info status moved to Sea, chart palette re-tuned and re-validated, category colors from the 8 slots (`colorSlot`), new contrast results; lockup dropped; Lucide and the filled-state rule; theme override and "Red means up" swap; iOS icon variants and Expo colors updated; D9 styling noted; N9 closed |
| v0.1 | 2026-11-20 | First version: chosen logo, Ink & Porcelain tokens for light and dark, type scale, layout, components, charts, motion, accessibility, asset pack |
