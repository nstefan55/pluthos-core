# Pluthos Core — Project Overview

All-in-one personal finance OS — expenses, budgeting, investments, net worth and AI — as a React Native mobile app and a web app.

| | |
|---|---|
| **Status** | Draft v0.1 — to be refined |
| **Owner** | Nikola Štefančić |
| **Date** | 2026-11-15 |
| **Built from** | `project-spec.md` Draft v0.1 (2026-11-15) |
| **Role** | The short version of the project: what Pluthos Core is, who it is for, what it contains, how it is planned to be built and what is still undecided. The project spec holds the detail and the sources. |

**How to read this document**

- Feature IDs (`F-<AREA>-<NN>`) are the ones used in the feature spec and the project spec.
- `Q1`–`Q12` and `N1`–`N10` are the open points listed in the project spec.
- Four status words are used throughout:
  - **Decided** — stated by the owner, the project description or the feature spec.
  - **Research** — recommended by the YNAB or TickTick research. A design proposal, not a decision.
  - ***(proposed)*** — added by the feature spec or the project spec to fill a gap.
  - **Open** — no choice made yet.
- Phases — **MVP / V1 / Later** — are suggested slots, not decisions.

## 1. At a glance

| | |
|---|---|
| **What it is** | One app for the whole money loop: track spending, plan with a budget, grow investments, see net worth and ask questions in plain language |
| **Questions it answers** | "Am I okay this month?" and "Am I getting wealthier?" |
| **Who it is for** | Individuals who both budget and invest. EU first, with Croatia as the home market *(partly inferred)* |
| **Platforms** | React Native mobile app and a web app on a shared codebase. Both at launch, or mobile first — Q7 |
| **Size** | 46 features in 12 modules — 26 start in the MVP, 8 in V1, 12 later |
| **Business model** | Free and open source. No paywall. Optional donations. |
| **Design rule** | Simplicity: a new user sees Dashboard, Expenses, Budget and Investments — nothing more |
| **Authentication** | BetterAuth, with separate personal and work accounts that can be joined read-only |
| **Stage** | Planning. Feature spec Draft v0.3 and project spec Draft v0.1. The MVP, database and design-system specs come next. |

## 2. The problem

People who both budget and invest end up running several tools — a budgeting app, a broker app or portfolio tracker, a spreadsheet for net worth. None of them answers the two questions that matter: "Am I okay this month?" and "Am I getting wealthier?"

The research on YNAB, the strongest budgeting product, shows where today's tools fall short:

- **One currency per plan**, with no conversion.
- **Investments and loans are balances only** — no holdings, prices or performance.
- **EU bank sync covers 18 countries**, and Croatia isn't one of them.
- **No AI** that works on the user's own data.
- **Features split** between web-only and mobile-only.
- **Paid subscription only** — US$14.99 a month or US$109 a year.

## 3. The core idea

One app covers the whole money loop, with simplicity as a design rule.

| Step | Modules | What the user gets |
|---|---|---|
| **Track** | Wallets, connections, expenses | Cash flow captured accurately with minimal manual work |
| **Plan** | Budget | Active control instead of passive tracking: budgets, bills, goals, Safe-to-Spend |
| **Grow** | Investments | Holdings, true performance, dividends and allocation — daily cash flow connected to long-term wealth |
| **See** | Dashboard, net worth, forecasts | One picture, from this month's spending to financial independence |
| **Ask** | AI & search | Natural-language questions over the user's own data |

**Mission** ***(proposed)*** — give one person a clear and honest picture of their money, from today's spending to long-term wealth, in one simple app.

**Vision** ***(proposed)*** — a free, open-source finance OS that anyone can use, inspect and improve, where automation does the bookkeeping and the user makes the decisions.

**Simplicity principles** *(proposed in the feature spec)*

1. **One glance, one answer.** The dashboard answers both questions without a single tap.
2. **Progressive disclosure.** Power features (tax lots, ETF X-Ray, Monte Carlo, API) are opt-in or one level deeper.
3. **Automation first, manual second.** Sync and AI do the data entry; manual entry is fast when it's needed.
4. **Every number explains itself.** Tap any figure to see how it's calculated and which transactions feed it.
5. **Sensible defaults.** One default budgeting method, one base currency, pre-built categories — all changeable later.

**What it is not**

