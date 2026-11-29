# Pluthos Core — Feature Spec

| | |
|---|---|
| **Product** | Pluthos Core — all-in-one personal finance OS: expenses, budgeting, investments, net worth, AI |
| **Platforms** | React Native mobile app + web (per project description) |
| **Document** | Feature spec — the source of truth for *what* the app does |
| **Status** | Draft v0.3 — to be refined |
| **Owner** | Nikola Štefančić |
| **Date** | 2026-11-04 (updated 2026-11-15) |
| **Related** | `context/research/ynab-app-research-spec.md` — competitor research, used as the reference for budgeting-engine logic |

---

## How to read this document

- Every feature has an ID (`F-<AREA>-<NN>`) so the MVP spec, system design, database spec and test plans can reference it.
- **Phase** (§15) is a *suggested* rollout slot — **MVP / V1 / Later** — not a decision. Edit freely.
- Text marked ***(proposed)*** is detail added to flesh out a one-line idea. Everything else comes straight from the stated feature list.
- **Open questions** that block design decisions are collected in §16 and referenced inline as `Q1`, `Q2`, …

---

## 1. Product goal — Simplicity

**Goal: Focus on simplicity.** Pluthos Core covers a lot of ground, so simplicity has to be a design rule, not a hope.

Guiding principles ***(proposed)***:

1. **One glance, one answer.** The dashboard answers "Am I okay this month?" and "Am I getting wealthier?" without a single tap.
2. **Progressive disclosure.** Power features (tax lots, ETF X-Ray, Monte Carlo, API) are opt-in or one level deeper. A new user sees Dashboard, Expenses, Budget and Investments — nothing more.
3. **Automation first, manual second.** Sync and AI do the data entry; manual entry is fast when it's needed.
4. **Every number explains itself.** Tap any figure to see how it's calculated and which transactions feed it.
5. **Sensible defaults.** One default budgeting method, one base currency, pre-built categories — all changeable later in Settings.

---

## 2. Core modules (the short list)

| # | Module | What it is | Section |
|---|---|---|---|
| 1 | **Central Dashboard** | Home screen of key statistics | §3 |
| 2 | **Investments tab** | Portfolio, performance, dividends, allocation | §7 |
| 3 | **Budgeting tab** | Budgets, goals, bills, Safe-to-Spend | §6 |
| 4 | **Expense tracking** | Transactions, categorization, fast entry, import | §5 |
| 5 | **External connections (Settings)** | Link banks, brokers, crypto, apps | §4 |
| 6 | **Profile & secure auth with MFA** | Account, login, security | §13 |
| 7 | **AI research & search bar** | Global search + AI assistant | §9 |
| 8 | **Multiple wallets** | Several money containers per user | §4 |
| 9 | **Charts UI** | Shared visual language for all data | §3 |
| 10 | **Recurring expenses / subscriptions** | Detect and track subscriptions and bills | §5, §6 |
| 11 | **Mini habit tracker** | Small habits that build financial literacy | §10 |
| 12 | **Multi-user & linked profiles** | Separate personal / work accounts (BetterAuth), joinable for read-only combined analytics | §13 |

### Navigation sketch ***(proposed)***

```
┌───────────────────────────────────────────────────┐
│  🔍 Search or ask Pluthos Core…               👤  │  ← global search / AI bar · profile & account switcher
├───────────────────────────────────────────────────┤
│                                                   │
│                (active tab content)               │
│                                                   │
├──────────┬──────────┬─────────┬─────────────┬─────┤
│Dashboard │ Expenses │ Budget  │ Investments │ More│
└──────────┴──────────┴─────────┴─────────────┴─────┘

More → Net Worth & Planning · Habits · Reports · Household · Settings
       (Connections, Security, Profile, Developer)
```

---

## 3. Dashboard & charts

### F-DASH-01 — Central statistics dashboard
Home screen that summarizes the user's whole financial picture.
- Widgets ***(proposed)***: net worth (+ change this month), Safe-to-Spend, cash flow this month (in vs out), budget health (on track / overspent categories), portfolio value and today's change, upcoming bills (next 7–14 days), savings-goal progress, habit streak.
- Customizable: reorder and hide widgets.
- Every widget taps through to its tab.
- Respects Privacy Mode (F-SEC-06).
- When accounts are joined: scope toggle **This profile · Linked profile · All combined** (F-SEC-08).

### F-DASH-02 — Charts UI
One consistent set of chart components used across the app.

