## Pluthos Core Project Specifications

All-in-one personal finance OS — expenses, budgeting, investments, net worth and AI — as a React Native mobile app and a web app.

| | |
|---|---|
| **Status** | Draft v0.1 — to be refined |
| **Owner** | Nikola Štefančić |
| **Date** | 2026-11-15 |
| **Built from** | `context/feature-spec.md` v0.3 (**FS**) · `context/research/ynab-app-research-spec.md` (**YNAB**) · `context/research/ticktick-app-research-spec.md` (**TT**) |
| **Feeds** | Project Overview · MVP spec · database spec · design-system spec |

**How to read this document**

- `(FS §4)`, `(YNAB §5.2)` and `(TT §13.1)` name the source section behind a statement. The feature spec stays the source of truth for *what* the app does. This document summarizes it and adds the *how* from the two research specs.
- ***(proposed)*** marks content added here to fill a gap that none of the three sources covers.
- Recommendations from the research specs (YNAB §14, TT Part B) are design proposals, not decisions.
- `Q1`–`Q12` are the open questions in FS §16. `N1`–`N10` are new points raised by this document (see Open Questions).
- Phases — **MVP / V1 / Later** — are the *suggested* slots from FS §15, not decisions.

## Problem (Core Idea)

**The problem**

People who both budget and invest end up running several tools — a budgeting app, a broker app or portfolio tracker, a spreadsheet for net worth — and none of them answers the two questions that matter: "Am I okay this month?" and "Am I getting wealthier?" (FS §1).

The research on YNAB, the strongest budgeting product, shows where the gap is:

| Gap in today's tools | Evidence |
|---|---|
| One currency per plan, no conversion | YNAB §6.6 |
| Investments and loans are balances only — no holdings, prices or performance | YNAB §6.1, §14 item 7 |
| EU bank sync covers 18 countries, and Croatia isn't one of them | YNAB §6.4 |
| No AI that works on the user's own data | YNAB §10.2, §14 item 8 |
| Features split between web-only and mobile-only | YNAB §14 item 10 |
| Paid subscription only (US$14.99 a month or US$109 a year) | YNAB §2.2 |

*This problem statement is a synthesis of the FS section intros and the YNAB gap analysis. Neither source states it in one place.*

**The core idea**

One app covers the whole money loop, with simplicity as a design rule:

| Step | Modules | What the user gets |
|---|---|---|
| **Track** | Wallets, connections, expenses | Cash flow captured accurately with minimal manual work (FS §4–5) |
| **Plan** | Budget | Active control instead of passive tracking: budgets, bills, goals, Safe-to-Spend (FS §6) |
| **Grow** | Investments | Holdings, true performance, dividends, allocation — daily cash flow connected to long-term wealth (FS §7) |
| **See** | Dashboard, net worth, forecasts | One picture, from this month's spending to financial independence (FS §3, §8) |
| **Ask** | AI & search | Natural-language questions over the user's own data (FS §9) |

**Product goal — simplicity** (FS §1)

Pluthos Core covers a lot of ground, so simplicity has to be a design rule, not a hope. Guiding principles *(proposed in FS)*:

1. **One glance, one answer.** The dashboard answers "Am I okay this month?" and "Am I getting wealthier?" without a single tap.
2. **Progressive disclosure.** Power features (tax lots, ETF X-Ray, Monte Carlo, API) are opt-in or one level deeper. A new user sees Dashboard, Expenses, Budget and Investments — nothing more.
3. **Automation first, manual second.** Sync and AI do the data entry; manual entry is fast when it's needed.
4. **Every number explains itself.** Tap any figure to see how it's calculated and which transactions feed it.
5. **Sensible defaults.** One default budgeting method, one base currency, pre-built categories — all changeable later.

**Mission and vision** ***(proposed)***

- **Mission:** give one person a clear and honest picture of their money, from today's spending to long-term wealth, in one simple app.
- **Vision:** a free, open-source finance OS that anyone can use, inspect and improve, where automation does the bookkeeping and the user makes the decisions.

**What sets it apart**

| Differentiator | Detail | Source |
|---|---|---|
| Multi-currency from day one | Currency per wallet, native amounts kept, totals in a base currency | F-ACC-04; YNAB §6.6 |
| Real investments next to the budget | Holdings, prices, TWR / MWR, dividends, allocation — not just a balance | FS §7; YNAB §14 item 7 |
| AI on the user's own data | Categorization, anomaly detection, questions in plain language, with consent | FS §9; YNAB §14 item 8 |
| Bank coverage for the home market | Croatian banks, which YNAB's EU sync doesn't reach — to verify (Q5) | FS Q5; YNAB §6.4 |
| Same features on mobile and web | A shared codebase avoids a web-only / mobile-only split | FS Q7; YNAB §14 item 10 |
| Personal and work kept apart, viewable together | Separate accounts that can be joined read-only | F-SEC-07, F-SEC-08 |
| Free and open source | No paywall; open to contributions | Owner's decision, 2026-11-15 |

**What it is not** (TT §16)

- **Not a broker.** No order execution; bank and broker connections are read-only (F-SEC-05).
- **Not an adviser.** Alerts, views and AI output are informational and user-defined. In the EU, personalized investment recommendations are a regulated service.
- **Not a trading game.** Nothing rewards trading frequency or raw returns; only process (contributing, reviewing) is rewarded.

## Users

**Who it is for**

Individuals who want everyday money and long-term investing in one place, and who are poorly served by single-currency, budget-only or US-centric tools.

**Ideal customer** ***(proposed)*** — a salaried or self-employed person in the EU with a couple of bank accounts and cards, a broker or crypto account, possibly income or holdings in more than one currency, who is comfortable with apps and wants one picture instead of several tools.

**Target market** *(partly inferred)* — EU first, with Croatia as the home market. The sources use EUR as the example base currency (FS §4), ask about Croatian bank coverage (Q5), parse `hr-HR` number formats (TT §13.15) and frame regulation around MiFID II, PSD2 and GDPR (TT §16). Tax jurisdiction (Q6) and launch platforms (Q7) are open.

**User groups**

| # | User | What they want | Served by | Phase |
|---|---|---|---|---|
| 1 | Everyday budgeter | Know what's safe to spend; no surprises from bills and subscriptions | Expenses, Budget, Safe-to-Spend, recurring tracking | MVP |
| 2 | Long-term investor | Holdings, real performance, dividends and allocation next to cash flow | Investments, net worth | MVP → V1 |
| 3 | One person with personal and work finances | Keep them apart, but see combined totals | Multi-user accounts + linked profiles (F-SEC-07, F-SEC-08) | MVP |
| 4 | Partners and households | A joint view of shared bills while personal spending stays private | F-COL-01, F-COL-02 | V1 → Later |
| 5 | Advisor or accountant | Read-only access and clean exports | F-COL-03, F-TAX-03 | Later (CSV export in MVP) |
| 6 | Power users, developers, contributors | Automate and extend (API, webhooks, MCP, Sheets / Notion); contribute to the code | F-DEV-01–04 | Later |

Group 3 is the only one the FS describes explicitly (the personal + work example in FS §13). The others are implied by the feature list *(grouping proposed)*.

**Needs the product answers**

