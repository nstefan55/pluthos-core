# Pluthos Core — Implementation Plan Spec

The order in which Pluthos Core gets built: nine phases, from the open decisions to the public open-source launch on iOS, Android and web, and on to the V1 and Later features.

| | |
|---|---|
| **Status** | Draft v0.6 — to be refined |
| **Owner** | Nikola Štefančić |
| **Date** | 2026-11-21 |
| **Built from** | `context/project-overview.md` (**PO**) · `context/project-spec.md` (**PS**) · `context/feature-spec.md` v0.3 (**FS**) · `context/design-system-spec.md` v0.1 (**SD**) · `claude/pluthos-core-brand-brief.md` (**BB**) |
| **Role** | Turns the feature list and the open points into an ordered build plan. It says what each phase delivers and when a phase counts as done. It does not replace the MVP spec, which still has to fix the exact scope. |
| **Feeds** | MVP spec · System Architecture · DevOps · the TickTick list **🚀PLUTHOS CORE** (one section per phase) |

**How to read this document**

- Four status words, as in the other specs:
  - **Decided** — stated by the owner, the project description or the feature spec.
  - **Research** — a pattern from the YNAB, TickTick or BudgetBakers research.
  - ***(proposed)*** — added by this document to fill a gap.
  - **Open** — no choice made yet.
- Feature IDs (`F-<AREA>-<NN>`) are the ones in the feature spec. `Q`, `N` and `D` numbers are the open points in the project spec and the system design spec. `I1`–`I7` are new points raised here (§12).
- **Phases are ordered, not dated.** No source says how many hours a week go into the project, so this plan gives no calendar. A phase ends when its exit criteria are met.

## 1. At a glance

| | | Status |
|---|---|---|
| **Model** | Open source first. Free, no paywall, optional donations to the developer. | **Decided** (owner, 2026-11-15 and 2026-11-21) |
| **Donations** | Inside the mobile app (store tip jar) and on the landing page and web app (GitHub Sponsors, Ko-fi) | **Decided** (2026-11-21; provider N7, I4 on 2026-11-22) |
| **Platforms** | iOS, Android and web | **Decided** (owner, 2026-11-21) |
| **Phases** | 0 Decide and prepare · 1 Core platform · 2 Track · 3 Plan · 4 Grow and see · 5 Connect · 6 Open-source launch · 7 V1 · 8 Later | *(proposed)* |
| **MVP** | Phases 1–6 carry all 27 MVP-phase features, plus the landing page and donations | *(proposed)* |
| **Codebase** | One React Native (Expo) codebase for iOS, Android and web; the landing page is a small static site in the same monorepo (`apps/landing`) | **Decided** (N10 part 3; I6, 2026-11-22) |
| **Repository** | Public from Phase 1 | **Decided** (I2, 2026-11-22) |

## 2. What the owner's decisions on 2026-11-21 change

| Point | Before | Now |
|---|---|---|
| **Q7** — launch platforms | Open: web and mobile together, or mobile first | iOS, Android and web are all planned. This plan builds all three from Phase 1. **Release order decided (I1):** the web app opens first as a public beta in Phase 6; the iOS and Android apps follow as their reviews pass; the launch is announced once all three are live. The web target is Expo for web (N10 part 3). |
| **N7** — donation channel | Open | Donations sit in the mobile app and on the landing page. The provider and the license are still open. |
| **Landing page** | Not in any spec; the public repository was the landing page | An official landing page for the web is now part of the launch. Proposed ID: `F-WEB-01` *(I7)*. |
| **Donations as a feature** | A business rule only | An in-app "Support Pluthos" screen and a donate path on the landing page. Proposed ID: `F-DON-01` *(I7)*. |

## 3. Build principles *(proposed)*

1. **Every phase runs on all three platforms.** A phase isn't done until its work opens on iOS, Android and web. Platform parity is a product rule (PS UI/UX), so it can't be left to the end.
2. **Engine before screens.** Money logic lives in the shared domain package and gets its invariant tests first (PS Tech Stack). Screens are views over it.
3. **Manual before automatic.** Manual entry and CSV import come before bank sync. The product then works without a paid provider, which matters for a free app (N6) and for anyone who self-hosts.
4. **Open from the start.** The repository is public early, with no provider keys in it; each deployment brings its own (PS Tech Stack).
5. **Cost-heavy parts sit behind adapters.** Bank aggregation, market data and AI each get a provider interface, so a provider can be swapped or left out.
6. **Decisions before code.** A phase starts only when the open points that block it are answered (§8).