| Chart | Used for ***(mapping proposed)*** |
|---|---|
| Line / area | Net worth over time, portfolio value, account balances |
| Bar | Income vs expenses per month, spending trends |
| Donut | Spending by category, asset allocation |
| Sankey | Cash-flow mapping (F-NW-02) |
| Calendar | Bills and future cash-flow impact (F-BUD-02), ex-dividend dates (F-INV-03) |
| Progress bars / rings | Budgets, savings goals, habits |

- Custom timeframes: 1M, 3M, YTD, 1Y, All, custom range.
- Tap / hover for exact values; drill down into the underlying transactions.

---

## 4. Accounts, wallets & connections

The foundation of the app is capturing cash flow accurately with minimal manual friction.

### F-ACC-01 — Multiple wallets
Users keep money in several places; each is a wallet in Pluthos Core. *(Meaning of "wallet" to confirm — Q1.)*
- Wallet types ***(proposed)***: bank account, credit card, cash, savings, brokerage, crypto wallet / exchange, loan / liability, manual asset.
- Each wallet has its own currency, balance and connection status (linked / manual).
- Wallets can be grouped (e.g. Personal, Business).

### F-ACC-02 — Open banking & broker sync
Automated real-time syncing with checking accounts, credit cards, neo-banks and investment brokerages via aggregator APIs (e.g. Plaid, Tink, Salt Edge, GoCardless).
- Read-only access only (F-SEC-05).
- Connection health: last sync time, re-authentication prompt when bank consent expires ***(proposed)***.
- Fallback for unsupported institutions: file import (F-EXP-02).
- Bank coverage for the target market to verify — Q5.
- Reference: YNAB import pipeline, `import_id` format and dedup rules — research spec §6.4.

### F-ACC-03 — Connections manager (Settings)
Ability to connect external platforms from Settings.
- One place to add, view, refresh and remove connections: banks, brokers, crypto exchanges / wallets, and app integrations (Google Sheets, Notion — F-DEV-04).
- Shows what each connection can access and lets the user revoke it ***(proposed)***.

### F-ACC-04 — Multi-currency engine
Real-time FX conversion that logs transactions in their native currency while normalizing totals into the user's base currency (e.g. EUR).
- Each transaction stores ***(proposed)***: native amount + currency, FX rate used, base-currency amount.
- Currency per wallet; base currency set in Profile (F-SEC-01).
- Currency impact shown separately in investment returns (F-INV-02).
- Context: one currency per plan is a documented YNAB limitation — research spec §6.6.

---

## 5. Expense tracking

### F-EXP-01 — AI categorization & rule engine
- Automatic merchant name cleaning and logo matching.
- Smart categorization (e.g. a supermarket run → "Groceries").
- User-defined rules (e.g. "Always mark transactions from X as Business"). Rules override AI ***(proposed)***.
- Learns from the user's corrections ***(proposed)***.
- Reference: YNAB rename rules (IS / CONTAINS) and 2-of-last-3 auto-categorization — research spec §6.4.

### F-EXP-02 — Fast manual & OCR entry
- Receipt scanning (OCR).
- Voice / natural-language input: *"15 EUR for coffee and pastry"* → a transaction.
- CSV / PDF bank-statement import for unsupported institutions.
- Duplicate detection across synced, imported and manual entries ***(proposed)***.

### F-EXP-03 — Transaction splitting & tagging
- Split a single receipt across multiple categories (e.g. household vs groceries).
- Custom tags (e.g. `#vacation-2026`, `#tax-deductible`), filterable everywhere.

### F-EXP-04 — Recurring expenses & subscriptions tracking
- List of all subscriptions and recurring bills: amount, cadence, next charge date, wallet ***(fields proposed)***.
- Total monthly / yearly subscription cost ***(proposed)***.
- Detection, reminders and alerts live in F-BUD-02.

---

## 6. Budgeting & cash flow

Moving from passive tracking to active financial control.

### F-BUD-01 — Multi-methodology budgeting

| Method | Behavior |
|---|---|
| **Zero-based** | Assign every unit of currency a specific job |
| **Category / envelope limits** | Hard monthly caps per spending category, with rollover option for unspent funds |
| **Percentage rules** | Automated 50/30/20 split — Needs / Wants / Savings & Investing |

- One method is the default for new users; switchable in Settings — Q3.
- Reference: zero-based engine, month rollover and overspending logic — research spec §5.