| Need | Answered by |
|---|---|
| "Am I okay this month?" | Dashboard, Safe-to-Spend (F-DASH-01, F-BUD-04) |
| "Am I getting wealthier?" | Net worth, portfolio value (F-NW-01, F-INV-01) |
| "I don't want to type every transaction." | Bank sync, rules, AI categorization, natural-language and receipt entry (F-ACC-02, F-EXP-01, F-EXP-02) |
| "What am I paying for every month?" | Recurring expenses and subscriptions (F-EXP-04, F-BUD-02) |
| "My money is in more than one currency." | Multi-currency engine (F-ACC-04) |
| "Is my portfolio actually doing well?" | TWR / MWR, dividends, allocation (F-INV-02–04) |
| "When am I debt-free? When can I stop working?" | Debt payoff planner, FIRE simulator (F-NW-04, F-NW-03) |
| "I want to get better with money." | Mini habit tracker (F-HAB-01) |
| "Don't show my numbers in public." | Privacy Mode, biometric lock (F-SEC-06, F-SEC-04) |

**Not the target** *(inferred from TT §16)* — active traders who want order execution or trading signals, and businesses that need accounting or invoicing.

**Market fit** — a hypothesis, not yet validated.

- **Demand signals:** YNAB sells on less money stress, fewer arguments with a partner, paying off debt, saving without feeling restricted and coping with irregular income (YNAB §2.1). People pay US$109 a year for it (YNAB §2.2) and US$49.99 a year for TickTick Premium (TT §2.2).
- **Unmet needs:** a community extension adds about 95 features to YNAB — pacing, forecast reports, privacy mode, IRR on accounts (YNAB §8.4). Several of these are core Pluthos Core features.
- **Risk:** all-in-one products trade depth for breadth. TickTick's modules are each lighter than a dedicated app (TT §2.1). The simplicity goal and phased rollout are the answer to that risk.
- **Gap:** none of the three sources contains user interviews, surveys or usage data for Pluthos Core. Validating demand is still to do.

## Features

Here is a list of features for Pluthos Core.

- **46 features in 12 modules.** Each keeps its ID from the feature spec (`F-<AREA>-<NN>`), so the MVP spec, system design, database spec and test plans can reference it.
- **"What it does"** comes from the FS. **"How it works"** adds the logic worth reusing from the two research specs.
- **26 of the 46** start in the MVP (see *MVP at a glance*). FS §15 already notes this is large and that the MVP spec should cut it further.

### 1. Dashboard & charts (FS §3)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-DASH-01 | Central statistics dashboard | Home screen that summarizes the whole financial picture. Widgets *(proposed in FS)*: net worth with this month's change, Safe-to-Spend, cash flow in vs out, budget health, portfolio value with today's change, bills due in the next 7–14 days, savings-goal progress, habit streak. Widgets can be reordered and hidden; each taps through to its tab. Respects Privacy Mode. With joined accounts it gets a scope toggle: This profile · Linked profile · All combined. | MVP |
| F-DASH-02 | Charts UI | One shared chart set: line / area (net worth, portfolio value, balances), bar (income vs expenses, trends), donut (spending by category, allocation), Sankey (cash flow), calendar (bills, ex-dividend dates), progress bars and rings (budgets, goals, habits). Timeframes 1M, 3M, YTD, 1Y, All and custom. Tap or hover for exact values; drill down to the transactions behind a figure. | MVP (line, bar, donut, progress) → V1 (Sankey, calendar) |

**How it works**

- Home alerts worth copying: money waiting to be assigned, new transactions to review, overspent categories to cover (YNAB §8.1).
- A year heatmap of contributions, income or returns fits the calendar chart (TT §13.8).

### 2. Accounts, wallets & connections (FS §4)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-ACC-01 | Multiple wallets | Each place the user keeps money is a wallet. Types *(proposed in FS)*: bank account, credit card, cash, savings, brokerage, crypto wallet / exchange, loan / liability, manual asset. Each wallet has its own currency, balance and connection status (linked / manual). Wallets can be grouped, e.g. Personal, Business. Meaning of "wallet" to confirm — Q1. | MVP |
| F-ACC-02 | Open banking & broker sync | Automatic syncing of checking accounts, credit cards, neo-banks and brokerages through an aggregator API (candidates: Plaid, Tink, Salt Edge, GoCardless). Read-only access. Shows connection health: last sync time and a re-authentication prompt when bank consent expires. Unsupported institutions fall back to file import. Bank coverage to verify — Q5. | MVP (banks, one aggregator) → V1 (brokers) |
| F-ACC-03 | Connections manager (Settings) | One place to add, view, refresh and remove connections: banks, brokers, crypto exchanges / wallets and app integrations (Google Sheets, Notion). Shows what each connection can access and lets the user revoke it. | MVP |
| F-ACC-04 | Multi-currency engine | Transactions are logged in their native currency and totals are normalized into the user's base currency (e.g. EUR) with real-time FX. Each transaction keeps the native amount + currency, the FX rate used and the base-currency amount. Currency is set per wallet; base currency in Profile. Currency impact is shown separately in investment returns. | MVP |

**How it works**

- **Wallet taxonomy:** cash and credit wallets are part of the budget. Loans and tracking assets (investments, property) sit outside it and only feed net worth. Moving cash from a budget wallet to an investment wallet leaves the budget and needs a category (YNAB §6.1, §14 item 7).
- **Balances:** working balance = cleared + uncleared. Reconciling locks cleared transactions and creates an adjustment if the bank balance differs (YNAB §6.2).
- **Import pipeline** (YNAB §6.4, §14 item 9):
  1. Give every import an ID of the form `source:amount:date:occurrence` for de-duplication.
  2. Skip imports dated more than 3 days before the last reconciliation.
  3. Apply payee rename rules.
  4. Match the import to a manual entry with the same amount within 10 days.
  5. Otherwise auto-categorize, and put the result in the review queue.
- **Data honesty:** every converted amount shows the FX rate and its date (TT §16).

### 3. Expense tracking (FS §5)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-EXP-01 | AI categorization & rule engine | Cleans merchant names and matches logos. Categorizes automatically (a supermarket run → Groceries). User rules such as "Always mark transactions from X as Business" override the AI. Learns from the user's corrections. | MVP (rules, merchant cleaning) → V1 (AI) |
| F-EXP-02 | Fast manual & OCR entry | Fast manual entry; receipt scanning (OCR); voice / natural-language input ("15 EUR for coffee and pastry" → a transaction); CSV / PDF statement import for unsupported institutions; duplicate detection across synced, imported and manual entries. | MVP (manual, natural language, CSV) → V1 (OCR, PDF) |
| F-EXP-03 | Transaction splitting & tagging | Split one receipt across categories (e.g. household vs groceries). Custom tags such as `#vacation-2026` or `#tax-deductible`, filterable everywhere. | MVP |
| F-EXP-04 | Recurring expenses & subscriptions tracking | A list of all subscriptions and recurring bills with amount, cadence, next charge date and wallet, plus the total monthly and yearly cost. Detection, reminders and alerts live in F-BUD-02. | MVP |

**How it works**

- **Rename rules:** `IS` (created automatically when the user edits an imported payee) and `CONTAINS` (manual). Case-insensitive, OR-combined, applied to future imports (YNAB §6.4).
- **Categorization before AI:** use the payee's default category, and change it only when 2 of that payee's last 3 transactions agree (YNAB §6.4).
- **Splits:** lines must sum to the total; a remainder can be spread proportionally, which handles sales tax (YNAB §6.3).
- **Review queue:** imported transactions count toward the budget at once but stay unapproved until reviewed. A swipe-through card mode speeds this up on mobile (YNAB §6.3, §8.2).
- **Quick add:** recognized pieces (amount, date, category) appear as chips the user can tap back into plain text. Numbers are locale-aware, so `112,50` parses under `hr-HR`. Voice input can split several entries from one sentence (TT §5.7, §13.15).