- **Not a broker.** No order execution; bank and broker connections are read-only.
- **Not an adviser.** Alerts, views and AI output are informational. In the EU, personalized investment recommendations are a regulated service.
- **Not a trading game.** Nothing rewards trading frequency or raw returns; only process — contributing, reviewing — is rewarded.

## 4. What sets it apart

| Differentiator | In short |
|---|---|
| Multi-currency from day one | A currency per wallet, native amounts kept, totals in a base currency |
| Real investments next to the budget | Holdings, prices, TWR / MWR, dividends and allocation — not just a balance |
| AI on the user's own data | Categorization, anomaly detection and plain-language questions, with consent |
| Bank coverage for the home market | Croatian banks, which YNAB's EU sync doesn't reach — to verify (Q5) |
| Same features on mobile and web | A shared codebase avoids a web-only / mobile-only split |
| Personal and work kept apart, viewable together | Separate accounts that can be joined read-only |
| Free and open source | No paywall; open to contributions |

## 5. Users

**Ideal customer** ***(proposed)*** — a salaried or self-employed person in the EU with a couple of bank accounts and cards, a broker or crypto account, possibly income or holdings in more than one currency, who is comfortable with apps and wants one picture instead of several tools.

| # | User | What they want | Phase |
|---|---|---|---|
| 1 | Everyday budgeter | Know what's safe to spend; no surprises from bills and subscriptions | MVP |
| 2 | Long-term investor | Holdings, real performance, dividends and allocation next to cash flow | MVP → V1 |
| 3 | One person with personal and work finances | Keep them apart, but see combined totals | MVP |
| 4 | Partners and households | A joint view of shared bills while personal spending stays private | V1 → Later |
| 5 | Advisor or accountant | Read-only access and clean exports | Later (CSV export in MVP) |
| 6 | Power users, developers, contributors | Automate and extend through the API, webhooks and MCP; contribute to the code | Later |

- Group 3 is the only one the feature spec describes explicitly. The others are implied by the feature list *(grouping proposed)*.
- **Not the target** *(inferred)* — active traders who want order execution or trading signals, and businesses that need accounting or invoicing.
- **Market fit is a hypothesis.** People pay US$109 a year for YNAB, and a community extension adds about 95 features to it, several of which are core Pluthos Core features. No user interviews, surveys or usage data exist for Pluthos Core yet.

## 6. Scope — modules and phases

A feature is listed under the phase where its first slice ships. Many features continue into the next phase.

| # | Module | IDs | In the MVP | After the MVP |
|---|---|---|---|---|
| 1 | Dashboard & charts | `F-DASH-01–02` | Home dashboard with reorderable widgets; line, bar, donut and progress charts | Sankey and calendar charts (V1) |
| 2 | Accounts, wallets & connections | `F-ACC-01–04` | Wallets, each with its own currency; bank sync through one aggregator; connections manager; multi-currency engine | Broker sync (V1) |
| 3 | Expense tracking | `F-EXP-01–04` | Rules and merchant cleaning; manual, natural-language and CSV entry; splits and tags; subscriptions list | AI categorization, receipt OCR, PDF import (V1) |
| 4 | Budgeting & cash flow | `F-BUD-01–04` | One default budgeting method; sinking funds and savings goals; Safe-to-Spend | The other budgeting methods; subscription & bill radar (V1) |
| 5 | Investments & portfolio | `F-INV-01–05` | Manual holdings with live prices; asset allocation | Synced holdings, TWR / MWR, dividend tracker (V1); ETF X-Ray, rebalancing calculator (Later) |
| 6 | Net worth, forecasting & analytics | `F-NW-01–04` | Net worth over time | Cash-flow Sankey, debt payoff planner (V1); FIRE & retirement simulator (Later) |
| 7 | AI & search | `F-AI-01–04` | Global search bar | Conversational assistant, anomaly detection (V1); AI research (Later, after Q2) |
| 8 | Financial-literacy habit tracker | `F-HAB-01` | Mini habit tracker: one dashboard widget and one screen | — |
| 9 | Collaboration | `F-COL-01–03` | — | Shared household spaces (V1); expense splitting, read-only advisor access (Later) |
| 10 | Tax & reporting | `F-TAX-01–03` | CSV export | Excel and PDF export (V1); tax-lot tracking, tax-harvesting alerts (Later) |
| 11 | Profile, authentication, multi-user & security | `F-SEC-01–08` | Profile; sign-in with MFA; biometric lock on mobile; read-only bank tokens; Privacy Mode; multi-user accounts; linked profiles with a combined dashboard and net worth | Linked profiles across all analytics and the AI assistant (V1); end-to-end encryption (Later, after Q4) |
| 12 | Developer & extensibility | `F-DEV-01–04` | — | Webhooks, REST API, MCP integration, Google Sheets / Notion sync (Later) |