## 4. Phase overview

| # | Phase | Goal | Features | Done when |
|---|---|---|---|---|
| 0 | **Decide and prepare** | Nothing left to re-decide while coding | — | MVP spec, database spec and stack are settled; auth prototypes answered |
| 1 | **Core platform** | A signed-in user sees the empty app on all three platforms | F-SEC-01 · F-SEC-02 · F-SEC-03 · F-SEC-07 | Sign-up, sign-in with MFA and the app shell work on iOS, Android and web |
| 2 | **Track** | Spending is captured by hand and by file | F-ACC-01 · F-ACC-04 · F-EXP-01 · F-EXP-02 · F-EXP-03 · F-EXP-04 · F-AI-01 · F-SEC-06 | A month of spending in two currencies can be recorded, searched and masked |
| 3 | **Plan** | "Am I okay this month?" | F-BUD-01 · F-BUD-03 · F-BUD-04 · F-DASH-01 · F-DASH-02 | The dashboard shows Safe-to-Spend and every figure opens its calculation |
| 4 | **Grow and see** | "Am I getting wealthier?" | F-INV-01 · F-INV-04 · F-NW-01 · F-HAB-01 · F-TAX-03 | Net worth and portfolio value show on the dashboard with price times |
| 5 | **Connect** | Automation and the personal / work split | F-ACC-02 · F-ACC-03 · F-SEC-05 · F-SEC-08 · F-SEC-04 | One bank syncs read-only; two accounts join and unjoin |
| 6 | **Open-source launch** | The MVP is public | `F-WEB-01` · `F-DON-01` | Repo, web app, both store listings and the landing page with donations are live |
| 7 | **V1** | Depth and automation | 8 new features plus the V1 slices of 8 MVP features | Per feature |
| 8 | **Later** | Power features and extensibility | 11 features | Per feature |

The 27 MVP-phase features (26, plus F-SEC-03 Encryption moved in by Q4) split 4 · 8 · 5 · 5 · 5 across Phases 1–5. The MVP spec is still expected to cut the list (PO §6); anything it cuts moves to Phase 7.

## 5. The phases in detail

### Phase 0 — Decide and prepare

**Goal:** everything needed to write code without stopping to decide.

| Work | Detail |
|---|---|
| **Decisions** | Q1 wallet meaning · Q3 default budgeting method · Q5 bank aggregator · Q8 habit scope · Q9 crypto model · Q10 and Q11 linked-profile rules · N1–N3 data-model structure · N4 and N5 phasing and research proposals · N6 running costs · N7 license and donation provider · D1–D4, D6 and D9 design-system points · the quick-add button position from UI round 1 |
| **Documents** | MVP spec · database spec with the full schema · System Architecture · PRD · Scope and Goals · feature spec v0.4 with the accepted proposals and the two new IDs |
| **Stack (N10)** | Backend framework · ORM · hosting · market-data, FX and AI providers · how the web target is built · styling approach (D9) |
| **Prototypes** | BetterAuth multi-session on Expo (Q12) · passkeys on native mobile (N8) · one Croatian bank through the candidate aggregator (Q5) · the donation flow against the store rules (§7) |
| **Design** | Remaining phone screens (More, transaction detail, "how is this calculated", review queue, onboarding, settings, linked profiles) · tablet and web layouts for Expenses, Budget and Investments · the Support screen · the landing page |
| **Repository** | Set up `pluthos-app`: move the specs and the design system in, fill the template placeholders, rewrite the coding standards for React Native and Expo |

**Done when:** the MVP spec is approved · the schema is at v1 · the stack is chosen · Q12 and N8 each have a yes or no from a prototype · a license is picked.

### Phase 1 — Core platform

**Goal:** a new user can sign up and land in an empty but real app on iOS, Android and web.