### 4. Budgeting & cash flow (FS §6)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-BUD-01 | Multi-methodology budgeting | Three methods: **zero-based** (assign every unit of currency a job), **category / envelope limits** (hard monthly caps, optional rollover of unspent funds) and **percentage rules** (automated 50/30/20 split: Needs / Wants / Savings & Investing). One method is the default for new users, switchable in Settings — Q3. | MVP (one default method) → V1 (other methods) |
| F-BUD-02 | Subscription & bill radar | Automatic detection of recurring charges, upcoming-bill reminders, price-hike alerts and a calendar view of future cash-flow impact. | V1 |
| F-BUD-03 | Sinking funds & savings goals | Virtual buckets for irregular expenses (car maintenance, annual renewals, holidays). Target amount + target date → the monthly contribution is calculated automatically. | MVP |
| F-BUD-04 | Safe-to-Spend indicator | Real-time discretionary money left after fixed bills, upcoming subscriptions and investment targets. Optionally per day: "€X/day until payday". | MVP |

```
Safe-to-Spend = available cash
              − fixed bills due before next income
              − subscriptions due before next income
              − planned savings & investment contributions
              − sinking-fund contributions due          (formula proposed in FS)
```

**How it works** — the zero-based engine (YNAB §5)

- **State per category × month:** Assigned, Activity, Available.
  `Available = CarryIn + Assigned + Activity`, where `CarryIn = max(Available last month, 0)`.
- **Ready to Assign** is money without a job yet: last month's leftover + this month's inflows − last month's uncovered cash overspending − Assigned this month − Assigned in future months. Green above zero, grey at zero, red below (YNAB §5.3).
- **Overspending:** cash overspending (red) reduces next month's Ready to Assign. Credit overspending (yellow) becomes card debt (YNAB §5.5).
- **Credit cards:** each card gets its own payment category. A funded card purchase moves money from the spending category into it automatically; a payment is a transfer (YNAB §5.6).
- **Targets:** stored compactly on the category — type, cadence, due day, "set aside another" vs "refill up to", snooze. The server computes the underfunded amount. This is the model for F-BUD-03 (YNAB §5.7).
- **Auto-assign:** fund categories in priority order — overspent → dated targets and scheduled transactions → end-of-month targets → future targets → card payments — or repeat last month's or average amounts (YNAB §5.7–5.8).
- **Money moves:** every assignment and every move between categories is logged with who and when. This powers undo, partner transparency and AI explanations such as "why is Groceries short?" (YNAB §5.9, §14 item 5).
- **Invariant for automated tests:** cash in budget wallets = Ready to Assign + Σ Available − credit overspending (YNAB §5.1).

### 5. Investments & portfolio (FS §7)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-INV-01 | Multi-asset aggregation | Live tracking of stocks, ETFs, mutual funds, bonds, crypto wallets / exchanges, commodities and manual assets (real estate, vehicles, private equity, cash reserves). Per holding: quantity, cost basis, current price, market value, currency. Manual assets are revalued by the user. Crypto connection model — Q9. | MVP (manual holdings + live prices) → V1 (synced) |
| F-INV-02 | True performance metrics | Time-weighted return (TWR), money-weighted return (MWR / XIRR), realized vs unrealized capital gains, currency impact on returns. | V1 |
| F-INV-03 | Dividend & passive income tracker | Historical dividend log, yield-on-cost, ex-dividend date calendar, projected annual / monthly passive-income charts. | V1 |
| F-INV-04 | Asset allocation & ETF X-Ray | Weights by asset class, region, sector and currency. ETF X-Ray detects overlapping underlying holdings, e.g. total exposure to one tech stock across three ETFs. | MVP (allocation) → Later (X-Ray) |
| F-INV-05 | Rebalancing calculator | User-defined target allocation, alerts when asset classes drift from target, and the exact buy / sell amounts to restore balance using new monthly savings. | Later |

**How it works** — from TT Part B, "Pluthos Core Invest"

- **Containers:** portfolio group → portfolio → wallet. Each investment wallet belongs to exactly one portfolio; strategy splits inside a wallet use tags, which keeps position and performance maths unambiguous (TT §11).
- **Ledger:** investment transactions are append-only, and corrections are new rows. Lots and positions are derived on the server — FIFO by default, average cost optional — and re-derived after back-dated edits (TT §12.2, §13.1, §15).
- **Performance:** TWR chains sub-period returns, split at every external cash flow. MWR is XIRR over deposits, withdrawals and the ending value. Show both with labels: TWR measures the investments, MWR measures the investor's timing (TT §13.1).
- **Derived fields:** market value, weight, drift vs target, out-of-band flag, unrealized P/L, yield on cost, days held, drawdown, price age (TT §13.1).
- **Rebalancing:** cash-flow-first by default. New money goes to underweight positions before anything is sold, so gains aren't realized needlessly (TT §13.3).
- **Expected dividend** = quantity held before the ex-date × amount per unit × FX × (1 − withholding rate) (TT §13.8).
- **Data honesty:** every price shows its timestamp and delay, and alerts never fire on stale data (TT §13.5, §16).

### 6. Net worth, forecasting & analytics (FS §8)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-NW-01 | Dynamic net worth dashboard | Real-time assets minus liabilities (mortgages, student loans, credit-card balances), plotted over custom timeframes. | MVP |
| F-NW-02 | Cash flow Sankey diagrams | Visual flow from income sources into tax, expenses, savings and specific investment buckets. | V1 |
| F-NW-03 | FIRE & retirement simulator | Compound-interest projections, Monte Carlo simulations and a safe-withdrawal-rate calculator. Updates automatically from the trailing 12-month savings rate and the current portfolio value. | Later |
| F-NW-04 | Debt payoff planner | Snowball vs Avalanche calculators; interest saved and time cut by extra principal payments. | V1 |

**How it works**

- Net worth history is built from month-end wallet balances, with today's balance for the current month (YNAB §7).
- Loans store an interest rate and a minimum payment. A payment applies to interest, then escrow / fees, then principal. A payoff simulator shows what each extra unit saves in time and interest (YNAB §6.5).

### 7. AI & search (FS §9)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-AI-01 | Global search bar | One bar at the top of every screen. Searches transactions, merchants, categories, tags, wallets, holdings and settings. Filters: amount, date range, category, tag, wallet. | MVP |
| F-AI-02 | Conversational AI assistant | Natural-language questions over personal data, e.g. "How much did I spend on dining out in Q3 compared to my ETF contributions?" Answers show the numbers and link to the underlying transactions. Lives in the search bar: typing a question switches from *search* to *ask*. | V1 |
| F-AI-03 | AI research | AI-assisted research. Scope to define — Q2: the user's own finances, assets and markets (an ETF's holdings, fees, dividend history), or both. | Later (after Q2) |
| F-AI-04 | Anomaly detection | Flags unusual charges: a duplicate charge, an unusually large amount, a new merchant. | V1 |

Related AI features elsewhere: AI categorization (F-EXP-01), natural-language entry (F-EXP-02).

**Rules**

- **Engine computes, model explains.** The language model never calculates balances, P/L or performance itself. It calls tools that return engine-computed numbers with data timestamps (TT §13.16).
- **Consent first.** Explicit consent before any financial data is sent to an AI model (TT §16).
- **Informational only.** The AI organizes and explains. It doesn't execute trades or make personalized investment recommendations (TT §0, §16).
- **Linked profiles:** search and the assistant can read linked data in the combined view but never write to it (FS §13).