### F-BUD-02 — Subscription & bill radar
- Automatic detection of recurring charges.
- Upcoming bill reminders.
- Price-hike alerts.
- Calendar view of future cash-flow impact.

### F-BUD-03 — Sinking funds & savings goals
- Dedicated virtual buckets for irregular expenses (car maintenance, annual software renewals, holidays).
- Target amount + target date → automated monthly contribution calculation.
- Reference: YNAB targets model (cadence, due date, set-aside vs refill) — research spec §5.7.

### F-BUD-04 — "Safe-to-Spend" indicator
Real-time calculation of discretionary income remaining after fixed bills, upcoming subscriptions and investment targets.

```
Safe-to-Spend = available cash
              − fixed bills due before next income
              − subscriptions due before next income
              − planned savings & investment contributions
              − sinking-fund contributions due
```
*(formula proposed)* — optionally shown per day: "€X/day until payday" ***(proposed)***.

---

## 7. Investments & portfolio

Bridging the gap between daily cash flow and long-term wealth building.

### F-INV-01 — Multi-asset aggregation
Live tracking for individual stocks, ETFs, mutual funds, bonds, crypto wallets / exchanges, commodities, and manual assets (real estate, vehicles, private equity, cash reserves).
- Per holding ***(proposed)***: quantity, cost basis, current price, market value, currency.
- Manual assets are revalued by the user.
- Crypto connection model to decide — Q9.

### F-INV-02 — True performance metrics
- Time-Weighted Return (TWR).
- Money-Weighted Return (MWR / XIRR).
- Realized vs unrealized capital gains.
- Currency impact on returns.

### F-INV-03 — Dividend & passive income tracker
- Historical dividend log.
- Yield-on-cost.
- Ex-dividend date calendar.
- Projected annual / monthly passive-income charts.

### F-INV-04 — Asset allocation & ETF X-Ray
- Portfolio weightings by asset class, geographic region, sector and currency.
- **ETF X-Ray**: detect overlapping underlying holdings — e.g. total actual exposure to a single tech stock across three different ETFs.

### F-INV-05 — Rebalancing calculator
- User-defined target allocation.
- Alerts when asset classes drift from target.
- Exact buy / sell amounts needed to restore balance using new monthly savings.

---

## 8. Net worth, forecasting & analytics

Connecting daily saving habits to long-term financial independence.

### F-NW-01 — Dynamic net worth dashboard
Real-time assets minus liabilities (mortgages, student loans, credit-card balances), plotted over custom timeframes.

### F-NW-02 — Cash flow Sankey diagrams
Visual flow mapping income sources into tax, expenses, savings and specific investment buckets.

### F-NW-03 — FIRE & retirement simulator
- Compound-interest projections.
- Monte Carlo simulations.
- Safe withdrawal rate (SWR) calculator.
- Updates automatically from the user's actual trailing 12-month savings rate and current portfolio value.

### F-NW-04 — Debt payoff planner
- Snowball vs Avalanche calculators.
- Interest saved and timeline reduction from extra principal payments.
- Reference: YNAB loan accounts and payoff simulator — research spec §6.5.

---

## 9. AI & search

### F-AI-01 — Global search bar
One search bar at the top of every screen.
- Searches transactions, merchants, categories, tags, wallets, holdings and settings ***(scope proposed)***.
- Filters: amount, date range, category, tag, wallet ***(proposed)***.

### F-AI-02 — Conversational AI assistant
Query personal data in natural language — e.g. *"How much did I spend on dining out in Q3 compared to my ETF contributions?"*
- Answers show the numbers and link to the underlying transactions ***(proposed)***.
- Lives in the same bar as F-AI-01: typing a question switches from *search* to *ask* ***(proposed)***.

### F-AI-03 — AI research
AI-assisted researching. Scope to define — Q2: research on the user's own finances, research on assets and markets (e.g. an ETF's holdings, fees, dividend history), or both.

### F-AI-04 — Anomaly detection
Flags unusual charges — e.g. duplicate charge, unusually large amount, new merchant ***(examples proposed)***.

*Related AI features elsewhere: AI categorization (F-EXP-01), natural-language entry (F-EXP-02).*

---

## 10. Financial-literacy habit tracker