**Features:** F-SEC-01 Profile · F-SEC-02 Sign-in with MFA · F-SEC-03 Encryption (Q4) · F-SEC-07 Multi-user accounts and the account switcher.

- **Monorepo:** the Expo app, the server, the shared domain package and the landing page.
- **Design system in code:** `theme.ts` wired through a theme context, the three typefaces, light and dark, and the base components — button, input, card, list row, status pill, banner, bottom sheet and inspector (SD §8).
- **App shell:** top search bar, five tabs, quick-add button; side rail on Medium and sidebar on Expanded (SD §6.2).
- **Server:** PostgreSQL, BetterAuth with TOTP and backup codes; passkeys only if N8 passed; the account switcher only if Q12 passed.
- **Encryption** *(decided — Q4; F-SEC-03 moves into the MVP)*: TLS everywhere, encryption at rest, and one envelope-encryption helper (Workers Web Crypto) for field-level encryption of secrets and free-text notes. Later phases use the same helper as their tables are built. No end-to-end encryption.
- **Sync skeleton:** local store, checkpoint read, batch write, `etag` per row (PS Tech Stack).
- **CI:** lint, type check, tests, secret scan, and a build for each platform. The repository goes public with its license and README.

**Done when:** sign-up, sign-in with MFA, profile edit and sign-out work on all three platforms, and CI is green on a public repo.

### Phase 2 — Track

**Goal:** cash flow gets in, by hand and by file.

**Features:** F-ACC-01 Wallets · F-ACC-04 Multi-currency engine · F-EXP-01 Rules and merchant cleaning · F-EXP-02 Manual, natural-language and CSV entry · F-EXP-03 Splits and tags · F-EXP-04 Subscriptions list · F-AI-01 Global search · F-SEC-06 Privacy Mode.

- **Money type first:** integer minor units plus currency; an FX-rate feed; every transaction keeps its native amount, rate and base amount.
- **Wallets:** types, groups, currency per wallet, balances derived from transactions.
- **Transactions:** create, edit, split, tag; transfers between wallets.
- **Quick add:** the parser with reversible chips and locale-aware numbers (SD §8.1).
- **CSV import:** de-duplication by import ID, then the **review queue** (approve / match; N5).
- **Scheduled transactions** *(N5)*: future and repeating entries that post on their due date; they feed Safe-to-Spend in Phase 3.
- **Rules:** `IS` and `CONTAINS` rename rules; merchant cleaning; default category per merchant.
- **Search and privacy:** the global search bar; the mask built into the one shared amount component, so it covers every screen from here on.
- **Screens:** Expenses tab, wallet list, quick-add sheet, subscriptions list.

**Done when:** a user can record a month of spending across two currencies by hand and by CSV, find any transaction through search, and hide every amount with one tap.

### Phase 3 — Plan

**Goal:** the dashboard answers "Am I okay this month?"

**Features:** F-BUD-01 Default budgeting method · F-BUD-03 Sinking funds and savings goals · F-BUD-04 Safe-to-Spend · F-DASH-01 Dashboard · F-DASH-02 Charts (line, bar, donut, progress).

- **Budget engine** for the method chosen in Q3 (zero-based), with the money-moves ledger, the **credit-card payment category** (N5) and the engine invariants as automated tests (PS Features §4).
- **Targets:** target amount and date give the monthly contribution; category templates for a fast start.
- **Safe-to-Spend:** the formula from the feature spec, and the "how is this calculated" sheet listing each subtracted line.
- **Chart set:** the four MVP chart types with timeframes, scrubbing and a table view (SD §9).
- **Dashboard, first half:** Safe to Spend, budget health, cash flow, bills due, goals; reorder and hide.
- **Screens:** Budget tab, category detail, cover-overspending flow.

**Done when:** a funded budget produces a Safe-to-Spend figure that matches a hand calculation, and tapping any dashboard figure shows the numbers behind it.

### Phase 4 — Grow and see

**Goal:** the dashboard answers "Am I getting wealthier?"

**Features:** F-INV-01 Manual holdings with live prices · F-INV-04 Asset allocation · F-NW-01 Net worth · F-HAB-01 Habit tracker · F-TAX-03 CSV export.