### 8. Financial-literacy habit tracker (FS §10)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-HAB-01 | Mini habit tracker | A small, low-pressure tracker that builds financial literacy. Example habits: review new transactions, weekly budget check-in, no-spend day, monthly net-worth review, read a short money lesson. Daily / weekly check-ins, streaks, gentle reminders. Habits complete themselves from in-app actions — clearing the review queue ticks "review transactions". Stays mini: one dashboard widget plus one screen. Scope — Q8. | MVP |

**How it works**

- **Model from TickTick:** a habit has a goal, a unit and a step. A check-in is unmarked, missed or done. Skipped dates don't break a streak (TT §5.9).
- **Reward process, not outcomes:** reviewing and contributing count. Trading frequency, returns and time spent in the app never do (TT §13.13, §16).

### 9. Collaboration (FS §11)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-COL-01 | Shared household spaces | For partners: a joint view of shared bills while personal discretionary accounts stay private. | V1 |
| F-COL-02 | Expense splitting | Split shared expenses between people and track who owes whom. | Later |
| F-COL-03 | Read-only advisor access | Invite an advisor or accountant with read-only access. | Later |

**How it works**

- All three can reuse the read-only permission layer built for linked profiles (FS §13).
- Reference patterns: `read · comment · write` permissions per shared container (TT §5.13); bank connections stay owned by whoever created them (YNAB §6.7).

### 10. Tax & reporting (FS §12)

Tax rules depend on jurisdiction — Q6.

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-TAX-01 | Capital gains tax harvesting alerts | Alerts for tax-harvesting opportunities on capital gains and losses. | Later |
| F-TAX-02 | Tax lot tracking | FIFO / LIFO tax-lot tracking per holding. | Later |
| F-TAX-03 | One-click exports | Exportable reports for accountants: CSV, Excel, PDF. | MVP (CSV) → V1 (Excel, PDF) |

### 11. Profile, authentication, multi-user & security (FS §13)

Auth library: **BetterAuth**.

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-SEC-01 | Profile | Name, base currency, locale and date format, default budgeting method, notification settings, data export, account deletion. | MVP |
| F-SEC-02 | Secure authentication with MFA | Built on BetterAuth. MFA through an authenticator app (TOTP) and backup codes (two-factor plugin); passkeys (passkey plugin). Active sessions / devices list with remote sign-out. | MVP |
| F-SEC-03 | End-to-end encryption | Encryption of the user's financial data. Conflicts with server-side AI and sync as currently stated — Q4. | Later (after Q4) |
| F-SEC-04 | Biometric lock | Face ID / Touch ID app lock. | MVP (mobile) |
| F-SEC-05 | Read-only bank tokens | Bank and broker connections can read data only — never move money. | MVP (with F-ACC-02) |
| F-SEC-06 | Local / Privacy Mode | Masks exact currency figures on screen when in public. | MVP |
| F-SEC-07 | Multi-user accounts (BetterAuth) | Separate accounts keep finances apart, e.g. personal and work. Each is a full BetterAuth user with its own email, login, MFA, wallets, connections, budgets, investments and settings. Every record belongs to exactly one account. An account switcher in the profile menu keeps both signed in (multi-session plugin); mobile support to verify — Q12. | MVP |
| F-SEC-08 | Linked profiles (join / unjoin) | Join two accounts so each sees the other's financial stats in analytics, read-only. Unjoin at any time. | MVP (join / unjoin + combined dashboard & net worth) → V1 (all analytics, AI assistant) |

**Linked-profile rules** (FS §13)

| Rule | Behavior |
|---|---|
| Two-way | Once joined, both accounts see each other's stats. One-way sharing and more than two accounts — Q11. |
| Read-only | No adding, editing, deleting, recategorizing or budget changes on linked data. To edit, log in as the account that owns it. |
| Join | Started from one account and confirmed by signing in as the other (password + MFA), which proves one person owns both. |
| Unjoin | Either account, at any time. Access stops immediately on both sides. |
| No chaining | If A is joined to B and B to C, A does not see C. |
| Enforcement | On the server, for every query: owner → read / write; joined account → read only. Not just hidden buttons. |
| Never shared | Bank / broker connections and their tokens, security settings, API keys, webhooks. |
| Audit | Join and unjoin go to a security log, and both accounts are notified. |
| Combined view | Net worth, cash flow, spending by category, portfolio value and allocation. Every figure can be split by profile. Totals are in the viewer's base currency. Depth of drill-down — Q10. |

Linked profiles are for **one person with several accounts**. Household spaces and advisor access are for **other people**.

### 12. Developer & extensibility (FS §14)

| ID | Feature | What it does | Phase |
|---|---|---|---|
| F-DEV-01 | Webhooks | Outbound events for custom workflows. | Later |
| F-DEV-02 | REST API | Personal / third-party access to the user's data. | Later |
| F-DEV-03 | MCP integration | Expose Pluthos Core data and actions to AI clients via MCP. | Later |
| F-DEV-04 | Google Sheets / Notion sync | Automated syncing of data to Google Sheets and Notion. | Later |

**How it works**

- **MCP:** read tools, plus write tools that each ask for confirmation. No trading tools anywhere in the surface (TT §13.16).
- **API reference:** delta sync with a server change counter, soft-delete tombstones, a read-only scope and rate limits (YNAB §10.1).

### MVP at a glance (FS §15)

| Module | In the MVP |
|---|---|
| Dashboard | F-DASH-01 · F-DASH-02 (line, bar, donut, progress) |
| Accounts | F-ACC-01 · F-ACC-02 (banks, one aggregator) · F-ACC-03 · F-ACC-04 |
| Expenses | F-EXP-01 (rules, merchant cleaning) · F-EXP-02 (manual, natural language, CSV) · F-EXP-03 · F-EXP-04 |
| Budget | F-BUD-01 (one default method) · F-BUD-03 · F-BUD-04 |
| Investments | F-INV-01 (manual holdings + live prices) · F-INV-04 (allocation) |
| Net worth | F-NW-01 |
| AI & search | F-AI-01 |
| Habits | F-HAB-01 |
| Tax & reporting | F-TAX-03 (CSV) |
| Security | F-SEC-01 · F-SEC-02 · F-SEC-04 (mobile) · F-SEC-05 · F-SEC-06 · F-SEC-07 · F-SEC-08 (join / unjoin + combined dashboard & net worth) |

- **Starts in V1 (8):** F-BUD-02, F-INV-02, F-INV-03, F-NW-02, F-NW-04, F-AI-02, F-AI-04, F-COL-01.
- **Later (12):** F-INV-05, F-NW-03, F-AI-03, F-COL-02, F-COL-03, F-TAX-01, F-TAX-02, F-SEC-03, F-DEV-01–04.

### Research proposals without a feature ID

The research specs recommend mechanics that the feature spec doesn't list yet. Each needs a yes or no, and an ID in the feature spec if accepted (N5).

**From the TickTick research — Pluthos Core Invest** (TT Part B; phase = TT §17)