| | MVP | V1 | Later | Total |
|---|---|---|---|---|
| Features that start in the phase | 26 | 8 | 12 | 46 |

- **The MVP is large.** The feature spec already notes this and expects the MVP spec to cut it further.
- **Research proposals without a feature ID (N5).** The research recommends 21 further mechanics that the feature spec doesn't list yet. Thirteen come from the TickTick research and cover investments, such as planned actions, a financial calendar, routines and condition alerts. Eight come from the YNAB research and cover budgeting and transactions, such as reconciliation, scheduled transactions, auto-assign and an approve / match queue. Each needs a yes or no.
- **Phasing conflicts (N4).** Rebalancing and the calendar are slotted later in the feature spec than in the TickTick research, and the habit tracker and the research's routines are the same model.

## 7. How the core works

These mechanics carry the product. The ones marked Research are proposals until confirmed. The project spec gives the full logic for each.

- **Wallets.** Every place the user keeps money is a wallet with its own currency: bank account, credit card, cash, savings, brokerage, crypto, loan or manual asset. Cash and credit wallets are part of the budget; loans and tracking assets sit outside it and only feed net worth *(Research)*. The exact meaning of "wallet" is open — Q1.
- **Multi-currency.** A transaction keeps its native amount and currency, the FX rate used and the base-currency amount. Totals are shown in the user's base currency.
- **Getting data in.** Read-only bank sync through one aggregator, file import as the fallback, and fast manual or natural-language entry. Imports are de-duplicated, renamed by rules, matched to manual entries, auto-categorized and put in a review queue *(Research)*. User rules override the AI.
- **Budget engine.** Three methods are planned: zero-based, category / envelope limits and percentage rules. Which one is the default is open — Q3. The zero-based engine is the one specified in detail *(Research)*: per category and month, `Available = CarryIn + Assigned + Activity`, and Ready to Assign is the money that has no job yet. Every assignment and move is logged, which powers undo and AI explanations.
- **Safe-to-Spend.** The discretionary money left right now, optionally per day until payday *(formula proposed in the feature spec)*:

```
Safe-to-Spend = available cash
              − fixed bills due before next income
              − subscriptions due before next income
              − planned savings & investment contributions
              − sinking-fund contributions due
```

- **Investments.** Investment transactions go into an append-only ledger; corrections are new rows. Lots and positions are derived on the server, FIFO by default. Performance is shown two ways: TWR measures the investments, MWR measures the investor's timing *(Research)*.
- **Net worth.** Assets minus liabilities, with history built from month-end wallet balances.
- **AI.** The engine computes and the model explains: the language model never calculates balances or performance itself, it calls tools that return engine-computed numbers. Explicit consent comes before any financial data is sent to a model. Output is informational only — no trades and no personalized investment recommendations *(Research)*.
- **Linked profiles.** One person can hold separate accounts, for example personal and work, each a full BetterAuth user. Two accounts can be joined: two-way, read-only, confirmed by signing in as the other account, and enforced on the server for every query. Either side can unjoin at any time. Bank and broker connections, tokens, security settings, API keys and webhooks are never shared.
- **Habits.** A mini tracker that builds financial literacy. Habits complete themselves from in-app actions, and only process is rewarded, never trading or returns.
- **Honest data.** Every price shows its timestamp, and every converted amount shows its FX rate and date *(Research)*.

## 8. Data and technology

### Data model in brief *(consolidation proposed)*

| Group | Entities |
|---|---|
| Identity & access | User · auth data (managed by BetterAuth) · ProfileLink · SecurityEvent |
| Wallets & connections | Wallet · WalletGroup · Connection · FxRate · BalanceSnapshot |
| Transactions | Transaction · TransactionSplit · Merchant · Rule · Tag · Recurring |
| Budgeting | CategoryGroup · Category · CategoryMonth · MoneyMove |
| Investments | Portfolio · Instrument · LedgerTxn · Lot · Price · MarketEvent · TargetAllocation |
| Habits | Habit · HabitCheckin |