- **Investment ledger:** append-only transactions; lots and positions derived on the server, FIFO by default.
- **Investment wallets and broker sync** *(decided — decisions log, "Investments tab")*: each broker or exchange is a wallet. Trading 212 and Kraken sync through read-only API keys (IP lock only for self-hosters — S2 revised, decisions log "N10 revision"); Revolut imports from its CSV statement. One adapter per broker. A minimal Connections screen adds and removes broker keys under safety rules S1–S6 (Kraken keys with trade or withdraw permission are refused).
- **Manual portfolios** *(decided — Q9)*: any investment wallet can be created and kept by hand, with no connection. Holdings go in as a position (quantity, average cost, date → one opening BUY) or as individual buys, sells, dividends and fees, all in the ledger with `source = manual`. Crypto in the user's own wallet is entered this way. The wallet shows a Manual badge and last-edit date instead of a sync time.
- **Prices:** a provider adapter; every price carries its time; stale prices are marked, never hidden (SD §8.2).
- **Allocation:** by asset class, region, sector and currency.
- **Net worth:** assets minus liabilities, with history from month-end balance snapshots.
- **Dashboard, second half:** net worth, portfolio, habits.
- **Habits** *(decided — Q8)*: one widget and one screen. Built-in money habits complete themselves from in-app actions; users can add their own habits, checked in by hand. Quiet streaks that skipped days don't break; no points, badges or scores. One habit engine, reused later by investing routines.
- **Export:** CSV for transactions and holdings.

**Done when:** a manual wallet's holdings show a value with a price time, Trading 212 and Kraken wallets sync with a visible last-sync time, a Revolut CSV imports cleanly, net worth plots over time, and both appear on the dashboard.

### Phase 5 — Connect

**Goal:** automation, and personal and work finances side by side.

**Features:** F-ACC-02 Bank sync through one aggregator · F-ACC-03 Connections manager · F-SEC-05 Read-only bank tokens · F-SEC-08 Linked profiles (join, unjoin, combined dashboard and net worth) · F-SEC-04 Biometric lock.

- **Aggregator adapter:** read-only access, consent expiry and re-authentication, last-sync status.
- **Import pipeline:** import IDs, matching to manual entries, auto-categorizing, then the review queue (PS Features §2).
- **Connections manager:** add, refresh, revoke; what each connection can read.
- **Linked logins** *(decided — Q10, Q11)*: exactly two logins, both ways, no chaining. The join is confirmed by signing in as the other login. The combined view shows **totals only** (split by login, category and wallet); the server returns only aggregates for linked data, never its transactions or holdings. The security log; the scope switch and login badges in the UI.
- **Biometric lock** on iOS and Android.

**Done when:** one supported bank syncs end to end; two logins can be joined and unjoined; a write to linked data is refused by the server, and a request for a linked login's transactions returns nothing but totals.

**Fallback *(proposed — I5)*:** bank sync depends on Q5 and N6. If no aggregator covers Croatian banks at a cost the project can carry, the MVP launches with file import only and bank sync moves to Phase 7.

### Phase 6 — Open-source launch

**Goal:** the MVP is public: repository, web app, both stores, landing page, donations.

**Features:** `F-WEB-01` Landing page · `F-DON-01` Support the developer *(both accepted — I7)*.

| Work | Detail |
|---|---|
| **Landing page** | In the monorepo as `apps/landing` on Cloudflare Pages (I6). What Pluthos Core is, screenshots, links to the App Store, Google Play and the web app, the GitHub link and the donate button. Built on `tokens.css`. |
| **Donations** | The provider chosen under N7. A donate path on the landing page, and a "Support Pluthos" screen in the mobile apps that follows each store's rules (§7). Nothing is unlocked by donating. |
| **Repository** | License, README with the header logo, contribution guide, code of conduct, issue templates, roadmap, a self-hosting guide, and the brand-use note for the name and logo (D7). |
| **Quality** | Accessibility pass against WCAG 2.2 AA · security review · privacy policy, data export and account deletion · the public wording checked for financial-promotion rules (BB §5). |
| **Release** | Test builds to a small group first; store listings, icons and splash from the asset pack (D5). **Web first (I1):** the web app goes live on its production address as a public beta, store review runs for iOS and Android in parallel, and the launch is announced when both stores have approved. |