| Proposal | What it is | Source | TT phase | Overlaps |
|---|---|---|---|---|
| Actions | Every investment intention (buy, sell, contribute, rebalance, review, research) as a task-like item with dates, recurrence, reminders, priority and a "Passed" outcome with a reason. Real trades link themselves to planned actions. | TT §12.2, §13.2 | 1 | — |
| Today · This Week · Inbox | Built-in views of due actions, events and triggered alerts | TT §13.6 | 1 | F-DASH-01 |
| Investment quick-add grammar | `buy 10 $VWCE @ 112,50 tomorrow ~ETF #core !high` | TT §13.15 | 1 | F-EXP-02 |
| Financial calendar | Dividends, earnings, coupons, maturities, contributions, tax deadlines; expected vs received income | TT §13.8 | 1 | F-DASH-02, F-INV-03 |
| Routines | Contribution plans (DCA) and review cadences that check themselves in from the ledger | TT §13.4 | 2 | F-HAB-01 |
| Condition alerts | Price, drift and drawdown alerts with hysteresis, cool-down and stale-data protection. A fired alert creates a review action. | TT §13.5 | 2 | F-INV-05, F-AI-04 |
| Smart Views | Saved screeners over holdings, actions, events and transactions, on one rule engine | TT §13.6 | 2 | F-AI-01 |
| Act · Plan · Automate · Drop matrix | Triage of portfolio actions by importance and urgency | TT §13.7 | 2 | — |
| Countdowns | Maturities, lock-ups, vesting, tax holding periods, goal dates | TT §13.12 | 2 | F-BUD-03 |
| Target allocations + rebalance generator | Model weights with bands; generates the child trades | TT §13.3 | 2 | F-INV-05 |
| Idea pipeline · timeline · research sessions | Kanban for ideas, a holding and goal timeline, timed research blocks | TT §13.9–13.11 | 3 | — |
| Portfolio reports | Monthly, quarterly and annual report templates | TT §13.14 | 3 | F-TAX-03 |
| Discipline score & milestones | A 0–100 process score: contribution, review, allocation, journalling | TT §13.13 | 3 | F-HAB-01 |

**From the YNAB research** (YNAB §14)

| Proposal | What it is | Source | Overlaps |
|---|---|---|---|
| Credit card payment category | Funded card spending moves into a per-card payment category | YNAB §5.6 | F-BUD-01 |
| Money-moves ledger | Audit trail of every assignment and move | YNAB §5.9 | F-BUD-01 |
| Auto-assign | One-tap funding by priority or by past amounts | YNAB §5.8 | F-BUD-01 |
| Reconciliation | Compare and lock against the bank balance | YNAB §6.2 | F-ACC-02 |
| Scheduled transactions | Future and repeating entries that post on their due date | YNAB §6.3 | F-EXP-04 |
| Approve / match queue | Review imported transactions; match them to manual entries | YNAB §6.3–6.4 | F-EXP-01, F-EXP-02 |
| Focused views | Underfunded, Overfunded, Overspent, Money Available | YNAB §8.1 | F-BUD-01 |
| Category templates | Pre-built category sets by life situation | YNAB §5.7 | Sensible defaults (FS §1) |

**Phasing conflicts to settle** (N4)

- **Rebalancing:** F-INV-05 is *Later* in the FS, but target allocations and the rebalance generator are in TT phase 2.
- **Calendar:** the calendar chart is *V1* in the FS, but the financial calendar (month view) is in TT phase 1.
- **Habits vs routines:** F-HAB-01 (MVP) and TT's Routines (phase 2) are the same model. Build one engine *(proposed)*.

## Data

A consolidated core model for the MVP and V1 *(consolidation proposed)*. Budget entities follow YNAB §4, investment entities follow TT §12, and account and linking entities follow FS §13. The database spec will hold the full schema.

**Conventions**

| Topic | Rule | Source |
|---|---|---|
| Ownership | Every record belongs to exactly one user (`ownerId`). A linked profile gets read access through a server-side check; nothing is copied. | FS §13 |
| IDs | UUIDv7 (time-ordered) | TT §15 |
| Cash amounts | Integer minor units (`bigint`) + ISO 4217 currency. Never floats. | TT §12.3; YNAB §14 item 2 |
| Multi-currency | Store the native amount + currency, the FX rate used and the base-currency amount | FS §4 |
| Quantities and prices | Decimals — `NUMERIC(38,18)` in PostgreSQL and a decimal library on clients, for fractional shares and crypto | TT §12.3 |
| Dates | UTC instants + IANA time zone for timed items; integer `yyyyMMdd` stamps for date-only data; a month is its first day | TT §12.3; YNAB §4.4 |
| Recurrence and reminders | RFC 5545 `RRULE` strings; iCalendar `TRIGGER` offsets | TT §4.3 |
| Sync fields | `etag` (optimistic lock), `updatedAt`, `deleted` (soft delete), `sortOrder` where order matters | TT §15; YNAB §9 |
| Derived data | Balances, Available, positions, lots and performance are computed, never entered | YNAB §5; TT §15 |

**Entity-relationship diagram**

```mermaid
erDiagram
    USER ||--o{ PROFILE_LINK : "joins (two-way, read-only)"
    USER ||--o{ CONNECTION : owns
    USER ||--o{ WALLET_GROUP : owns
    USER ||--o{ WALLET : owns
    WALLET_GROUP ||--o{ WALLET : groups
    CONNECTION ||--o{ WALLET : feeds
    WALLET ||--o{ BALANCE_SNAPSHOT : "month-end balances"
    WALLET ||--o{ TRANSACTION : register
    TRANSACTION ||--o{ TRANSACTION_SPLIT : "split lines"
    TRANSACTION }o--o| MERCHANT : payee
    TRANSACTION }o--o| CATEGORY : categorized
    TRANSACTION }o--o{ TAG : tagged
    TRANSACTION |o--o| TRANSACTION : "transfer / matched pair"
    WALLET ||--o{ RECURRING : "bills and subscriptions"
    USER ||--o{ RULE : defines
    USER ||--o{ CATEGORY_GROUP : owns
    CATEGORY_GROUP ||--o{ CATEGORY : contains
    CATEGORY ||--o{ CATEGORY_MONTH : "assigned per month"
    CATEGORY ||--o{ MONEY_MOVE : "from / to"
    USER ||--o{ PORTFOLIO : owns
    PORTFOLIO ||--o{ WALLET : "investment wallets"
    PORTFOLIO ||--o{ TARGET_ALLOCATION : "model weights"
    WALLET ||--o{ LEDGER_TXN : "append-only ledger"
    INSTRUMENT ||--o{ LEDGER_TXN : traded
    LEDGER_TXN ||--o{ LOT : "opens / closes"
    INSTRUMENT ||--o{ PRICE : quotes
    INSTRUMENT ||--o{ MARKET_EVENT : "dividends, earnings"
    USER ||--o{ HABIT : tracks
    HABIT ||--o{ HABIT_CHECKIN : "check-ins"
```

**Identity & access**

| Entity | Key attributes | Notes |
|---|---|---|
| User | `id`, `email` (unique), `name`, `baseCurrency`, `locale`, `dateFormat`, `defaultBudgetMethod`, `notificationSettings`, `aiConsentAt` | One BetterAuth user = one profile (personal or work). FS §13. `aiConsentAt` records the AI consent that TT §16 requires *(field proposed)*. |
| Auth data | Sessions, sign-in methods, 2FA secrets and backup codes, passkeys | Created and managed by BetterAuth and its plugins. |
| ProfileLink | `id`, `userAId`, `userBId`, `status` (pending · active · ended), `requestedBy`, `confirmedAt`, `endedAt`, `endedBy` | F-SEC-08. Exactly two users, two-way, no chaining *(fields proposed)*. |
| SecurityEvent | `id`, `userId`, `type` (join, unjoin, sign-in, MFA change…), `at`, `device` | The security log from F-SEC-08 *(fields proposed)*. |

**Wallets & connections**