### F-HAB-01 — Mini habit tracker
A small, low-pressure habit tracker that builds financial literacy.
- Example habits ***(proposed)***: review new transactions, weekly budget check-in, no-spend day, monthly net-worth review, read a short money lesson.
- Daily / weekly check-ins, streaks, gentle reminders ***(proposed)***.
- Habits auto-complete from in-app actions — e.g. clearing the review queue checks off "review transactions" ***(proposed)***.
- Stays *mini*: one dashboard widget plus one screen. Scope details — Q8.

---

## 11. Collaboration

Features that make the platform sticky.

### F-COL-01 — Shared household spaces
For partners: a joint view of shared bills while personal discretionary accounts stay private.

### F-COL-02 — Expense splitting
Split shared expenses between people and track who owes whom ***(detail proposed)***.

### F-COL-03 — Read-only advisor access
Invite an advisor or accountant with read-only access.

---

## 12. Tax & reporting

Tax rules depend on jurisdiction — Q6.

### F-TAX-01 — Capital gains tax harvesting alerts
Alerts for tax-harvesting opportunities on capital gains and losses.

### F-TAX-02 — Tax lot tracking
FIFO / LIFO tax-lot tracking per holding.

### F-TAX-03 — One-click exports
Exportable reports for accountants: CSV, Excel, PDF.

---

## 13. Profile, authentication, multi-user & security

Features that make the platform trustworthy. Auth library: **BetterAuth**.

### F-SEC-01 — Profile
User profile and preferences ***(fields proposed)***: name, base currency, locale and date format, default budgeting method, notification settings, data export, account deletion.

### F-SEC-02 — Secure authentication with MFA
- Built on BetterAuth.
- Multi-factor authentication. Methods ***(proposed)***: authenticator app (TOTP) and backup codes via BetterAuth's two-factor plugin; passkeys via its passkey plugin.
- Active sessions / devices list with remote sign-out ***(proposed)***.

### F-SEC-03 — End-to-end encryption
Encryption of the user's financial data. Conflicts with server-side AI and sync features as currently stated — see Q4.

### F-SEC-04 — Biometric lock
Face ID / Touch ID app lock.

### F-SEC-05 — Read-only bank tokens
Bank and broker connections can read data only — never move money.

### F-SEC-06 — Local / Privacy Mode
Masks exact currency figures on screen when in public.

### F-SEC-07 — Multi-user accounts (BetterAuth)
Separate user accounts keep finances apart — e.g. a **personal** account and a **work** account.
- Each account is a full, independent BetterAuth user with its own login, MFA (F-SEC-02), wallets, connections, budgets, investments and settings.
- Every record belongs to exactly one account. Design the database this way from the MVP so joining (F-SEC-08) can be added without a migration ***(proposed)***.
- Account switcher in the profile menu: stay signed in to both accounts and switch without logging out, using BetterAuth's multi-session plugin (`listDeviceSessions`, `setActive`) ***(proposed)***. Switching still means acting *as* that user; it only saves re-entering credentials. Mobile support to verify — Q12.
- Each account needs its own email, because BetterAuth users are identified by a unique email (e.g. a work address or a `name+work@…` alias) ***(proposed)***.
- Not the same as BetterAuth's built-in "account linking". That links several sign-in methods (Google, email…) to *one* user. Pluthos Core's join / unjoin is a separate, custom layer (F-SEC-08).

### F-SEC-08 — Linked profiles (join / unjoin)
Join two accounts so each can see the other's financial stats in analytics, **read-only**. Unjoin at any time.

> **Example:** Logged in as **personal**, with **work** joined → the personal account shows the work account's financial stats in analytics, and vice versa. Neither account can change the other's data. To edit work data, log in as the work user.

**Rules**

| Rule | Behavior |
|---|---|
| Two-way | Once joined, both accounts see each other's stats. One-way sharing and joining more than two accounts — Q11. |
| Read-only | Linked data is view-only: no adding, editing, deleting, recategorizing or budget changes. The only way to edit is to log in as the account that owns the data. |
| Join | Started from one account and confirmed by signing in as the other (password + MFA), which proves the same person owns both ***(proposed)***. |
| Unjoin | Either account can unjoin at any time ***(proposed)***; access stops immediately on both sides ***(proposed)***. |
| No chaining | If A is joined to B and B to C, A does not see C ***(proposed)***. |

**What the combined view shows** ***(proposed — depth to decide, Q10)***
- Scope toggle on the Dashboard and analytics screens: **This profile · Linked profile · All combined**.
- Combined net worth, cash flow, spending by category, portfolio value and allocation, with every figure splittable by profile (label / color).
- Totals converted into the viewing account's base currency (F-ACC-04).
- Linked data is clearly marked with a profile badge and shows no edit controls.

