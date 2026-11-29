# Pluthos Core — Decisions Log

Owner decisions on the open points, newest first. Each entry records what was decided, what it changes in the other specs, and what it leaves open. The specs it touches get updated in their next version; until then, this log wins where they disagree.

| | |
|---|---|
| **Owner** | Nikola Štefančić |
| **Started** | 2026-11-22 |
| **Updates** | `context/project-spec.md` · `context/feature-spec.md` · `context/implementation-plan-spec.md` · the database spec (not yet written) |
| **Tracked in** | TickTick **🚀PLUTHOS CORE** → ❓ OPEN QUESTIONS |

---

## 2026-11-29 · iOS at launch — home-screen web app first

**Status:** Decided (owner), 2026-11-29. Changes **I1** and **I4** for iOS only.

| | |
|---|---|
| **Decision** | iOS users get the Expo web build installed to the home screen (a PWA) at launch. Android ships on Google Play and the web app as planned. The native iOS app follows from the same codebase once donations cover Apple's $99 a year. |
| **Works on iPhone at launch** | Full-screen app with its own icon, web push (iOS 16.4+ home-screen apps), passkeys, the offline store, Ko-fi and GitHub Sponsors donations with no Apple cut. |
| **Moves to after launch** | App Store listing, TestFlight, the D5 icon check on a device, the Face ID biometric lock on iOS, the iOS in-app tip jar. |
| **New work** | Web app manifest and service worker; an "Add to Home Screen" guide on the landing page; a Phase 0 check of install, push, passkey sign-in and offline storage on a real iPhone. |
| **Development** | Test on an iPhone with Expo Go, keeping to libraries Expo Go includes. |
| **Cost** | Until launch: Google Play ($25 once) plus a domain. Cloudflare starts on its free plan and moves to Workers Paid when the 10 ms CPU limit is hit. The domain is bought at the first sign-up by someone other than the owner. |
| **Not chosen** | Paying for the Apple Developer Program from Phase 1 (the plan as of v0.6). |

---

## 2026-11-22 · Q2, Q4, Q6 — AI research scope, encryption, tax rules

**Status:** Decided (owner): **Q2 B · Q4 A · Q6 A.**

**Q2 — what F-AI-03 "AI research" covers**