| Entity | Key attributes | Notes |
|---|---|---|
| Wallet | `id`, `ownerId`, `groupId?`, `portfolioId?`, `name`, `type` (bank account · credit card · cash · savings · brokerage · crypto · loan / liability · manual asset), `currency`, `connectionId?`, `status` (linked · manual), `onBudget`, `closed`, `lastReconciledAt`, loan terms (`interestRate`, `minimumPayment`), `sortOrder` | F-ACC-01. `onBudget`, reconciliation and loan terms from YNAB §4.2, §6.1. Cleared, uncleared and working balances are derived. |
| WalletGroup | `id`, `ownerId`, `name`, `sortOrder` | e.g. Personal, Business. |
| Connection | `id`, `ownerId`, `provider`, `institution`, `kind` (bank · broker · crypto · app), `accessScope` (read-only), `status`, `lastSyncAt`, `consentExpiresAt`, encrypted token reference | F-ACC-02, F-ACC-03, F-SEC-05. Never shared through a profile link. |
| FxRate | `baseCurrency`, `quoteCurrency`, `date`, `rate`, `source` | Supports F-ACC-04 *(table proposed)*. |
| BalanceSnapshot | `walletId`, `date`, `balanceMinor`, `baseBalanceMinor` | Net worth history from month-end balances (YNAB §7) *(table proposed)*. |

**Transactions**

| Entity | Key attributes | Notes |
|---|---|---|
| Transaction | `id`, `walletId`, `date`, `amountMinor` (signed; negative = outflow), `currency`, `fxRate`, `baseAmountMinor`, `merchantId?`, `categoryId?`, `memo`, `cleared` (uncleared · cleared · reconciled), `approved`, `source` (sync · file · manual · OCR · voice), `importId`, `importPayeeName`, `matchedTransactionId?`, `transferTransactionId?`, `recurringId?`, `receiptRef?` | F-ACC-04, F-EXP-01–03. Lifecycle and import fields from YNAB §4.2, §6.3–6.4. |
| TransactionSplit | `id`, `transactionId`, `amountMinor`, `categoryId`, `memo` | Lines must sum to the parent (YNAB §6.3). |
| Merchant | `id`, `ownerId`, `name` (cleaned), `logoRef`, `defaultCategoryId?`, `autoCategorize` | The payee. Merchant cleaning from F-EXP-01. |
| Rule | `id`, `ownerId`, `matchField`, `matchType` (IS · CONTAINS), `matchValue`, `actions` (rename, set category, add tag), `priority`, `enabled` | F-EXP-01; rules override AI. Match types from YNAB §6.4. |
| Tag | `name` (key), `label`, `color`, `parent?` | F-EXP-03. One nesting level (TT §4.2). |
| Recurring | `id`, `walletId`, `merchantId`, `amountMinor`, `currency`, `cadence` (RRULE), `nextDate`, `categoryId`, `origin` (detected · user), `lastAmountMinor`, `status` | F-EXP-04, F-BUD-02. A price-hike alert compares against `lastAmountMinor`. |

**Budgeting**

| Entity | Key attributes | Notes |
|---|---|---|
| CategoryGroup | `id`, `ownerId`, `name`, `hidden`, `system`, `sortOrder` | YNAB §4.2. |
| Category | `id`, `groupId`, `name`, `hidden`, `system` (Ready to Assign, card payment…), `bucket?` (need · want · saving), `rollover?`, target: `type`, `amountMinor`, `cadence`, `dueDay`, `targetDate`, `refill`, `snoozedAt` | Target fields from YNAB §4.2, §5.7. `bucket` supports 50/30/20 and `rollover` supports envelope caps *(both proposed)*. A sinking fund or savings goal (F-BUD-03) is a category with a target by date *(proposed — N3)*. |
| CategoryMonth | `categoryId`, `month`, `assignedMinor` | Activity and Available are derived (YNAB §5.2). |
| MoneyMove | `id`, `month`, `fromCategoryId?`, `toCategoryId?`, `amountMinor`, `movedAt`, `performedBy`, `origin` (manual · auto-assign) | A null side means Ready to Assign (YNAB §4.2, §5.9). |

This model assumes one budget per user in the base currency *(proposed — depends on Q1 and Q3)*.

**Investments** (TT §12.2)

| Entity | Key attributes | Notes |
|---|---|---|
| Portfolio | `id`, `ownerId`, `groupId?`, `name`, `color`, `sortOrder` | Each investment wallet belongs to exactly one portfolio (TT §11). |
| Instrument | `id`, `isin`, `symbol`, `mic`, `name`, `assetClass` (EQUITY · ETF · FUND · BOND · CRYPTO · CASH · REAL_ESTATE · OTHER), `currency`, `quantityScale`, `priceScale`, `sector`, `region`, bond terms | Shared reference data, not owned by a user. |
| LedgerTxn | `id`, `walletId`, `instrumentId?`, `type` (DEPOSIT · WITHDRAWAL · BUY · SELL · DIVIDEND · INTEREST · FEE · TAX · SPLIT · TRANSFER_IN · TRANSFER_OUT · FX), `tradeDate`, `settleDate`, `qty`, `price`, `amountMinor`, `currency`, `fxRateToBase`, `feeMinor`, `taxMinor`, `importId`, `source`, `correctsTxnId?` | Append-only; corrections are new rows. TT names the container `accountId`; here it is the wallet. |
| Lot | `id`, `walletId`, `instrumentId`, `openTxnId`, `openDate`, `openQty`, `remainingQty`, `costMinor`, `closedBy[]` | Derived on the server. Gives cost basis now and tax lots (F-TAX-02) later. |
| Price | `instrumentId`, `at`, `price`, `currency`, `source` | Kept out of the sync log (TT §15). |
| MarketEvent | `id`, `instrumentId`, `type` (EX_DIVIDEND · DIVIDEND_PAY · EARNINGS · COUPON · MATURITY · SPLIT…), `date`, `amountPerUnit?`, `currency?`, `status` (EXPECTED · CONFIRMED · PAID), `source` | Feeds the dividend calendar (F-INV-03). |
| TargetAllocation | `portfolioId`, `key` (instrument · asset class · tag), `weight`, `band` | For F-INV-05. |

**Habits**

| Entity | Key attributes | Notes |
|---|---|---|
| Habit | `id`, `ownerId`, `name`, `icon`, `color`, `repeatRule` (RRULE), `goal`, `unit`, `step`, `reminders[]`, `autoSource`, `status` | F-HAB-01. Shape from the TickTick habit (TT §4.2). `autoSource` names the in-app action that completes it *(field proposed)*. |
| HabitCheckin | `habitId`, `stamp` (`yyyyMMdd`), `value`, `goal`, `status` (0 unmarked · 1 missed · 2 done) | TT §4.2. |

**Later-phase entities** — named in the sources, not modeled here: shared spaces and members with `read · comment · write` permissions (F-COL-01–03); API keys and webhooks (F-DEV-01–02); and TT Part B's Action, AlertRule, Routine, Session, Countdown, SavedView and MatrixView (TT §12).

**Open data-model decisions**

- **Naming (N1):** "account" means three things across the sources — a user login (FS §13), a place that holds money (YNAB, TT) and a sign-in method linked to a user (BetterAuth account linking, FS §13). This spec uses **User / profile**, **Wallet** and **sign-in method**.
- **One transaction table or two (N2):** an editable cash register (Transaction) plus an append-only investment ledger (LedgerTxn), as modeled here, or one ledger for both.
- **Goals (N3):** categories with targets, or a separate entity.
- **Wallet meaning (Q1)**, **linked-profile drill-down depth (Q10)** and **encryption model (Q4)** all change this model.

## Tech Stack

**Status key:** *Decided* = stated in the project description or FS · *Research* = recommended in a research spec, not yet confirmed · *Open* = no source names a choice.