**Done when:** the repository is public and documented, the web app is live, both store listings are approved, and the landing page is live with a working donate path on the web and in both mobile apps.

### Phase 7 — V1

Everything the feature spec slots for V1, in five blocks *(order proposed)*:

| Block | Features |
|---|---|
| **7a Automation** | F-EXP-01 AI categorization · F-EXP-02 Receipt OCR and PDF import · F-AI-04 Anomaly detection · reconciliation (F-ACC-02, N5) |
| **7b Budget depth** | F-BUD-01 Other budgeting methods, auto-assign and focused views (N5) · F-BUD-02 Subscription and bill radar · F-DASH-02 Calendar chart with bills and dividend dates (N4) |
| **7c Investment depth** | F-ACC-02 Broker sync for brokers beyond Trading 212 and Kraken (those two are in Phase 4) · F-INV-02 TWR and MWR · F-INV-03 Dividend tracker · F-INV-04 target weights with drift bands (N4) · `F-INV-06` Price and drift alerts (N5) · investment quick-add grammar (N5) · routines on the habit engine (N4) |
| **7d Insight** | F-NW-02 Cash-flow Sankey · F-DASH-02 Sankey chart · F-NW-04 Debt payoff planner · F-AI-02 Conversational assistant |
| **7e Sharing** | F-COL-01 Household spaces · F-SEC-08 Linked profiles in all analytics and the assistant · F-TAX-03 Excel and PDF export |

The AI features need the consent step first: nothing goes to a model before the user opts in (PS Features §7).

### Phase 8 — Later

F-INV-04 ETF X-Ray · F-INV-05 Rebalancing calculator and generator · `F-INV-07` Actions (N5) · saved views (F-AI-01) · portfolio reports (F-TAX-03) · F-NW-03 FIRE and retirement simulator · F-AI-03 AI research — own finances plus the instruments held or watched, from the user's market-data key and public fund documents (Q2) · F-COL-02 Expense splitting · F-COL-03 Advisor access · F-TAX-01 Tax-free-date reminders and loss-offset hints and F-TAX-02 Tax lots, through a **Croatian tax module** (12%, two-year exemption per lot, FIFO; rates in config) with other countries as plug-ins (Q6) · F-DEV-01–04 Webhooks, REST API, MCP and Sheets / Notion sync.

F-SEC-03 is no longer here: it became "Encryption" and moved to Phase 1 (Q4).

## 6. Platform plan

| Surface | Built from | First runs | Ships |
|---|---|---|---|
| **iOS app** | The Expo codebase | Phase 1, as a development build | Test builds through Phases 2–5; App Store in Phase 6 |
| **Android app** | The Expo codebase | Phase 1, as a development build | Internal testing through Phases 2–5; Google Play in Phase 6 |
| **Web app** | The same codebase, web target | Phase 1, on a preview address | Deployed on every merge; production address in Phase 6 |
| **Landing page** | `apps/landing` in the monorepo, on `tokens.css`, deployed to Cloudflare Pages (I6) | Designed in Phase 0; `*.pages.dev` preview | Phase 6, on its own domain |

- **One layout system.** Compact, Medium, Expanded and Wide arrange the same components (SD §6.2). Phone designs cover iOS and Android; only system insets differ.
- **Parity.** The same features on every platform. Two stated exceptions: the biometric lock is mobile only, and keyboard shortcuts with the command menu are web only.
- **Store accounts.** Publishing needs a developer account with Apple and with Google. Both cost money, so they belong to the running-costs answer (N6).
- **Web target.** Expo for web from the same codebase, served as static files from Cloudflare Pages (N10 part 3 and N10 revision).

## 7. Open source and donations

**Rules** (PS Monetization): no feature is gated behind payment · donations never change what a user can do · no ads · no selling of user data.

**Where donations appear** (Decided, 2026-11-21): on the official landing page, and inside the mobile apps.

**Store rules for in-app donations** — checked 2026-11-21. These rules change; read the live policies again before submitting.