| | |
|---|---|
| **Scope** | The user's own finances **plus the instruments they hold or watch**: what an ETF holds, its fees, its dividend history, how a holding fits the portfolio. |
| **Data** | The user's own market-data key (N10 part 4) and public fund documents (factsheets, key information documents). No paid news or fundamentals feeds. |
| **Rules carried over** | Engine computes, model explains; consent before any data goes to a model; informational only — no buy or sell suggestions, no personalised recommendations (PS Features §7). |
| **Pairs with** | F-INV-04 ETF X-Ray (Later): the same holdings data feeds both. |
| **Not chosen** | A, own finances only (F-AI-03 merged into F-AI-02); C, open market research (licensed data the project can't pay for, and closer to regulated advice). |

**Q4 — end-to-end encryption vs server-side features**

| | |
|---|---|
| **Decision** | **No end-to-end encryption.** Strong server-side encryption instead: TLS in transit; encryption at rest (Neon); **field-level envelope encryption** (as S3) for secrets — bank, broker, market-data and AI keys — and for free text: transaction notes and memos *(field list proposed; final list in the database spec)*. |
| **Privacy answer** | Self-hosting: anyone who wants no third party holding their data runs their own instance (Docker Compose, N10 revision). |
| **F-SEC-03** | Renamed **"Encryption"** and moved to the **MVP** (Phase 1 sets up the key handling; fields are encrypted as each table is built). The MVP feature count becomes 27; Later drops to 11. |
| **Later idea, not a promise** | An opt-in end-to-end "private vault" mode for one login, with bank sync, server AI, alerts and linked logins switched off (option B). Not planned. |
| **Not chosen** | B, A plus an opt-in vault mode as a commitment (a second data path); C, end-to-end encryption for everyone (reverses server sync, server-side positions, Cron/Queues jobs and the linked-login view). |
| **Trade-off** | The server operator can technically read financial data on the public instance; the privacy policy says so plainly, and access is limited by the encryption above and by logging. |

**Q6 — which tax rules the tax features follow**

| | |
|---|---|
| **Decision** | **Croatia first**, other countries as plug-in rule modules. |
| **Croatian module (individuals)** | Gains on shares, ETFs, bonds, fund units and crypto taxed at **12%**; **exempt after a two-year holding period**, per lot; **FIFO mandatory**; losses on assets sold within two years offset gains in the same year; a yearly summary for the user's own tax filing. Sources checked 2026-11-22 (see below). |
| **Rates in configuration** | Rate, exemption period and offset rules live in a config file per country, not in code, because they have changed before (the exemption was three years before 2024 per older sources; the rate was 10% in older sources). |
| **F-TAX-01 reframed** | "Tax-free date" reminders (e.g. "this lot becomes tax-free on 3 March" before a sale) and loss-offset hints within the year. Classic loss harvesting matters less in Croatia. |
| **F-TAX-02** | FIFO is the default and the only method under the Croatian module; LIFO only in a country module that allows it. Matches the FIFO default already in Phase 4. |
| **Other countries** | Lot tracking and gain reports without tax maths, until a contributor adds a module. |
| **Out of scope** | Business accounts (d.o.o., obrt): company tax, not capital-gains rules; the legal form stays a label (Q1e). |
| **Wording** | Every tax figure is labelled an estimate, with "confirm with your accountant". Not tax advice. |
| **Not chosen** | B, generic only (no tax-free dates, no estimate); C, several countries at launch (too much to keep current for one developer). |

**Sources (Q6, checked 2026-11-22):** [Top7 — Tax on stocks and crypto in Croatia](https://top7.hr/en/finance/stocks-crypto-tax-croatia) (12%, two-year exemption) · [UniCredit GSS — Croatian capital gains tax](https://gss.unicreditgroup.eu/node/56071) (FIFO record keeping; its three-year period is the older rule) · [CMS Expert Guide — crypto taxation in Croatia](https://cms.law/en/int/expert-guides/cms-expert-guide-on-taxation-of-crypto-assets/croatia) (loss offset, crypto treated as financial assets). To re-check against Porezna uprava before building the module.

**What it changes:** implementation plan Phase 1 (encryption key handling, F-SEC-03 in the MVP) and Phase 8 (F-AI-03 scope, Croatian tax module); the dependency table loses Q2, Q4 and Q6. Feature spec v0.4 takes the new F-AI-03 scope, the F-SEC-03 rename and phase, and the F-TAX-01 / F-TAX-02 changes. The database spec marks the encrypted fields.

---

## 2026-11-22 · I1, I2, I6, I7 — Release order, public repository, landing page, new feature IDs (and I3–I5 closed)

**Status:** Decided (owner): **I1 B · I2 A · I6 A · I7 A.** I3, I4 and I5 were already settled and are closed here.

| # | Decision |
|---|---|
| **I1** — release order | **Web first, stores when approved.** The web app opens as a public beta when Phase 6 is ready; the iOS and Android apps follow as their reviews pass. The "we're live" announcement goes out once all three are up. |
| **I2** — repository | **Public from Phase 1**, as soon as it has the AGPL licence, the app-store exception, DCO check, README and CI with secret scanning. |
| **I7** — feature IDs | **Accepted:** `F-WEB-01` Landing page and `F-DON-01` Support the developer, both MVP (Phase 6), into feature spec v0.4. |
| **I3** — donation provider | Closed: decided in N7 part 2 (GitHub Sponsors + Ko-fi). |
| **I4** — iOS donations | Closed: decided in I4 (store in-app-purchase tip jar). |
| **I5** — no affordable aggregator | Closed: settled by N6 (public instance launches with file import only if Salt Edge's price doesn't work). |
| **I6** — landing page | **Inside the app monorepo** as `apps/landing`, sharing `tokens.css`, fonts and the logo, built in the same CI; hosted on Cloudflare Pages (N10 revision). It runs on the free `*.pages.dev` address until launch. **Domain still to pick:** check availability and price of `pluthos.app`, `pluthos.eu`, `pluthos.hr` (or others) before Phase 6; the cost goes on the N6 cost line. |

**Not chosen:** I1 A (all three on one day) and C (mobile first); I2 B (public only at launch); I6 B (separate repository); I7 B (no IDs).

**What it changes:** implementation plan §1, §2, Phase 6 and §12 updated; the Release task in TickTick follows web-first order.

---

## 2026-11-22 · N4 + N5 — Phasing conflicts and research proposals

**Status:** Decided (owner): **all recommendations accepted.**

**N4 — phasing conflicts**

| Conflict | Decision |
|---|---|
| **Rebalancing** (FS: Later · TT: phase 2) | Split. **Target weights with a drift band** (amber band and ⚠ on the holdings row, SD §8.2) in **V1**, as part of F-INV-04. The **rebalance calculator** with buy / sell amounts stays **Later** (F-INV-05). |
| **Calendar** (FS: V1 · TT: phase 1) | **V1** (F-DASH-02 calendar), with bills and dividend dates. The MVP keeps the dashboard's "Due in the next 7 days". |
| **Habits vs routines** | One engine (Q8). **Routines** — contribution plans and review cadences that tick themselves from the ledger — in **V1**, on the habit engine (F-HAB-01). |

**N5 — research proposals**

| Proposal | Decision | Home |
|---|---|---|
| Credit-card payment category | **MVP** | F-BUD-01 |
| Money-moves ledger | **MVP** | F-BUD-01 |
| Approve / match queue (review queue) | **MVP** | F-EXP-01, F-EXP-02 |
| Scheduled transactions | **MVP** | F-EXP-04 |
| Category templates | **MVP** | F-BUD-01 |
| Auto-assign | V1 | F-BUD-01 |
| Focused views (Underfunded, Overfunded, Overspent, Money available) | V1 | F-BUD-01 |
| Reconciliation | V1 | F-ACC-02 |
| Investment quick-add grammar | V1 | F-EXP-02, F-INV-01 |
| Financial calendar | V1 | F-DASH-02, F-INV-03 |
| Routines | V1 | F-HAB-01 |
| Target allocations | V1 | F-INV-04 |
| Rebalance generator | Later | F-INV-05 |
| Price and drift alerts (hysteresis, cool-down, no firing on stale data; a fired alert creates a review item) | V1 | **new `F-INV-06`** |
| Actions (planned buys, sells, contributions and reviews as dated items, with a "Passed" outcome) | Later | **new `F-INV-07`** |
| Saved views | Later | F-AI-01 |
| Portfolio reports | Later | F-TAX-03 |
| Today · This Week · Inbox | **No** — the dashboard covers it | — |
| Act · Plan · Automate · Drop matrix | **No** — task-manager feature | — |
| Countdowns | **No** — goal dates (F-BUD-03) cover it | — |
| Idea pipeline, timeline, research sessions | **No** — leans towards active trading | — |
| Discipline score and milestones | **No** — already declined in Q8 | — |

**What it changes**

- **MVP:** five proposals join, all inside existing features, so the MVP feature count stays 26. Phase 2 gets the review queue and scheduled transactions; Phase 3 the credit-card payment category, money moves and category templates.
- **V1:** gains `F-INV-06` Price and drift alerts plus the folded items above. **Later:** gains `F-INV-07` Actions.
- **Feature spec v0.4** takes both new IDs and the folded mechanics (Phase 0 task).

---

## 2026-11-22 · Q10 + Q11 — Linked logins: how much is visible, and how many

**Status:** Decided (owner): option **A** for both — **totals only**, between **exactly two logins, always both ways**.

**Q10 — what the linked login shows**

| | |
|---|---|
| **Visible** | The combined dashboard figures: net worth, cash flow, spending by category, portfolio value and allocation. Every figure can be split by login; totals are in the viewer's base currency. |
| **"How is this calculated"** on a linked figure | The formula and the totals behind it, split by login and by category or wallet. **No list of the linked login's transactions or holdings.** To see those, switch to that login (account switcher). |
| **Not visible** | The linked login's transactions, holdings, Budget tab, settings, connections and keys. Search does not return linked data. |
| **Phasing** | MVP: combined dashboard and net worth. V1: the other analytics; the AI assistant may read linked **totals** only. |
| **Not chosen** | B, drill-down to linked transactions and holdings, with linked data in search (recommended); C, a full read-only view of every screen. |
| **Trade-off** | "Every number explains itself" stops at totals for linked figures; the transaction-level answer is one login switch away. |

**Q11 — who can be linked**

| | |
|---|---|
| **Rule** | Exactly **two logins**, always **both ways**. No one-way links, no chaining (A–B and B–C never lets A see C). |
| **Why it's enough** | The person joining owns both logins (they sign in to both), and businesses live as accounts inside a login (N1), so a third login is rarely needed. Sharing with other people is household spaces and advisor access (V1 / Later). |
| **Data model** *(proposed)* | Store a link as a small group with members and a member limit of 2, so a larger limit later is a setting, not a rewrite. |
| **Not chosen** | B, a group of up to about five logins; C, one-way links. |

**What it changes:** Phase 5 (linked logins) builds the totals-only combined view; the server returns only aggregates for linked data, so transaction rows of a linked login never leave the server for the other login. The project spec's line "search and the assistant can read linked data in the combined view" now reads "linked totals only". The database spec gets the link group (limit 2).

---

## 2026-11-22 · Q9 — How investment holdings get in (crypto included)

**Status:** Decided (owner): **exchange APIs plus manual portfolios.** Kraken (and Trading 212) sync stays as decided in the Investments entry, and **any investment wallet can also be created and kept by hand**, with no external platform connected. On-chain wallet-address tracking was not chosen; it can be raised again for V1.

| | |
|---|---|
| **Manual wallet** | Add wallet › **Manual**: name, type (brokerage, crypto, fund, other) and currency. No keys, no connection. Crypto held in your own wallet (Ledger, MetaMask…) is entered this way. |
| **Adding holdings** | Two ways: a **position** (instrument, quantity, average cost and date, stored as one opening BUY) or the individual **buys, sells, dividends and fees**. Both write to `ledger_txn` with `source = manual`, so lots, value and allocation work exactly as for synced wallets. |
| **Prices** | Through the price adapter (N10 part 4): Kraken's public API for crypto, the user's own key for stocks and ETFs. Without either, the user types a price, shown with its date like any stale price. |
| **Status** | The wallet shows a **Manual** badge and the date of the last edit instead of a sync time (S6: honest status). |
| **Import** | CSV into a manual wallet, the same path as the Revolut import. |
| **Connecting later** *(proposed)* | A manual wallet can be linked to a broker later; synced rows are matched to manual ones by date, instrument and quantity, so history isn't counted twice. |
| **Safety** | No field anywhere asks for a private key or seed phrase. |
| **Not chosen** | Watch-only on-chain addresses (options B and C): per-chain integrations, spam tokens and the privacy cost of address lookups, for little gain over a manual wallet at this stage. |

**What it changes:** Phase 4 (implementation plan) gains manual portfolios; F-INV-01 "manual holdings" is confirmed to cover every wallet type, crypto included. The database spec uses the existing `wallet.status` (linked · manual) and `ledger_txn.source`.

---

## 2026-11-22 · Q8 — Habit tracker scope

**Status:** Decided (owner): option **B** — a built-in set of money habits plus habits the user creates; quiet streaks; no scoring.

| | |
|---|---|
| **Built-in habits** | About six: review new transactions, weekly budget check-in, no-spend day, monthly net-worth review, read a short money lesson, monthly contribution. Each ticks itself from the in-app action where the app can tell (`habit.autoSource`). |
| **User-created habits** | Name, icon, repeat rule (RRULE), optional goal and unit ("cook at home 4× a week"). Checked in by hand (`autoSource` empty). |
| **Streaks** | Shown quietly. A skipped or snoozed day never resets one. A quiet celebration at a milestone, nothing else. |
| **No gamification beyond that** | No points, badges, discipline score or leaderboards ("calm, not gamified", SD §2). |
| **Size** | Still "mini": one dashboard widget and one screen. |
| **Not chosen** | A, built-in habits only; C, adding the 0–100 discipline score and badges. |

**What it changes:** Phase 4 builds both kinds of habit. One habit engine, so the later investing routines (regular contributions, review cadences) reuse it — this settles the "habits vs routines" part of N4.

---

## 2026-11-22 · Quick-add button position

**Status:** Decided (owner), **revised 2026-11-23**: the "+" now sits **inside the floating glass tab bar, at its right end**. History: C (beside a shorter tab bar) → A (floating above the bar) → this, after the UI round 1 review showed the floating button covering the amount column on every tab. The owner allowed middle or right; right was taken so the five tabs keep their order and the button stays under the right thumb. The fourth tab keeps the label **Portfolio**.

| | |
|---|---|
| **Phone (Compact)** | One glass bar: Dashboard · Expenses · Budget · Portfolio · More, then a 52 px round "+" in Adriatic (Sea light in dark mode). Tab labels 10 px. Tap opens the quick-add sheet; long-press starts voice (TT §14.2). Nothing floats over the content any more. |
| **Tablet rail, desktop web** | Unchanged: "+" at the top of the rail; "Add transaction" in the web top bar. |
| **Not chosen** | A, floating above the bar (covered amounts); B, "+" in the middle of the bar; C, a separate button beside a shorter bar. |

**What it changes:** SD §6.3 (Tabs and Quick add rows). Canvas "Pluthos Core — App UI" updated 2026-11-23 with the other UI round 1 fixes: bottom edge blur under the tab bar; the S2 line removed from both wallet screens; one-row web top bar; sidebar grouped as Personal account › wallets › products; login switcher ("Nikola · Personal login") separate from the scope switch (This login · Work login · Combined) and from the Budget's account picker; an "Add a wallet" card with Connect · Import · Keep it by hand (Manual); single-colour budget bars (spending: fill = spent; targets: fill = funded); "Search" instead of "Ask or search" in the MVP; dates, buttons and labels aligned.

---

## 2026-11-22 · D6 — Category colours

**Status:** Decided (owner): option **A** — assigned automatically from the 8 categorical chart slots, in order; the user may change a category's colour to any of the **same 8 swatches**. No free colour picker.

| | |
|---|---|
| **Default** | A new category takes the next slot in turn (slot 1 → 8, then around again). |
| **Changing it** | Category › Colour shows the 8 swatches; the choice is stored on the category (`colorSlot` 1–8). |
| **Guarantees kept** | Every swatch passes contrast in light and dark, none is green, yellow or red (status colours), and the palette stays validated for colour-vision deficiency. A category keeps its colour in every chart. |
| **Not chosen** | B, always assigned with no choice; C, free colour picker (risk of status-like reds and contrast failures). |

**What it changes:** the database spec gets `category.colorSlot` (smallint 1–8). SD §4.6 and §7 (category icons) move to Decided. Charts with more than 6 categories still fold the rest into "Other".

**With D1–D6 decided**, the D1 rework pass can run: tokens, chart palette check, logo and icons, the system design spec and the canvas.

---

## 2026-11-22 · D5 — iOS icon variants

**Status:** Decided (owner): option **A** — three 1024 px PNGs generated by `tools/build_logo.py`: **light** (Stone mark on Adriatic), **dark** (Stone mark on Night), **tinted** (white mark on black, recoloured by iOS). Checked on an iPhone through an EAS cloud build and TestFlight; no Mac needed.

**Not chosen:** B, an Icon Composer `.icon` file (macOS-only tool, made by hand, not scriptable). Can be added later if a Mac becomes available.

**What it changes:** generated in the D1 rework pass; the device check becomes a Phase 1 item (first TestFlight build).

---

## 2026-11-22 · D4 — Theme defaults and gain / loss swap

**Status:** Decided (owner): option **A**.

| | |
|---|---|
| **Default theme** | **Follow the system** (`useColorScheme` on mobile, `prefers-color-scheme` on web). Override in Settings › Appearance: System · Light · Dark, stored per device. |
| **Gain / loss swap** | **In the MVP.** A toggle in Settings › Appearance ("Red means up") swaps the `delta.gain` and `delta.loss` tokens (and the diverging chart ramp, SD §4.6). ▲ ▼ and +/− signs never change, so meaning never depends on colour. |
| **Not chosen** | Light by default; the swap postponed to later. |

**What it changes:** SD §4.5 and the "Themes" row in SD §1 move to Decided. The `Delta` component and chart ramps read the swap from one setting.

---

## 2026-11-22 · D3 — Icon set

**Status:** Decided (owner): option **A** — **Lucide** (ISC licence), `lucide-react-native`, 24 px default, 2 px stroke, outline, `currentColor`.

| | |
|---|---|
| **Filled states** | Lucide has no filled set. The active tab and a triggered alert fill the icon's closed shapes with `currentColor`; an icon with no closed shape gets the bolder label and an indicator instead. |
| **Not chosen** | B, Phosphor (true filled weights, but rounder style and the canvas icons would change); C, Tabler (filled coverage uneven). |

**What it changes:** SD §7 moves from *(proposed)* to Decided. A small `Icon` wrapper in the app handles size, colour and the filled state, so the rule lives in one place.

---

## 2026-11-22 · D2 — The "Core" lockup

**Status:** Decided (owner): option **B** — drop the `pluthos Core` lockup. The logo is the **pluthos** wordmark everywhere; "Pluthos Core" is written in text only (README, store listings, docs). If a second Pluthos product ever appears, a lockup is made then.

**What it changes:** the `pluthos-core-lockup-*` files are removed from `assets/logo/svg/` and from `tools/build_logo.py` in the D1 rework pass; SD §3.1 and §3.3 lose the lockup row.

---

## 2026-11-22 · D1 — Palette

**Status:** Decided (owner): option **B** — **Adriatic & Stone** (BB §6). Replaces the proposed Ink & Porcelain. Closes **N9** once the tokens are rebuilt.

| Role | Name | Hex (from BB §6) |
|---|---|---|
| Brand / primary text / primary button / logo | **Adriatic** (deep sea) | `#0F3B57` |
| Accent: links, focus, selection, info, chart slot 1 | **Sea** | `#236A90` |
| Light background | **Stone** (Dalmatian limestone) | `#EEEAE2` |
| Dark background | **Night** | `#08202F` |
| Dark-mode accent | **Sea light** | `#7CBCDD` |

Brief's contrast (WCAG): ink on ground 9.8 : 1, accent on ground 5.0 : 1, night accent 8.0 : 1 — all pass AA.

**Rework needed** (one pass, after D2–D6 are decided, since D4 and D6 touch the same files)

- `tools/build_tokens.py`: new `adriatic`, `sea` and `stone` scales replace `ink`, `iris` and `porcelain`; all semantic tokens re-derived for light and dark; the 132 contrast pairs re-checked.
- **Info status and chart slot 1** move from Iris to Sea. The categorical chart palette must be re-validated: slots 4 (sky `#2494D9`) and 6 (blue `#3769CA`) sit near Sea and may need to change so neighbours stay distinct under colour-vision simulation.
- **Logo and icons:** every `ink` colorway becomes Adriatic; app icon becomes a Stone mark on an Adriatic square; Android adaptive background `#0F3B57`; splash backgrounds Stone / Night; social images and README headers regenerated.
- **System design spec** §1, §3.4, §4.1–4.7 and the Expo config block updated.
- **Design canvas:** every artboard recoloured to the new tokens.

**Not chosen:** A, Ink & Porcelain (already built; no rework); C, Plum & Paper.

**Rework done (2026-11-22):** tokens rebuilt (132 contrast pairs pass; tightest: light `status.warning.solid` on `bg.sunken` 3.02 : 1, `text.link` on `bg.sunken` 4.56 : 1). Info status moved to Sea. **Chart slot 1 stayed iris** rather than moving to Sea: a series in Sea would read as a link or info note, and no valid 8-colour order starting from Sea was found; teal and sky were darkened slightly and dark purple lightened, and the palette re-passed the colour-vision check (worst neighbour ΔE 12.1 light / 9.3 dark). Logo, app icons, social images regenerated in Adriatic / Stone; lockup removed (D2). System design spec v0.2 written. Canvas "Pluthos Core — App UI" recoloured (accent uses → Sea; chart series, category icons and wallet allocation stay on the chart palette), and the Connect Kraken screen's "restrict to server IP" step removed (S2 revision).

---

## 2026-11-22 · N6 — Who pays the running costs

**Status:** Decided (owner): option **A** — the owner covers the fixed base cost; bank sync on the public instance is capped by what donations carry.

**Fixed costs** (with the managed stack, prices checked 2026-11-22)

| Item | Cost |
|---|---|
| Cloudflare Workers Paid | $5 a month ($60 a year) |
| Neon Postgres (free plan), Cloudflare Pages, Resend (free), Expo Push, Expo builds (free plan), Frankfurter | $0 |
| Apple Developer Program | $99 a year |
| Google Play registration | $25 once |
| Domain | Depends on the ending; check before buying |
| **Total** | **About $185 in year one, about $160 a year after**, plus the domain |

**Rules**

| | |
|---|---|
| **Who pays** | The owner pays the fixed costs. Donations (N7, I4) offset them. |
| **Market data, AI** | The user's own keys (N10 parts 4 and 6): no cost to the project. |
| **Bank sync (Salt Edge)** | The one cost that grows with users. The public instance offers bank sync up to a **cap of connections that donations can carry**; beyond it, a **waitlist**. The cap is set once Salt Edge's price is known (Phase 0 prototype). If the price doesn't work, the public instance launches with **file import only** (I5 fallback). Self-hosters bring their own Salt Edge account. |
| **Transparency** *(proposed)* | Next to the supporter line on the landing page and README: "Costs €X · Donations €Y this month", updated monthly by hand. |
| **Neon growth** | When the database outgrows Neon's free plan, it moves to the Launch plan (pay as you go, no monthly minimum); the cost line shows it. |
| **Not chosen** | B, invite-only public instance until donations cover costs (slower growth, weaker "free" pitch); C, open public instance with uncapped bank sync (Salt Edge bill grows with every user, no ceiling). |

**What it changes:** N6 closes. Phase 0's Salt Edge prototype must return a price per connection so the cap can be set. Phase 5 adds the connection cap and waitlist to the Connections screen. Phase 6 adds the cost line to the landing page.

---

## 2026-11-22 · N10 revision — Managed hosting (Cloudflare Workers + Neon)

**Status:** Decided (owner): option **A**. **Supersedes** N10 part 2 (Hetzner VPS with Coolify), the pg-boss line of N10 part 1, the self-hosted container of N10 part 5, and safety rule S2 as written in the Investments entry. Reason: the owner wants the cheapest managed option and no server upkeep.

| Layer | Decision |
|---|---|
| **API** | Hono on **Cloudflare Workers** (Workers Paid plan, $5 a month minimum, checked 2026-11-22). |
| **Database** | **Neon Postgres**, EU region (Frankfurt). Free plan to start: 100 CU-hours of compute per project per month, 1 GB storage, scale-to-zero after 5 minutes idle. Launch plan (pay as you go, no monthly minimum) when it outgrows that. Connected through Cloudflare Hyperdrive. Preview branches per pull request. |
| **Background jobs** | **Cloudflare Cron Triggers + Cloudflare Queues** (bank and broker syncs, FX, notifications, retries); up to 15 minutes of CPU per cron or queue run. |
| **Job interface** | All jobs go through one small interface in the server: **Queues** in production, **pg-boss** for local development and self-hosters. Moving production to Render or a VPS later is a deploy change, not a rewrite. |
| **Web app and landing page** | **Cloudflare Pages** (static Expo web build; landing page). |
| **FX** | The public **Frankfurter API** (`api.frankfurter.dev`), daily cron writes `fx_rate`. Self-hosters may still run the Frankfurter container. Rules from N10 part 5 (rate and date shown, rate kept per transaction) unchanged. |
| **Email, push** | Unchanged (N10 part 7): Resend through the email adapter, Expo Push. |
| **Backups** | Neon's managed backups and restore; no NAS. |
| **Self-hosting** | Hono runs on Node as well, so self-hosters get a Docker Compose setup (`api`, `worker` with pg-boss, `postgres`). Production and self-hosting no longer share the exact same file; both share the code. |
| **No longer used** | Hetzner VPS, Coolify, Caddy, the DS224+ staging and backup role, the always-on worker in production. |

**Safety rule S2, revised:** Workers have no fixed outbound IP, so the public instance **cannot IP-lock** broker keys. S2 becomes: *IP restriction is recommended for self-hosters with a fixed IP; on the public instance, keys rely on S1 (read-only, Kraken keys with trade/withdraw/deposit permission refused), S3 (encryption) and S4 (never leave the server).* A leaked key can read the portfolio but cannot trade or move money. The setup screen no longer shows a server IP on the public instance.

**To check first in Phase 1**

- **Prisma on Workers** with the Neon / Hyperdrive driver adapter: bundle size, cold start, migrations. If it is painful, switch to **Drizzle**.
- **BetterAuth on Workers** with the Prisma (or Drizzle) adapter, including the `sign_in_method` table rename (N1).
- Envelope encryption (S3) with the Workers Web Crypto API.

**Fallback:** Render (API web service + background worker + Postgres, about $20 a month, Frankfurt) with pg-boss behind the same job interface.

**Cost:** about **$5 a month** to start (Workers Paid; Neon free; Pages free).

---

## 2026-11-22 · I4 — Donations inside the iOS and Android apps

**Status:** Decided (owner): option **A** — a tip jar through the stores' own payments on both platforms.

| | |
|---|---|
| **What** | A "Support Pluthos" screen with three one-off tips *(amounts proposed: €1.99, €4.99, €9.99)*, sold as consumable in-app purchases. Nothing is unlocked by tipping; a thank-you message only. |
| **iOS** | Apple In-App Purchase. Join the **App Store Small Business Program** (proceeds under $1M a year): 15% commission. Apple's unified EU terms from 1 October 2026: IAP 26%, or 15% for Small Business Program members (Apple newsroom, checked 2026-11-22). |
| **Android** | Google Play Billing, in the **15% service-fee tier** (first $1M a year). |
| **Code** | One IAP library for both stores (`expo-iap` or `react-native-iap`, chosen in Phase 6). The web app keeps the GitHub Sponsors and Ko-fi buttons (N7 part 2). |
| **No external links** | The store apps show no donation link to Ko-fi or GitHub Sponsors. The About screen's "Source code" link (AGPL) stays a plain link to the repository. |
| **Paperwork** | Apple: Paid Apps agreement, tax and banking forms. Google: a payments profile. **To check:** whether Google accepts an individual (not a business) payments profile in Croatia for in-app products. |
| **Not chosen** | B, no in-app donations at launch (contradicts the 2026-11-21 decision); C, EU link-outs to Ko-fi (Apple 10% on EU storefronts only, Google's EEA program needs a registered business, region-specific code). |
| **Tax** | Store payouts are income like the other donations; ask the accountant whether they are treated differently. Not tax advice. |

**What it changes:** I4 closes; plan §7's iOS and Android rows are settled. Phase 6 builds `F-DON-01` as: IAP tip jar on iOS and Android, GitHub Sponsors and Ko-fi buttons on web and the landing page. The Phase 0 prototype "donation flow against the store rules" becomes a test purchase in Apple's and Google's sandboxes.

---

## 2026-11-22 · N7 (part 2) — Donation channel

**Status:** Decided (owner): option **A** — **GitHub Sponsors + Ko-fi**. With this entry, **N7 is closed**. In-app donations on iOS and Android stay with **I4**.

| | |
|---|---|
| **GitHub Sponsors** | For developers. 0% platform fee on sponsorships from personal accounts (GitHub docs, checked 2026-11-22); Croatia is a supported region; one-off and monthly, custom amounts. Donors need a GitHub account. |
| **Ko-fi** | For everyone else: card or PayPal, no donor account needed; one-off and monthly. Paid straight into the owner's PayPal or Stripe. **To confirm at sign-up:** whether one-off tips carry a 5% service fee on the current free plan (sources disagree). Stripe/PayPal processing fees apply on top. |
| **Where they appear** | Landing page and the web app's Support screen: two buttons, "Sponsor on GitHub" and "Support on Ko-fi". The repository's `.github/FUNDING.yml` lists both. |
| **Disclosure** *(proposed)* | One line in the README and on the landing page, updated by hand monthly: "Supported by N people · €X this month". No donor names unless the donor opts in. |
| **Rules carried over** | Nothing is unlocked by donating; no ads; no selling of data (PS Monetization). Wording: "Everything is free. If Pluthos helps, you can chip in." (BB §3). |
| **Not chosen** | B, Open Collective (up to 10% host fee, fiscal-host admin); C, Liberapay + GitHub Sponsors (less familiar to non-developers, weak for one-off tips); Buy Me a Coffee (flat 5%). |
| **Tax** | Donations are likely taxable income in Croatia; whether they run through the planned obrt is for an accountant. Not tax advice. |

**What it changes:** Phase 6 sets up both accounts and adds the buttons to the landing page and the web Support screen. I3's provider question closes; I4 (iOS tip jar through in-app purchase, Android Play Billing or link-out) is still open.

---

## 2026-11-22 · N7 (part 1) — License

**Status:** Decided (owner): option **A**. Part 2 (donation channel) decided above.

| | |
|---|---|
| **License** | **GNU AGPL-3.0** for the whole repository: app, server, shared domain package. |
| **App-store exception** | An additional permission under AGPL-3.0 §7 that allows distribution through the Apple App Store and Google Play, so the store builds stay compliant with third-party contributions in them. Same approach as Signal's 2016 App Store authorization for its GPLv3 libraries. |
| **Contributions** | **DCO** (Developer Certificate of Origin): every commit carries `Signed-off-by`, checked by a free GitHub app. No CLA; contributors keep their copyright. |
| **Name and logo** | Not covered by the license. A brand-use note (D7) keeps "Pluthos" and the logo for the official project; forks must rename. |
| **Not chosen** | B, AGPL-3.0 with a CLA (puts off contributors and allows closing the code later); C, MIT (anyone could run a closed, paid copy or publish a closed store clone); GPL-3.0 (same store issue, no network clause). |

**Why:** forks that run Pluthos as a hosted service must publish their changes, as with Firefly III and Ghostfolio (both AGPL-3.0). Without a CLA the project can never be relicensed as closed, a promise that suits a finance app.

**Cost:** €0. Optional: a lawyer's review of the exception wording before the repository goes public; an EU trademark for "Pluthos" (EUIPO, €850 for one class online, checked 2026-11-22), which can wait until there are users.

**What it changes**

- **Phase 1:** `LICENSE` (AGPL-3.0 text), `LICENSE-EXCEPTION.md` (the app-store permission), the DCO check in CI, an SPDX header per source file *(proposed)*, and `CONTRIBUTING.md` explaining the sign-off.
- **Phase 6:** the brand-use note (D7) and a "Source code" link in the app's About screen, since the AGPL asks network users to be offered the source.
- **Self-hosting guide:** a modified public instance must link to its own source.

---

## 2026-11-22 · Investments tab — investment wallets and broker sync

**Status:** Decided (owner): option **B**, with the safety rules below.

**What the tab is.** Each broker or exchange is a **wallet** (Q1d), and its holdings are products and positions inside it. The owner's own example: **Revolut**, **Kraken** and **Trading 212**. The tab shows the total portfolio with a value chart, then one card per wallet with its value, change, allocation and last sync time, and opens into the wallet's positions and activity.

| Wallet | How data comes in (MVP) | Writes to |
|---|---|---|
| **Trading 212** | Public API (beta), Invest and Stocks ISA accounts only, read-only key | `ledger_txn` (N2) |
| **Kraken** | Private REST API, read-only key | `ledger_txn` |
| **Revolut** | CSV statement export (Revolut has no personal API); no key involved | `ledger_txn` |
| **Any other** | Manual entry or CSV (F-INV-01) | `ledger_txn` |

Prices follow N10 part 4: Kraken's public API for crypto, the user's own key for stocks and ETFs, the broker's own valuation where its API gives one.

### Safety rules (required)

| # | Rule | How it's enforced |
|---|---|---|
| **S1** | **Read-only keys only.** Trading 212: account data, portfolio and history scopes; never orders. Kraken: Query Funds, Query Ledger Entries, Query Closed Orders & Trades; never Create/Modify Orders, Cancel/Close Orders or Withdraw Funds. | **Kraken:** the server calls Kraken's API-key-info endpoint when a key is added and on every sync, and **refuses** any key with trade, withdraw or deposit permissions. **Trading 212:** no such check is known, so the setup screen lists exactly which boxes to tick, and the user confirms. |
| **S2** | ~~**Keys locked to the server's IP.**~~ **Revised** — see "N10 revision": IP restriction only for self-hosters with a fixed IP; the public instance relies on S1, S3 and S4. | ~~The setup screen shows the server's fixed IP and asks the user to add it as an IP restriction on both services.~~ |
| **S3** | **Keys encrypted at rest.** | Envelope encryption: the data key sits in the database encrypted; the key that unlocks it lives in the server's environment, not the database or backups. |
| **S4** | **Keys never leave the server.** | Only the sync worker decrypts them. The API never returns a key (Connections shows the last 4 characters); keys are redacted from logs and error reports. |
| **S5** | **Easy to revoke.** | Removing a connection deletes the key at once. The screen links to where to revoke it at Trading 212 or Kraken. |
| **S6** | **Honest sync status.** | Each wallet shows its last sync time; a failed or stale sync is marked, never hidden (SD §8.2), and raises a notification (N10 part 7). |

**Remaining risk, stated plainly:** with a full server break-in, an attacker could use the keys from the server itself. Because the keys only read, the worst case is that someone sees the portfolio — data the database already holds anyway. The Trading 212 API is in beta and may change, which would break sync until the adapter is updated.

**What it changes**

- **Phase 4** gains Trading 212 and Kraken sync and Revolut CSV import, behind a broker adapter interface (one file per broker), plus a minimal Connections screen for broker keys.
- **Phase 7c** keeps the other brokers, TWR and MWR, and dividends.
- **UI:** the Investments screens are redesigned around wallets (canvas "Pluthos Core — App UI").

---

## 2026-11-22 · N10 (part 7) — Push and email notifications

**Status:** Decided (owner): option **A**. With this entry, **N10 is closed**.

| | |
|---|---|
| **Source of truth** | An **in-app notification inbox**. Push and email only point to it. |
| **Push (iOS, Android)** | **Expo Push Service** (free), with enhanced push security turned on so only our server can send with its access token. `expo-notifications` is service-agnostic, so a later move to direct APNs/FCM changes only the server. |
| **Email** | One email adapter: **Resend** on the public instance (free plan: 100 a day, 3,000 a month, checked 2026-11-22); any SMTP server for self-hosters. An EU provider can replace Resend through configuration. |
| **Web push** | V1. |
| **Privacy** | Push text carries no amounts, merchants or balances by default ("2 bills due tomorrow"), because the lock screen shows it and the push provider relays it. Users can opt in to detailed text. |
| **Self-hosting** | Email works with the self-hoster's own SMTP details. Push to the store app goes through the official app's credentials, so a self-hosted server pushes only to an app the self-hoster builds; the in-app inbox works either way. |
| **Not chosen** | B, direct APNs and FCM (more setup for no MVP gain); C, no push until V1 (bill reminders and sync failures need it). |

**Events and channels** *(defaults; each user can change which events go to which channel)*

| Event | In-app | Push | Email |
|---|---|---|---|
| Bill due soon / overdue | ✓ | ✓ | — |
| Bank connection consent expiring | ✓ | ✓ | ✓ |
| Sync failed / stale data | ✓ | ✓ | — |
| Alert triggered, review queue waiting | ✓ | ✓ | — |
| Habit reminder | — | ✓ | — |
| Security: new sign-in, linked login joined or removed, 2FA changed | ✓ | ✓ | ✓ |
| Account emails: verify address, reset password, 2FA backup | — | — | ✓ |
| Weekly summary *(V1, optional)* | ✓ | — | ✓ |

**What it changes:** the database gains `notification` (inbox), `push_token` per device and per-user channel preferences. The worker sends through pg-boss jobs, so a failed send retries. Account emails come from BetterAuth through the same email adapter.

---

## 2026-11-22 · N10 (part 6) — AI providers

**Status:** Decided (owner): option **A** — on the device where possible, the user's own key for the LLM. Needed from V1 (Phase 7a, 7d); the MVP has no AI.

| Capability | Source | Used for |
|---|---|---|
| **Speech-to-text** | The phone's own speech recognition (on-device); audio never leaves the device | Voice quick add: hold + and speak (F-EXP-02) |
| **OCR** | On-device text recognition (Apple Vision on iOS, Google ML Kit on Android); a browser OCR library on web | Receipt scanning, PDF statement import (F-EXP-02) |
| **LLM** | One provider-agnostic adapter; the **user's own key** (an EU provider such as Mistral, a US provider, or a local model such as Ollama) | Categorizing unknown merchants (F-EXP-01), messy quick-add text, the conversational assistant (F-AI-02) |
| **Anomaly detection** | No AI: statistics and rules | F-AI-04 |

**Rules carried over:** explicit consent before any financial data goes to a model (`aiConsentAt`); the engine computes and the model only explains, through tools that return engine numbers with timestamps; output is informational only (PS Features §7).

**What it changes:** no AI running costs for the public instance. AI features stay switched off until a user adds a key and consents. Keys are stored like other connection keys: encrypted, never returned to the client, removable from Connections.

---

## 2026-11-22 · N10 (part 5) — FX-rate feed

**Status:** **Revised** 2026-11-22 by "N10 revision": production uses the public Frankfurter API; the container is optional for self-hosters. Originally decided: option **A** — Frankfurter as its own container in the Docker Compose stack.

| | |
|---|---|
| **Decision** | A self-hosted Frankfurter container (open source, no API key) supplies daily central-bank reference rates. The public `api.frankfurter.dev` is the fallback. |
| **Coverage** | Frankfurter blends rates from many central banks and official sources (about 220 currencies per its site, checked 2026-11-22), so it covers currencies the ECB's ~30 don't, such as RSD and BAM. |
| **How it runs** | A daily pg-boss job reads the rates after the ECB's ~16:00 CET publication and stores them in `fx_rate` (date, base, quote, rate, source). Weekends and holidays reuse the last rate, with its date shown. Crypto-to-fiat rates come from Kraken. |
| **Honest data** | Every converted amount shows the rate and its date (TT §16), and each transaction keeps the rate it was converted at (F-ACC-04). These are reference rates, not live quotes, which suits budgeting. |
| **Not chosen** | The ECB file alone (too few currencies); paid FX APIs (intraday rates aren't needed). |

**What it changes:** the Compose stack gains a `frankfurter` service; self-hosters get it automatically.

---

## 2026-11-22 · N10 (part 4) — Market data

**Status:** Decided (owner): option **B** — bring your own key for stocks and ETFs, open exchange APIs for crypto.

| Asset | Source | Licence position |
|---|---|---|
| **Crypto** | Kraken public REST API (no key), with CoinGecko's keyless or Demo API as fallback | Kraken's market-data endpoints are public; CoinGecko requires attribution where its data is shown. Read Kraken's terms on display before launch. |
| **Stocks, ETFs, funds** | The **user's own API key** (EODHD, Twelve Data or similar), added in Settings › Connections. The server fetches prices only for that user's holdings. | Each user's own personal-use licence, so the public instance shows no licensed data to anyone else and needs no display licence. |
| **No key** | Manual prices, entered by the user | Shown with the date entered, like any stale price (SD §8.2). |

**Why:** no stock-price API is genuinely open — exchanges license their data and free tiers are personal use only (Twelve Data's free and Grow plans forbid display to third parties; EODHD's plans are marked personal use; Yahoo/yfinance is unofficial and personal use only). Display licences for a public app start around $499/month (Twelve Data Venture), which a donation-funded project can't carry yet.

**What it changes**

- **Price adapter interface** in the server, with one adapter per provider (Kraken, CoinGecko, EODHD, Twelve Data, manual). Adding a provider is one file.
- **User-key prices are not shared.** Prices fetched with a user's key are stored for that user only. Crypto prices from public APIs are shared across users.
- **Keys are secrets.** Stored encrypted, never sent back to the client, removable from Connections (F-ACC-03).
- **Instrument search** (ISIN, ticker) uses the user's provider when a key exists, otherwise a manually entered instrument.
- **Later:** if donations cover a display licence, the public instance switches to a licensed provider (option A) by configuration; nothing else changes.

---

## 2026-11-22 · D9 — Styling approach in the app

**Status:** Decided (owner): option **A** — **Uniwind** (Tailwind CSS v4 classes for React Native).

| | |
|---|---|
| **Decision** | Components are styled with Tailwind v4 classes through Uniwind, on iOS, Android and web. |
| **Tokens** | `tokens.css` (CSS variables, light and dark) becomes the Tailwind v4 theme, so classes read by role: `bg-surface`, `text-muted`, `status-warning`. `tools/build_tokens.py` keeps writing it, so the contrast checks still run before any value changes. |
| **Breakpoints** | Compact, Medium, Expanded and Wide (SD §6.2) become Tailwind breakpoints. |
| **Shared components** | The privacy mask, tabular figures and status colours live inside a few shared components (`Amount`, `StatusPill`, `Delta`), not in each screen. |
| **Not chosen** | Unistyles 3 (typed style objects), NativeWind (v5 still in preview), plain StyleSheet. |
| **To check in Phase 1** | That Uniwind's free version covers what we need (it has a paid Pro tier), and that it works with the Expo SDK version BetterAuth's guide pins. |

**What it changes:** D9 and the styling part of N10 close. SD §14.2 ("theme through a context") changes to Tailwind classes over CSS variables; `theme.ts` stays for the few places that need raw values, such as chart colours.

---

## 2026-11-22 · N10 (part 3) — How the web target is built

**Status:** Decided (owner): option **A** — Expo for web, from the same codebase.

| | |
|---|---|
| **Decision** | Expo Router builds the same screens for iOS, Android and web; React Native Web renders them as HTML. The web build is static files, served by Caddy on the VPS. |
| **Escape hatch** | A `.web.tsx` file can replace one component on web only, for a screen that clearly needs a desktop version (e.g. the budget table). Used sparingly. |
| **Not chosen** | A separate Next.js or Vite web client: every screen built twice, and the web app would drift from mobile. |
| **What it changes** | Q7's open build question closes. Every library added (charts, local store, icons) must support web. Desktop features — hover, keyboard shortcuts, command menu, three-pane layout — are built in the shared code at the Expanded breakpoint (SD §6.2). The landing page stays a separate small site. |
| **To check in Phase 1** | The offline local store works on web as well as on iOS and Android. |

---

## 2026-11-22 · N10 (part 2) — Hosting

**Status:** **Superseded** by "N10 revision — Managed hosting". The original entry (Hetzner VPS with Coolify, DS224+ staging) is in `context/decisions-archive.md`.

---

## 2026-11-22 · N10 (part 1) — Backend stack

**Status:** Decided (owner). The rest of N10 was decided in parts 2–7 above; N10 is closed.

| Layer | Choice |
|---|---|
| **Language** | TypeScript end to end: app, web and server |
| **API framework** | Hono |
| **ORM and database** | Prisma with PostgreSQL |
| **Authentication** | BetterAuth, as decided in the feature spec (two-factor, passkey and multi-session plugins) |
| **Background jobs** | ~~pg-boss, on the same PostgreSQL~~ **Revised** ("N10 revision"): Cloudflare Cron Triggers + Queues in production, pg-boss for local dev and self-hosters, behind one job interface |
| **Validation and shared types** | Zod schemas in the shared domain package |

**Considered and not chosen:** Django with FastAPI. A Python server would have meant replacing BetterAuth with django-allauth and keeping money logic in two languages.

**Why**

- **One shared domain package.** Money and decimal maths, the budget engine, the rule evaluator and the quick-add parser run the same way on the phone, the web and the server, so the app can work offline and stay correct (PS Tech Stack).
- **Performance comes from the architecture, not the language.** The work is I/O-bound and small per user. Speed comes from a local-first client, stored derived values that update incrementally, and database indexes. A CPU-heavy feature such as the Monte Carlo simulator (Later) can get its own worker if it ever needs one.
- **Fits the owner's existing stack** (TypeScript, Prisma, PostgreSQL), and lets contributors work on app and server alike.

**To check in Phase 1**

- Prisma supports UUIDv7 ids and `Decimal(38,18)` for quantities and prices (PS Tech Stack compatibility table).
- BetterAuth's Prisma adapter can rename its `account` table to `sign_in_method` (N1).
- Hono runs BetterAuth's handler; the Expo client uses `@better-auth/expo`.

---

## 2026-11-22 · N3 — Goals and sinking funds

**Status:** Decided (owner): option **A** — a goal is a budget category with a target.

| | |
|---|---|
| **Decision** | Savings goals and sinking funds (F-BUD-03) are categories with target fields: type, amount, date or cadence, refill vs set-aside, snooze (PS Data, Category). No separate goal table. |
| **How it works** | Money set aside for the goal is assigned to its category, so the category's Available is the amount saved. Progress = Available ÷ target. The monthly contribution comes from the target date. Safe-to-Spend subtracts contributions due; an underfunded goal shows the yellow state. |
| **Product link** *(proposed)* | An optional `productId` on the target says where the money is kept, e.g. "Holiday fund is kept in ZABA Savings". Shown on the goal for reference; it doesn't change the maths. |
| **Scope** | Goals belong to one account's budget (Q1f). Long-term investment goals such as FIRE are separate (F-NW-03, Later). |

**What it changes:** N3 closes, and with N1 and N2, the data-model structure for the database spec is settled. The project spec's Category model already has the target fields; the product link is the one addition.

---

## 2026-11-22 · N2 — One transaction table or two

**Status:** Decided (owner): option **A** — two tables.

| Table | Holds | Rule | Derived from it |
|---|---|---|---|
| `transaction` | Everyday spending and income on cash, card, savings and loan products | Editable: recategorize, split, approve, fix | Balances, budget activity |
| `ledger_txn` | Investment activity on brokerage, fund and crypto products: buy, sell, dividend, interest, fee, tax, split, deposit, withdrawal | Append-only; a mistake is fixed with a correction row (`correctsTxnId`) | Positions, lots and cost basis, TWR / MWR |

**What it changes**

- **Product type decides the table.** Investment products (brokerage, fund, crypto) write to `ledger_txn`; all other products write to `transaction`.
- **Transfers between the two are a linked pair.** Money from a bank product to a brokerage product is an outflow in `transaction` and a `DEPOSIT` in `ledger_txn`, linked by id; withdrawals the other way round. In the budget the outflow needs a category, since it leaves the budget (PS Features §2).
- **One combined read view.** Search, the activity feed and net worth read both tables through a database view; nothing writes through it.
- **Matches the existing model.** The project spec already models it this way (PS Data); N2 confirms it.

---

## 2026-11-22 · N1 — Names

**Status:** Decided (owner): option **B** — one login can hold several accounts.

| Name | Means | In code |
|---|---|---|
| **User** | A login: one BetterAuth user. Personal and work are separate users, joined read-only (Q1a). | `user` |
| **Account** | Personal, or Business with a legal form (Q1, Q1e). A user can hold several, e.g. a work login with a d.o.o. and an obrt. Each has its own budget (Q1f). | `account` |
| **Wallet** | A group inside an account: one institution or a user-made group (Q1d). | `wallet` |
| **Product** | One item inside a wallet. The display label is renamable (Q1b). | `product` |
| **Sign-in method** | Password, Google, passkey. | BetterAuth's `account` table, renamed to `sign_in_method` |

**What it changes**

- **"Profile" leaves the interface.** The switcher lists logins; inside a login the user picks an account. Specs and UI round 1 that say "profile" (scope switch, profile badge, F-SEC-08) read as "login" for linked data and "account" for Personal / Business.
- **BetterAuth table rename.** Its `account` table becomes `sign_in_method`, so `account` is free for Personal and Business. To confirm in the Phase 1 auth setup that BetterAuth's config supports it.
- **Ownership.** Every money record belongs to one account, and every account to one user. The linked-profile read check stays on the user level.

---

## 2026-11-22 · Q5 — Bank aggregator

**Status:** Decided (owner): **Salt Edge**. Coverage and pricing still to confirm in the Phase 0 prototype.

| | |
|---|---|
| **Decision** | Salt Edge is the one aggregator for the MVP (F-ACC-02). |
| **License** *(found, 2026-11-22)* | Salt Edge's Partners API is for companies without their own PSD2 AISP licence ([docs](https://docs.saltedge.com/partners)). For accounts held in the EU, the service runs under a licensed Gateway Partner's AISP licence, with Salt Edge as technical provider ([terms](https://www.saltedge.com/pages/fino_ais_terms)). This answers Q5's "under whose license": Pluthos Core would not need its own licence. |
| **Croatian banks** | Open-banking trackers list aggregator coverage for Zagrebačka banka, PBZ, Raiffeisen, Addiko and others, but don't confirm which of them Salt Edge connects. **To verify** in Salt Edge's own provider list. |
| **Cost** | No public price found; a free sandbox, production by agreement. **To confirm** with Salt Edge. Feeds N6. |
| **Self-hosting** | Each deployment needs its own Salt Edge client account and keys, kept out of the public repository (PS Tech Stack). |

**What it changes:** Q5 closes. Phase 5 builds one Salt Edge adapter behind the aggregator interface. The Phase 0 prototype becomes "connect one Zagrebačka banka account through the Salt Edge sandbox, then production". The I5 fallback (file import only) stays in case the cost doesn't work.

---

## 2026-11-22 · Q3 — Default budgeting method

**Status:** Decided (owner): **zero-based**.

| | |
|---|---|
| **Decision** | New users start on zero-based budgeting: every unit of currency gets a job, and Ready to Assign shows the money without one (PS Features §4). |
| **What it changes** | Phase 3 builds the zero-based engine (`Available = CarryIn + Assigned + Activity`, Ready to Assign, money moves, the cash invariant). Envelope limits and 50/30/20 stay in V1 (Phase 7b). UI round 1 already shows zero-based. With Q1f, Ready to Assign is per account. |
| **Still open** | Whether methods can be mixed (part of the original Q3). Not needed until V1. |

---

## 2026-11-22 · Q1a–Q1f — Follow-ups to the wallet decision

**Status:** Q1a–Q1f **Decided** (owner).

| # | Decision | What it means |
|---|---|---|
| **Q1a** | **Keep it as the specs have it.** | Personal and work stay separate BetterAuth users joined read-only (F-SEC-07, F-SEC-08). |
| **Q1b** | **The entities inside a wallet are called "product".** The user can rename the term. | "Product" is the default label in the UI and the name in code and data. A per-user setting changes only the display label, never the data model. |
| **Q1c** | **Currency is inherited and can be overridden at each level.** | A global currency is the default. Each wallet has a currency setting that defaults to the global one and can be changed for that wallet. Each product inherits its wallet's currency and can be set to another. Totals show in the base currency (F-ACC-04). |
| **Q1d** | **Wallets can be user-made groups.** | A wallet has a name and an optional institution. It can be one bank (Zagrebačka banka) or any group the user makes (Cash, Crypto, Car). Bank sync fills a wallet that has an institution. |
| **Q1e** | **The business legal form is a label only, for now.** | Stored as a type code on the Business account; no tax or reporting behaviour in the MVP. Rules per form come with Q6. |
| **Q1f** | **One budget per account.** | Personal and each Business account budget separately, with a combined view across accounts. The budget engine scopes to an account (F-BUD-01, Q3). |

**Resulting data model** *(proposed, for the database spec)*:

```
User
└── Account          kind (personal | business), legalForm?, baseCurrency, budget
    └── Wallet       name, institution?, currency? (null = inherit global)
        └── Product  type, name, currency? (null = inherit wallet), balance or terms
```

**Settings** *(proposed)*: Profile › Global currency · Wallet › Currency · Product › Currency · Profile › "What to call products".

---

## 2026-11-22 · Q1 — What a wallet is

**Status:** Decided (owner). Follow-ups Q1a–Q1f: see the entry above.

### The decision

The money structure has three levels:

| Level | What it is | Examples |
|---|---|---|
| **Account** | A collection for one area of finances. Either **Personal** or **Business**; a Business account has a legal-form type. | Personal · Business (d.o.o.) · Business (obrt) |
| **Wallet** | A group space inside an account, holding several entities of the same category — typically everything from one institution. | Zagrebačka banka |
| **Entities in a wallet** | The individual products inside that group. | Debit card · credit card · car insurance |

In the owner's words: a wallet is "like a group of cards from the same bank"; the account is the collection, such as a Personal account for personal finances and a Business account with its own type.

### Business account types (Croatia)

The legal forms the owner listed as Business account types:

| Group | Type | Croatian name |
|---|---|---|
| **Companies** | Limited liability company | Društvo s ograničenom odgovornošću — d.o.o. |
| | Simple limited liability company | Jednostavno društvo s ograničenom odgovornošću — j.d.o.o. |
| | Joint-stock company | Dioničko društvo — d.d. |
| **Partnerships** | General partnership | Javno trgovačko društvo — j.t.d. |
| | Limited partnership | Komanditno društvo — k.d. |
| | Economic interest grouping | Gospodarsko interesno udruženje — GIU |
| **Sole proprietorships and other forms** | Craft / sole proprietorship (variants: home craft / side job, freelance professions) | Obrt (domaća radinost / sporedno zanimanje; slobodna zanimanja) |
| | Family farm | Obiteljsko poljoprivredno gospodarstvo — OPG |
| | Branch office | Podružnica |
| | Representative office | Predstavništvo |
| | Association | Udruga |

Sources the owner gave: [gov.hr — Starting a business](https://gov.hr/en/starting-a-business/398) · [Expat in Croatia](https://www.expatincroatia.com/types-businesses-croatia/) · [Expanship](https://www.expanship.com/hr/blog/types-of-companies-in-croatia) · [Hawksford](https://www.hawksford.com/global-business-set-up/comparison-of-croatia-company-structures) · [Barguss Batistić](https://bargussbatistic.com/types-of-companies-in-croatia).

*(proposed)* Store the type as a code (`DOO`, `JDOO`, `DD`, `JTD`, `KD`, `GIU`, `OBRT`, `OPG`, `PODRUZNICA`, `PREDSTAVNISTVO`, `UDRUGA`) with a country, so other countries' forms can be added later without a schema change.

### What it changes

| Where | Before | Now |
|---|---|---|
| **Wallet** (F-ACC-01, PS Data) | One place that holds money: a bank account, a card, cash, a brokerage. One currency, one balance. | A **group** of entities, usually per institution. The balance and currency move down to the entities inside it. |
| **WalletGroup** (PS Data) | Optional grouping of wallets, e.g. Personal, Business | Replaced by **Account**, which is now a required level with a Personal or Business kind and a legal-form type. |
| **N1 naming** | "Account" meant a login, a place for money, or a sign-in method | **Account** = Personal / Business collection. **Wallet** = institution group. The login stays **User**. The name for the entities inside a wallet is open (Q1b). |
| **Entity types** | Money-holding only: bank account, card, cash, savings, brokerage, crypto, loan, manual asset | Also non-money products such as **insurance**, which carry a premium and a renewal date rather than a balance. |
| **Data model** *(proposed)* | User → WalletGroup → Wallet | User → **Account** (kind, legal form, base currency) → **Wallet** (institution, name) → **entity** (type, currency, balance or terms) |
| **UI** | Sidebar listed wallets with balances | Sidebar lists accounts, then wallets with a total, expandable to their entities. The account switch sits where the profile scope switch was. |

### Open follow-ups

Q1a–Q1f were raised here and are all decided in the entry above.