| Layer | Choice | Status | Why / notes |
|---|---|---|---|
| Mobile app | React Native (Q12 assumes an Expo client) | Decided | One codebase for iOS and Android |
| Web app | Web target sharing the React Native codebase | Direction decided; build approach open (Q7) | Avoids a web-only / mobile-only feature split (YNAB §14 item 10) |
| Language | TypeScript end to end | Research (TT §15) | One domain package shared by mobile, web and server — money and decimal maths, rule evaluator, RRULE expansion, quick-add parser — so a number is computed the same way everywhere |
| Authentication | BetterAuth with the two-factor, passkey and multi-session plugins | Decided (FS §13) | MFA, passkeys, account switcher. Join / unjoin is a custom layer on top. |
| Database | PostgreSQL | Research (TT §12.3, §15) | `NUMERIC(38,18)` for quantities and prices, `bigint` minor units for cash, UUIDv7 keys |
| API & sync | Checkpoint read (`GET /v1/sync?checkpoint=N`), batch writes (`POST /v1/batch/{entity}` → `id2etag` / `id2error`), `etag` per row, soft deletes | Research (TT §15; YNAB §14 item 6) | Suits offline-first clients; conflicts merge field by field |
| Client storage | Local store on the device with optimistic writes | Research (YNAB §9, §14 item 6) | Offline use; derived values come from the shared domain package |
| Bank & broker data | One licensed aggregator for the MVP — candidates Plaid, Tink, Salt Edge, GoCardless | Open (Q5) | Read-only tokens; must cover Croatian banks |
| Market data | Quotes, corporate actions, earnings dates, ETF holdings for X-Ray | Open | A separate quote endpoint; clients cache the last price with its timestamp (TT §15). Licensing — Q2. |
| FX rates | Daily rate feed | Open | Each transaction keeps the rate it used (F-ACC-04) |
| AI | LLM with tool calling; OCR for receipts; speech-to-text for voice | Open | Engine computes, model explains; explicit consent (TT §13.16, §16) |
| Notifications | Push and email | Open | Bill reminders, alerts, consent-expiry prompts |
| Encryption | In transit and at rest; field-level for sensitive fields; E2EE as a later opt-in | Open (Q4) | True E2EE blocks server-side AI, sync processing, webhooks and the API |
| Extensibility | REST API, webhooks, MCP server, Google Sheets, Notion | Decided (FS §14) | Later phase |
| Testing | Automated tests on engine invariants: cash balance, rollover, overspending | Research (YNAB §14 item 1) | Money logic has to be provable |
| Backend framework, ORM, hosting, CI/CD | — | Open (N10) | No source names them. They belong to the System Architecture and DevOps documents. |
| Source control | Public repository, open to contributions | Decided (2026-11-15) | See Monetization |

**Compatibility checks** (BetterAuth documentation checked 2026-11-15)

| Pairing | Finding | Status |
|---|---|---|
| BetterAuth ↔ React Native / Expo | BetterAuth ships an official Expo integration (`@better-auth/expo`) for Expo native and web apps. It keeps session cookies in `expo-secure-store`. The current guide targets Expo SDK 55 (React Native 0.83, New Architecture required). | Compatible — pin the Expo SDK to the version the guide supports |
| Multi-session plugin ↔ mobile | The plugin docs describe several accounts "in the same browser", its endpoints need session cookies, and Expo isn't mentioned. The Expo client does store and send cookies, so it may work. | Unverified (Q12) — prototype before relying on it |
| Passkey plugin ↔ mobile | A community package (`expo-better-auth-passkey`) exists as a native replacement for the passkey client, which suggests the official client doesn't cover native. | To verify (N8). TOTP + backup codes are the safe MVP baseline. |
| E2EE ↔ server-side AI and sync | The server can't read amounts or merchants under true E2EE. | Conflict (Q4) |
| Integer money ↔ JavaScript numbers | Minor units as `bigint`, quantities and prices through a decimal library; never JS floats. | Design rule (TT §12.3) |
| Open source ↔ provider secrets | Aggregator, market-data and AI keys can't live in a public repository; each deployment supplies its own. | Design rule ***(proposed)*** |
| UUIDv7, `NUMERIC(38,18)` ↔ ORM | Check that the chosen ORM and the BetterAuth database adapter support both. | To verify once the ORM is chosen (N10) |

## Monetization

**Model** — owner's decision, 2026-11-15. This is the starting model and can be revisited.

| | |
|---|---|
| **Licensing** | Open source |
| **Price** | Free. Every feature is available to everyone. |
| **Paywall** | None. Nothing is locked, limited or trial-only. |
| **Income** | Optional donations to the developer, to support the project |
| **Collaboration** | Open to outside contributions and upgrades |

**Rules**

1. No feature is gated behind payment.
2. Donations are voluntary and never change what a user can do.
3. No ads and no selling of user data ***(proposed)*** — the trust stance users expect from a finance app (YNAB §2.1).

**Still to decide** ***(proposed list)***

- **License** — which open-source license (N7).
- **Donation channel** — where donations are collected and how they are disclosed (N7).
- **Running costs** (N6) — bank aggregation is priced per connection (Q5), market data may need licensing (Q2), and AI calls cost money per use. A free, donation-funded app needs an answer to who pays. Options: self-hosting with the user's own provider keys, a hosted instance funded by donations, or keeping the cost-heavy features optional.
- **Regulated access** — bank data has to come through a licensed provider, and Q5 asks under whose license Pluthos Core operates. This matters more when anyone can run their own copy.
- **Contribution rules** — contribution guide, code of conduct, and how issues and the roadmap are managed.

**Getting the first users without a marketing budget** ***(proposed, built on mechanics from the research)***

- The public repository — README, roadmap, documentation — is the landing page.
- The pitch against paid tools: free, open source, multi-currency, investments included, Croatian bank coverage.
- Shareable progress images with amounts hidden: net worth, a goal reached, a loan paid off (YNAB §11; TT §10).
- Category templates by life situation for fast onboarding (YNAB §11).
- The habit tracker's short money lessons double as educational content (FS §10; YNAB §11).

**For reference — what comparable apps charge**

| App | Model | Source |
|---|---|---|
| YNAB | Subscription only: US$14.99 a month or US$109 a year; 34-day free trial; free year for students | YNAB §2.2 |
| TickTick | Freemium: free tier with count limits (9 lists, 5 habits…); Premium US$49.99 a year | TT §2.2 |

## UI/UX Design System

**General**

- **Simplicity is the design rule** (FS §1): one glance, one answer; progressive disclosure; automation first; every number explains itself; sensible defaults.
- **Four things for a new user:** Dashboard, Expenses, Budget, Investments. Everything else sits under More or one level deeper.
- **One data set, many views.** Lists, charts, calendar and dashboard widgets are views over the same records. An edit in one view writes the same fields everywhere (TT §3, §6.3).
- **One chart language:** line / area, bar, donut, Sankey, calendar, progress bars and rings, with the same timeframes and tap-to-drill-down everywhere (F-DASH-02).
- **Privacy by design:** Privacy Mode masks amounts on every surface, including widgets and share images (F-SEC-06; TT §16).
- **Honest data:** every price shows its timestamp, every converted amount its FX rate and date (TT §16).
- **Calm, not gamified.** No streaks, badges or animations tied to trading. Alert copy is neutral: "VWCE is 10% below your reference price", not "Buy the dip" (TT §16).
- **Platform parity:** the same features on mobile and web (YNAB §14 item 10).

**Layout**

Navigation sketch *(proposed in FS §2)*:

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