Conventions:

- **Ownership.** Every record belongs to exactly one user. A linked profile gets read access through a server-side check; nothing is copied.
- **Money.** Cash amounts are integer minor units plus an ISO 4217 currency, never floats. Quantities and prices are decimals, for fractional shares and crypto.
- **Derived data.** Balances, Available, positions, lots and performance are computed, never entered.
- **Sync.** UUIDv7 IDs, an `etag` per row and soft deletes.
- **Time.** UTC instants with an IANA time zone for timed items; integer `yyyyMMdd` stamps for date-only data; RFC 5545 `RRULE` strings for recurrence.

Still open in the model: what "account" is called (N1), one transaction table or two (N2), goals as categories or their own entity (N3), plus Q1, Q4 and Q10. The project spec has the entity-relationship diagram and the attributes; the database spec will hold the full schema.

### Tech stack

| Layer | Choice | Status |
|---|---|---|
| Mobile app | React Native (the spec assumes an Expo client) | Decided |
| Web app | Web target sharing the React Native codebase | Direction decided; build approach open (Q7) |
| Authentication | BetterAuth with the two-factor, passkey and multi-session plugins; join / unjoin is a custom layer on top | Decided |
| Extensibility | REST API, webhooks, MCP server, Google Sheets, Notion — Later phase | Decided |
| Source control | Public repository, open to contributions | Decided |
| Language | TypeScript end to end, with one domain package shared by mobile, web and server | Research |
| Database | PostgreSQL | Research |
| API & sync | Checkpoint-based sync with batch writes; offline-first clients with a local store and optimistic writes | Research |
| Testing | Automated tests on engine invariants: cash balance, rollover, overspending | Research |
| Bank & broker data | One licensed aggregator for the MVP — candidates Plaid, Tink, Salt Edge, GoCardless | Open (Q5) |
| Market data and FX rates | Providers not chosen | Open |
| AI | LLM with tool calling, OCR for receipts, speech-to-text for voice — providers not chosen | Open |
| Notifications | Push and email | Open |
| Encryption | In transit and at rest; field-level for sensitive fields; end-to-end encryption as a later opt-in | Open (Q4) |
| Backend framework, ORM, hosting, CI/CD | Not named in any source; they belong to the System Architecture and DevOps documents | Open (N10) |

Compatibility findings from the project spec (BetterAuth documentation checked 2026-11-15):

- **BetterAuth on Expo** — compatible through the official Expo integration. Pin the Expo SDK to the version its guide supports.
- **Multi-session on mobile** — unverified (Q12). Prototype it before relying on the account switcher.
- **Passkeys on native mobile** — to verify (N8). TOTP and backup codes are the safe MVP baseline.
- **End-to-end encryption** — conflicts with server-side AI, sync processing, webhooks and the API (Q4).
- **Provider keys** — aggregator, market-data and AI keys can't live in a public repository; each deployment supplies its own ***(proposed)***.

## 9. Business model

Owner's decision, 2026-11-15. This is the starting model and can be revisited.

| | |
|---|---|
| **Licensing** | Open source |
| **Price** | Free. Every feature is available to everyone. |
| **Paywall** | None. Nothing is locked, limited or trial-only. |
| **Income** | Optional donations to the developer |
| **Collaboration** | Open to outside contributions and upgrades |

- **Rules.** No feature is gated behind payment. Donations never change what a user can do. No ads and no selling of user data ***(proposed)***.
- **Still to decide.** The open-source license and the donation channel (N7); who pays for bank aggregation, market data and AI calls (N6); under whose license bank data is accessed (Q5); contribution rules.
- **First users without a marketing budget** ***(proposed)***. The public repository is the landing page. The pitch against paid tools: free, open source, multi-currency, investments included, Croatian bank coverage.
- **For reference.** YNAB is subscription-only at US$109 a year; TickTick Premium is US$49.99 a year.

## 10. Design direction