**Enforcement** ***(proposed)***
- Read-only is enforced on the server — every query checks *owner → read/write; joined account → read only* — not just by hiding buttons in the UI.
- Search (F-AI-01) and the AI assistant (F-AI-02) can read linked data in the combined view but never write to it.
- Not shared through a join: bank / broker connections and their tokens, security settings, API keys and webhooks.
- Privacy Mode (F-SEC-06) masks linked figures too.
- Join and unjoin events go to a security log, and both accounts are notified.

**Not the same as collaboration:** linked profiles are for **one person with several accounts**. Shared household spaces (F-COL-01) and advisor access (F-COL-03) are for **other people**, and can reuse the same read-only permission layer ***(proposed)***.

---

## 14. Developer & extensibility

### F-DEV-01 — Webhooks
Outbound events for custom workflows.

### F-DEV-02 — REST API
Personal / third-party access to the user's data.

### F-DEV-03 — MCP integration
Expose Pluthos Core data and actions to AI clients via MCP.

### F-DEV-04 — Google Sheets / Notion sync
Automated syncing of data to Google Sheets and Notion.

---

## 15. Feature index & suggested phasing

*Phasing is a proposal aimed at the simplicity goal: ship the daily loop first (track → budget → see net worth), then automation and depth, then power-user tools. Even the MVP column is large — the MVP spec should cut it further.*

| ID | Feature | Module | Suggested phase |
|---|---|---|---|
| F-DASH-01 | Central statistics dashboard | Dashboard | MVP |
| F-DASH-02 | Charts UI | Dashboard | MVP (line, bar, donut, progress) → V1 (Sankey, calendar) |
| F-ACC-01 | Multiple wallets | Accounts | MVP |
| F-ACC-02 | Open banking & broker sync | Accounts | MVP (banks, one aggregator) → V1 (brokers) |
| F-ACC-03 | Connections manager (Settings) | Accounts | MVP |
| F-ACC-04 | Multi-currency engine | Accounts | MVP |
| F-EXP-01 | AI categorization & rule engine | Expenses | MVP (rules, merchant cleaning) → V1 (AI) |
| F-EXP-02 | Fast manual & OCR entry | Expenses | MVP (manual, natural language, CSV) → V1 (OCR, PDF) |
| F-EXP-03 | Transaction splitting & tagging | Expenses | MVP |
| F-EXP-04 | Recurring expenses & subscriptions tracking | Expenses | MVP |
| F-BUD-01 | Multi-methodology budgeting | Budget | MVP (one default method) → V1 (other methods) |
| F-BUD-02 | Subscription & bill radar | Budget | V1 |
| F-BUD-03 | Sinking funds & savings goals | Budget | MVP |
| F-BUD-04 | Safe-to-Spend indicator | Budget | MVP |
| F-INV-01 | Multi-asset aggregation | Investments | MVP (manual holdings + live prices) → V1 (synced) |
| F-INV-02 | True performance metrics | Investments | V1 |
| F-INV-03 | Dividend & passive income tracker | Investments | V1 |
| F-INV-04 | Asset allocation & ETF X-Ray | Investments | MVP (allocation) → Later (X-Ray) |
| F-INV-05 | Rebalancing calculator | Investments | Later |
| F-NW-01 | Dynamic net worth dashboard | Net worth | MVP |
| F-NW-02 | Cash flow Sankey diagrams | Net worth | V1 |
| F-NW-03 | FIRE & retirement simulator | Net worth | Later |
| F-NW-04 | Debt payoff planner | Net worth | V1 |
| F-AI-01 | Global search bar | AI & search | MVP |
| F-AI-02 | Conversational AI assistant | AI & search | V1 |
| F-AI-03 | AI research | AI & search | Later (after Q2) |
| F-AI-04 | Anomaly detection | AI & search | V1 |
| F-HAB-01 | Mini habit tracker | Habits | MVP |
| F-COL-01 | Shared household spaces | Collaboration | V1 |
| F-COL-02 | Expense splitting | Collaboration | Later |
| F-COL-03 | Read-only advisor access | Collaboration | Later |
| F-TAX-01 | Capital gains tax harvesting alerts | Tax & reporting | Later |
| F-TAX-02 | Tax lot tracking (FIFO / LIFO) | Tax & reporting | Later |
| F-TAX-03 | One-click exports | Tax & reporting | MVP (CSV) → V1 (Excel, PDF) |
| F-SEC-01 | Profile | Security | MVP |
| F-SEC-02 | Secure authentication with MFA | Security | MVP |
| F-SEC-03 | End-to-end encryption | Security | Later (after Q4) |
| F-SEC-04 | Biometric lock | Security | MVP (mobile) |
| F-SEC-05 | Read-only bank tokens | Security | MVP (with F-ACC-02) |
| F-SEC-06 | Local / Privacy Mode | Security | MVP |
| F-SEC-07 | Multi-user accounts (BetterAuth) | Security | MVP |
| F-SEC-08 | Linked profiles (join / unjoin, read-only) | Security | MVP (join / unjoin + combined dashboard & net worth) → V1 (all analytics, AI assistant) |
| F-DEV-01 | Webhooks | Developer | Later |
| F-DEV-02 | REST API | Developer | Later |
| F-DEV-03 | MCP integration | Developer | Later |
| F-DEV-04 | Google Sheets / Notion sync | Developer | Later |