| Area | Contents | Source |
|---|---|---|
| Top bar | Global search / AI bar on every screen; profile menu with the account switcher | FS §2, §9, §13 |
| Tabs | Dashboard · Expenses · Budget · Investments · More | FS §2 |
| Dashboard | Reorderable, hideable widgets; each taps through to its tab; scope toggle when profiles are joined | F-DASH-01 |
| Expenses | Transaction list with a review queue for new imports, a quick-add entry point, filters by category, tag and wallet | FS §5; YNAB §8.1 |
| Budget | Category groups with Assigned · Activity · Available per month, a progress bar per category and a Ready to Assign banner at the top | YNAB §8.1 |
| Investments | Holdings table with value, weight, target and P/L; detail card with price and timestamp, chart, position and lots | TT §14.1 |
| Detail / inspector | The selected item's details and "how is this calculated" | FS §1; YNAB §8.1 |
| Linked data | Marked with a profile badge and shown without edit controls | FS §13 |

Rows sourced from YNAB or TT are reference patterns from the research, not decided layouts. The same holds for the desktop row under Responsive Layout.

**Typography and Coloring**

No typeface, type scale or palette is defined in any source. YNAB's exact tokens were not captured (YNAB §8.3), and the TickTick research only proposes semantic states. The design-system spec has to define them (N9). What the sources do fix is the meaning of color:

| State | Treatment | Source |
|---|---|---|
| Budget category funded and on track | Green | YNAB §8.3 |
| Available = 0, nothing underfunded | Grey | YNAB §8.3 |
| Underfunded, or credit overspending | Yellow | YNAB §8.3 |
| Cash overspending — act now | Red | YNAB §8.3 |
| Ready to Assign above / at / below zero | Green / grey / red banner | YNAB §5.3 |
| Gain / loss | Green / red by default, swappable in settings; always paired with ▲ ▼ and a sign | TT §14.4 |
| Holding out of its allocation band | Amber band bar and ⚠ | TT §14.4 |
| Alert armed / triggered / snoozed / disabled | Outline bell / filled bell with badge / bell with zz / grey | TT §14.4 |
| Stale or delayed price | Grey value with ⓘ "last updated" | TT §14.4 |
| Hidden amounts (Privacy Mode) | `••••`; percentages stay visible | TT §14.4; F-SEC-06 |
| Linked-profile data | Profile badge with its own label / color | FS §13 |

Rules:

- **Never color alone.** Every state also has an icon, a sign or a label (TT §14.4).
- **Light and dark themes** ***(proposed)*** — both reference apps ship several themes (YNAB §8.2; TT §6.3).
- **Tabular figures for money** so that columns of amounts line up ***(proposed)***.
- **Locale-aware formats** for numbers, currency and dates, from the Profile settings (F-SEC-01; TT §13.15).

**Responsive Layout**

| Size | Layout | Source |
|---|---|---|
| Phone | Top search / AI bar, one content column, bottom tab bar, floating quick-add. Detail opens as a pushed screen or bottom sheet. | FS §2; TT §14.2 |
| Tablet | Two panes: list + detail. The tab bar becomes a side rail. | ***(proposed)*** |
| Desktop web | Three panes: navigation sidebar (tabs, wallets with balances), main content (grid, list or charts) and an inspector for the selection. Collapsible sidebar; keyboard shortcuts and a command menu. | YNAB §8.1; TT §6.1, §14.1 |

- The same features are available at every size; only the arrangement changes (YNAB §14 item 10).
- View settings can differ per device (TT §5.6).
- System surfaces: home-screen widgets with amounts hidden by default; no live price ticker on the lock screen (TT §14.2).
- Breakpoint values are not defined in any source — the design-system spec sets them.

**Micro-interactions**

- **Tap any number** to see how it's calculated and which transactions feed it (FS §1).
- **Privacy toggle:** one tap masks every amount (F-SEC-06).
- **Reversible recognition:** in quick add, recognized pieces become chips; tapping a chip turns it back into plain text (TT §5.7).
- **Long-press "+"** to start voice entry (TT §14.2).
- **Inline calculator:** `+ − × /` typed straight into amount fields (YNAB §8.2).
- **Swipe to review:** swipe right to approve an imported transaction, left to skip, with undo (YNAB §8.2).
- **Swipe a budget category** to move money; tap a negative Available to cover overspending (YNAB §5.5, §8.2).
- **Drag writes data:** dragging an item to a new date or column updates the record, with an undo toast (TT §13.7, §14.3).
- **Progress bars and rings** fill as budgets, goals and habits progress; the color follows the state table above (YNAB §5.7).
- **Chart scrubbing:** tap or hover for exact values (F-DASH-02).
- **Scope switch:** This profile · Linked profile · All combined updates every widget in place (F-SEC-08).
- **Quiet celebrations** for process milestones only — a goal funded, a loan paid off — never for a buy or a sell (YNAB §11; TT §16).
- **Keyboard-first web:** a command menu and single-key shortcuts for approve, categorize and split (YNAB §8.2; TT §6.3).

More Information @context/design-system-spec.md

## Open Questions

**Carried over from FS §16**

| # | Question |
|---|---|
| Q1 | Does "wallet" mean an account or a separate space with its own budget? |
| Q2 | What does AI "researching" cover — own finances, markets, or both? |
| Q3 | Which budgeting method is the default, and can methods be mixed? |
| Q4 | End-to-end encryption vs server-side features |
| Q5 | Which aggregator covers the target market's banks (including Croatian banks), at what cost, under whose license? |
| Q6 | Which tax jurisdiction(s) do the tax features target? |
| Q7 | Web and mobile at launch, or mobile first? |
| Q8 | Habit tracker scope: fixed or user-created habits; gamification beyond streaks? |
| Q9 | Crypto: on-chain wallet addresses, exchange APIs, or both? |
| Q10 | Linked profiles — how deep is the read-only view? |
| Q11 | Linked profiles — always two-way, and how many? |
| Q12 | Does BetterAuth multi-session work on the React Native / Expo client? |

**New points raised by this document**

| # | Point | Where |
|---|---|---|
| N1 | "Account" has three meanings across the sources; agree on User / profile, Wallet and sign-in method | Data |
| N2 | One transaction table, or an editable cash register plus an append-only investment ledger | Data |
| N3 | Savings goals and sinking funds as categories with targets, or as their own entity | Data |
| N4 | Phasing conflicts between FS §15 and TT §17: rebalancing, calendar, habits vs routines | Features |
| N5 | Research proposals without a feature ID need a yes or no | Features |
| N6 | Who pays for bank aggregation, market data and AI under a free, donation-funded model | Monetization |
| N7 | Open-source license and donation channel | Monetization |
| N8 | Passkeys on native mobile need a check, alongside Q12 | Tech Stack |
| N9 | Typography, palette and breakpoints are undefined | UI/UX Design System |
| N10 | Backend framework, ORM, hosting, market-data and AI providers are not chosen | Tech Stack |

## Sources

- **FS** — `context/feature-spec.md`, Draft v0.3 (2026-11-15)
- **YNAB** — `context/research/ynab-app-research-spec.md` (research dated 2026-11-04)
- **TT** — `context/research/ticktick-app-research-spec.md` (research dated 2026-11-05)
- Project description — "All in one Investment, Budgeting and Expense Tracking Information System with AI features. React Native - Mobile app and web"
- Owner's decision on monetization, 2026-11-15
- BetterAuth documentation, checked 2026-11-15: [Expo integration](https://better-auth.com/docs/integrations/expo) · [Multi-session plugin](https://better-auth.com/docs/plugins/multi-session) · [expo-better-auth-passkey](https://github.com/kevcube/expo-better-auth-passkey) (community package)