- **Navigation** *(sketch proposed in the feature spec)*. A global search / AI bar and the profile menu on top of every screen. Five tabs: Dashboard · Expenses · Budget · Investments · More. Net worth & planning, habits, reports, household and settings sit under More.
- **One data set, many views.** Lists, charts, calendar and dashboard widgets are views over the same records.
- **Every number explains itself.** Tap a figure to see how it's calculated and which transactions feed it.
- **Privacy Mode.** One tap masks amounts on every surface, including widgets and share images.
- **Calm, not gamified.** No streaks, badges or animations tied to trading. Quiet celebrations for process milestones only, such as a goal funded or a loan paid off.
- **Color has a fixed meaning.** In the budget, green is funded and on track, grey is nothing left and nothing underfunded, yellow is underfunded or credit overspending, red is cash overspending. Gains and losses are green and red by default, always with ▲ ▼ and a sign. No state is shown by color alone.
- **Responsive.** Phone: one column, bottom tab bar, floating quick-add. Tablet: list and detail side by side ***(proposed)***. Desktop web: sidebar, main content and an inspector, with keyboard shortcuts and a command menu *(Research)*. The same features at every size.
- **Not defined yet (N9).** Typeface, type scale, palette and breakpoints. The design-system spec sets them.

## 11. Open decisions and risks

**The 22 open points, by theme** *(grouping proposed)*

| Theme | Points |
|---|---|
| Product scope | Q1 what "wallet" means · Q2 what AI research covers · Q3 default budgeting method · Q6 tax jurisdiction · Q8 habit-tracker scope · Q9 crypto connection model · N4 phasing conflicts · N5 yes or no on the research proposals |
| Data model | Q4 end-to-end encryption vs server-side features · Q10 depth of the linked-profile view · Q11 linked profiles: always two-way, and how many · N1 naming of "account" · N2 one transaction table or two · N3 goals as categories or their own entity |
| Platform & tech | Q5 bank aggregator: coverage, cost, license · Q7 web and mobile at launch, or mobile first · Q12 BetterAuth multi-session on Expo · N8 passkeys on native mobile · N10 backend framework, ORM, hosting, market-data and AI providers |
| Business | N6 who pays the running costs · N7 license and donation channel |
| Design | N9 typography, palette, breakpoints |

Nine of the twelve feature-spec questions sit on features slotted for the MVP (Q1, Q3, Q5, Q8, Q9, Q10, Q11, Q12) or on the launch itself (Q7). Q2, Q4 and Q6 sit on Later features, though Q4 also changes the data model.

**Risks** *(grouping proposed)*

| Risk | Current answer |
|---|---|
| Breadth over depth — all-in-one products tend to be lighter in each area than a dedicated app | Simplicity as a design rule; phased rollout |
| MVP size — 26 of 46 features start in it | The MVP spec is expected to cut it further |
| Demand is unproven — no interviews, surveys or usage data | Validation still to do |
| Running costs without revenue — bank aggregation per connection, market data, AI calls | Open (N6). Options: self-hosting with the user's own provider keys, a donation-funded hosted instance, or keeping cost-heavy features optional |
| Bank access — needs a licensed provider; Croatian coverage is unverified | Open (Q5). File import is the fallback for unsupported institutions |
| Regulation — personalized investment recommendations are a regulated service in the EU | AI and alerts stay informational; no order execution |
| Authentication on mobile — multi-session and passkeys are unverified on Expo | Prototype first (Q12, N8); TOTP and backup codes as the baseline |
| End-to-end encryption conflicts with server-side AI and sync | Open (Q4); planned as a later opt-in |

## 12. Next steps *(order proposed)*

1. **Answer the open questions that sit on MVP features** — Q1, Q3, Q5, Q7, Q8, Q9, Q10, Q11, Q12 — and settle N1–N3 for the data model.
2. **Write the MVP spec** and cut the 26 MVP features further.
3. **Write the database spec** with the full schema.
4. **Write the design-system spec**: typography, palette, breakpoints (N9).
5. **Choose the rest of the stack** in the System Architecture and DevOps documents: backend framework, ORM, hosting, CI/CD, providers (N10).
6. **Prototype the two auth unknowns**: multi-session and passkeys on Expo (Q12, N8).
7. **Pick the license and donation channel, and decide who pays the running costs** (N6, N7).
8. **Validate demand** with real users.

## Sources

- `project-spec.md` — Pluthos Core Project Specifications, Draft v0.1 (2026-11-15). It is built from the feature spec Draft v0.3, the YNAB research (2026-11-04), the TickTick research (2026-11-05), the project description, the owner's monetization decision (2026-11-15) and the BetterAuth documentation (checked 2026-11-15).