| Platform | What the rules say | Plan *(proposed)* |
|---|---|---|
| **iOS** | Apple's review guidelines allow tipping the developer through in-app purchase. In a developer-forum case, App Review told a developer to replace an external tip link on an About page with in-app purchase. A separate guideline (3.2.1 vii) permits optional gifts between individuals outside in-app purchase when all of the money reaches the receiver, but the cases found did not treat developer tips that way. | A tip jar built on in-app purchase products. Apple's commission applies to those tips. The landing page keeps the direct donate link. *(I4)* |
| **Android** | Google Play requires its billing system for in-app purchases of digital goods, and by default an app may not send users to another payment method. From 30 June 2026 Google has been rolling out programs, starting with the US, the EEA and the UK, that let developers link users to their own website alongside Play billing. | A Play Billing tip product, or a link to the landing page under Google's program. Decide after reading the program's terms. |
| **Web app and landing page** | No store rules apply. | A direct link or embed from the chosen provider. |

**Still to decide (N7 and I3)**

- **Provider.** Candidates *(not evaluated)*: GitHub Sponsors, Open Collective, Ko-fi, Buy Me a Coffee, Liberapay, a Stripe payment link.
- **One-off, recurring, or both.**
- **Disclosure.** Whether donation totals are shown publicly.
- **Tax.** How donation income is reported in Croatia. Ask an accountant; this document is not tax advice.
- **License.** Needed in Phase 1, when the repository goes public.

**Wording.** The brand voice already has the line: "Everything is free. If Pluthos helps, you can chip in." (BB §3). If self-hosters must bring their own provider keys, say so next to "free" (BB §5).

## 8. What blocks what

```mermaid
flowchart LR
    P0["0 · Decide and prepare"] --> P1["1 · Core platform"]
    P1 --> P2["2 · Track"]
    P2 --> P3["3 · Plan"]
    P2 --> P4["4 · Grow and see"]
    P3 --> P5["5 · Connect"]
    P4 --> P5
    P5 --> P6["6 · Open-source launch"]
    P6 --> P7["7 · V1"]
    P7 --> P8["8 · Later"]
```

Phases 3 and 4 both build on Phase 2 and don't depend on each other, so their order can swap.

| Open point | Blocks | Why |
|---|---|---|
| Q1, N1–N3 | Phase 0 (database spec) | They change the schema |
| N10, D9 | Phase 1 | No stack, no repository |
| Q12, N8 | Phase 1 | They decide whether the account switcher and passkeys are in the MVP |
| N7 (license) | Phase 1 | The repository can't go public without one |
| D1–D4 | Phase 1 | The theme and base components are built from them |
| Q3 | Phase 3 | The budget engine is built for one default method |
| D6 | Phase 3 | Category colors appear in the budget and the charts |
| ~~Q8, Q9~~ | Phase 4 | Decided 2026-11-22: built-in + user habits (Q8); exchange APIs + manual portfolios (Q9) |
| Q5, N6 | Phase 5 | Which aggregator, and who pays for it |
| ~~Q10, Q11~~ | Phase 5 | Decided 2026-11-22: totals only; two logins, both ways |
| ~~N7 (provider), I3, I4~~ | Phase 6 | Decided 2026-11-22 |
| Domain (I6) | Phase 6 | The landing page needs its own address before launch |
| ~~Q2, Q4, Q6~~ | Phases 1 and 8 | Decided 2026-11-22: instruments held or watched (Q2); no end-to-end encryption, field-level encryption (Q4); Croatia first (Q6) |

## 9. Done means *(proposed, for every phase)*

- It runs on iOS, Android and web.
- New engine logic has tests, including the invariants it touches.
- Lint, type check, tests and the secret scan pass in CI.
- New screens meet the accessibility rules in SD §12.
- The codebase map and the dev docs are updated in the same change.
- The phase's section in the TickTick list is empty.

## 10. Risks