---

## 16. Open questions

| # | Question | Why it matters |
|---|---|---|
| Q1 | Does **"wallet"** mean an account (bank, cash, card, crypto) or a separate space with its own budget (Personal / Business / Household)? | Changes the data model: a wallet either belongs to a budget or *is* a budget. The spec currently assumes accounts plus optional grouping. Work vs personal separation is now handled by separate accounts (F-SEC-07), so wallet groups no longer need to do that job. |
| Q2 | What does **AI "researching"** cover — the user's own finances, assets and markets, or both? | Market research needs external data sources (prices, fundamentals, news) and possibly licensing. |
| Q3 | Which **budgeting method is the default**, and can methods be mixed (e.g. zero-based budget with 50/30/20 as a reporting lens)? | Three parallel methods can work against the simplicity goal; a single engine with different "views" is simpler to build and explain. |
| Q4 | **End-to-end encryption vs server-side features.** True E2EE means the server can't read amounts or merchants — which blocks server-side AI categorization, anomaly detection, the AI assistant, bank-sync processing, webhooks and the API. | Options: encryption in transit + at rest with field-level encryption for sensitive fields; on-device processing; or E2EE as an opt-in mode that disables cloud AI features. |
| Q5 | Which **aggregator covers the target market's banks** (including Croatian banks), at what cost per connection, and under whose licence does Pluthos Core operate? | YNAB's EU sync doesn't cover Croatia (research spec §6.4) — a possible differentiator, but also a dependency to verify early. |
| Q6 | Which **tax jurisdiction(s)** do the tax features target? | Capital gains rules, holding periods and allowed lot methods differ by country. |
| Q7 | **Web and mobile at launch, or mobile first?** | Affects MVP scope; a shared React Native + web codebase also avoids YNAB's web-only / mobile-only feature split (research spec §14). |
| Q8 | **Habit tracker scope:** fixed built-in habits or user-created ones? Any gamification beyond streaks? | Keeps the feature "mini". |
| Q9 | **Crypto:** read-only wallet addresses (on-chain), exchange API connections, or both? | Different integrations and security model. |
| Q10 | **Linked profiles — how deep is the read-only view?** Stats and charts only, or also individual transactions, holdings and budgets as a read-only drill-down? | Stats only is simpler and more private; drill-down matches the "every number explains itself" principle (§1). |
| Q11 | **Linked profiles — always two-way, and how many?** Can one account share without seeing the other (one-way)? Can more than two accounts join (e.g. personal + several businesses)? | Two-way fits the personal + work case. One-way sharing and several joins would let the same mechanism serve household and advisor access (F-COL-01, F-COL-03). |
| Q12 | **BetterAuth multi-session on mobile:** does the plugin work with the React Native / Expo client, or does the mobile account switcher need its own session storage? | The plugin docs describe a cookie-based browser flow and don't mention mobile; verify before relying on it. |

---

## 17. Changelog

| Version | Date | Change |
|---|---|---|
| v0.1 | 2026-11-04 | Initial feature list captured and structured |
| v0.2 | 2026-11-07 | Added multi-user accounts and linked profiles via BetterAuth (F-SEC-07, F-SEC-08); questions Q10–Q12 |
| v0.3 | 2026-11-15 | Product renamed from Tenon to Pluthos Core; doc moved to `context/feature-spec.md` |