| Risk | Where it bites | Answer in this plan |
|---|---|---|
| **MVP size** — 26 features plus the launch work, for one developer | Phases 2–5 | The MVP spec cuts first; cut features move to Phase 7. Each phase ends in something usable, so the launch can be pulled forward. |
| **Bank access** — coverage for Croatian banks is unverified, and aggregation costs money | Phase 5 | Prototype in Phase 0; file import works from Phase 2; the fallback in I5. |
| **Auth on mobile** — multi-session and passkeys are unverified on Expo | Phase 1 | Prototype both in Phase 0; TOTP and backup codes are the baseline. |
| **Store review** — donation rules, a finance app, and investment wording | Phase 6 | Check the donation flow in Phase 0; keep investment copy informational (BB §5). |
| **Running costs without revenue** | Phases 4–6 | Provider adapters, bring-your-own keys for self-hosting, and the N6 decision before Phase 5. |
| **Three platforms at once** | Every phase | One codebase and a build per platform in CI from Phase 1; parity is part of "done". |
| **Demand is unproven** | The whole plan | Talk to target users during Phase 0 and again with test builds from Phase 2. |
| **Regulation** — personalised investment recommendations are regulated in the EU | Phases 4 and 7 | No order execution; alerts and AI stay informational (PO §3). |

## 11. Tracking

The TickTick list **🚀PLUTHOS CORE** mirrors this document: a section for the open questions, then one section per phase, with the tasks taken from §5. When a decision or a phase changes here, change the list too.

## 12. Open points raised by this document

| # | Point | Where |
|---|---|---|
| ~~I1~~ | **Decided:** web first as a public beta, stores as they approve, announce when all three are live. | §2, §6 |
| ~~I2~~ | **Decided:** public from Phase 1. | §1, §5 |
| ~~I3~~ | **Decided** (N7 part 2): GitHub Sponsors + Ko-fi, one-off and monthly. | §7 |
| ~~I4~~ | **Decided:** store in-app-purchase tip jar on iOS and Android. | §7 |
| ~~I5~~ | **Settled by N6:** file import only on the public instance if Salt Edge's price doesn't work. | §5, Phase 5 |
| ~~I6~~ | **Decided:** in the monorepo as `apps/landing`, on Cloudflare Pages; `*.pages.dev` until launch. Domain to pick before Phase 6. | §5, Phase 6 |
| ~~I7~~ | **Decided:** both IDs accepted into feature spec v0.4. | §2 |

## Sources

- **PO** — `context/project-overview.md`, Draft v0.1 (2026-11-15)
- **PS** — `context/project-spec.md`, Draft v0.1 (2026-11-15)
- **FS** — `context/feature-spec.md`, Draft v0.3 (2026-11-15)
- **SD** — `context/design-system-spec.md`, Draft v0.1 (2026-11-20)
- **BB** — `claude/pluthos-core-brand-brief.md`, Draft v0.2 (2026-11-20)
- Owner's decisions, 2026-11-21: open source first with donations in the mobile app and on the landing page; iOS, Android and web
- Store rules, checked 2026-11-21: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (3.1.1, 3.2.1) · [Apple Developer Forums thread 844046](https://developer.apple.com/forums/thread/844046) · [Google Play Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738) · [Understanding Google Play's Payments policy](https://support.google.com/googleplay/android-developer/answer/10281818) · [Android Developers Blog, 24 June 2026](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html)

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.6 | 2026-11-22 | Q2, Q4, Q6: encryption into Phase 1 (F-SEC-03 renamed and moved to the MVP), F-AI-03 scope and the Croatian tax module in Phase 8 |
| v0.5 | 2026-11-22 | I1 web first, I2 public from Phase 1, I6 landing page in the monorepo, I7 IDs accepted; I3–I5 closed |
| v0.4 | 2026-11-22 | N4 and N5 applied: review queue and scheduled transactions (Phase 2), credit-card payment category (Phase 3), V1 and Later additions incl. `F-INV-06` and `F-INV-07` |
| v0.3 | 2026-11-22 | Phase 5: linked logins are totals-only between two logins (Q10, Q11) |
| v0.2 | 2026-11-22 | Phase 4: manual portfolios (Q9), habit scope (Q8); broker-key IP lock removed (S2 revised) |
| v0.1 | 2026-11-21 | First version: nine phases, platform plan for iOS, Android and web, open-source and donation plan, dependency table |
