# YNAB — App Research Spec (Reverse-Engineering Report)

| | |
|---|---|
| **Target** | YNAB ("You Need A Budget") — web app (app.ynab.com), iOS, Android, public API — https://www.ynab.com/ |
| **Prepared for** | Pluthos Core (All-in-One Life / Net Worth / Investment / Expense OS) — competitor research |
| **Date of research** | 2026-11-04 |
| **Method** | REA `reverse-engineer-anything` workflow (question checklist → evidence per question → findings ledger → residual unknowns) |
| **Scope** | Features, UI/IA, budgeting engine logic, data model, sync/API, growth mechanics |

---

## How to read this document

Every finding carries a **confidence tag** and a **source ID** (see §15 Sources).

| Tag | Meaning |
|---|---|
| **OBS** | Observed in a shipped/public artifact (YNAB's official OpenAPI spec, or source code of a tool that hooks into the running YNAB web app). |
| **DOC** | Stated in YNAB's official help center, release notes, or marketing pages. |
| **INF** | Inference drawn from OBS/DOC evidence. Treat as a hypothesis. |
| **UNK** | Unknown — not established by available evidence (see §13). |

**Evidence limits.** No authenticated runtime session was observed: the analysis sandbox cannot reach ynab.com, and creating an account or signing in on the user's behalf is out of scope. Static evidence came from (a) YNAB's official API spec v1.88.0 in `ynab/ynab-sdk-js` and (b) the open-source *Toolkit for YNAB* browser extension, whose type definitions describe the YNAB web app's internals. Behavioral rules come from YNAB's own documentation. Nothing here claims observed execution.

---

## 0. Executive summary

1. **YNAB is a zero-based envelope budgeting engine wrapped in a habit/education product.** Every unit of on-plan cash must be assigned to a category ("Ready to Assign" → 0). Spending decisions are made against category *Available*, never against account balances. **DOC** [D1][D2]
2. **"Budget" is now "Plan".** The API renamed `/budgets` → `/plans` (v1.78–1.79), the UI nav says "Plan", and power users install an extension feature to rename it back. **OBS** [A1][A2][D30]
3. **The core state is per *category × month*:** `Assigned`, `Activity`, `Available`. Positive Available rolls over; negative Available resets to 0 at month end, with **cash overspending** reducing next month's Ready to Assign and **credit overspending** becoming credit card debt. **DOC** [D3][D4]
4. **Credit cards are modelled via an auto-created "Credit Card Payment" category per card.** Funded card purchases move money from the spending category into that payment category automatically; payments are transfers. **DOC** [D6][D7]
5. **Targets are a rich scheduling system stored as fields on the category** (`goal_type`, cadence 0–14, due day, "Set aside" vs "Refill", snooze). They drive *Underfunded*, *Auto-Assign*, progress bars, and "Cost to Be Me". **OBS** [A1] + **DOC** [D8–D12]
6. **Every money move between categories is an auditable entity** (`MoneyMovement` with `from_category_id`, `to_category_id`, `performed_by_user_id`) — new in the API. **OBS** [A1]
7. **Sync is delta-based** (`server_knowledge` / `last_knowledge_of_server`), amounts are **integer milliunits**, deletes are soft (`deleted` / internal `isTombstone`). The web app is an **Ember.js** client holding a local entity store with batched change sets. **OBS** [A1][A2] / **INF**
8. **Weak spots relevant to Pluthos Core:** single currency per plan; investments/loans are tracking-only (no holdings, no performance); EU bank sync covers 18 countries only; YNAB's ChatGPT app is content-only (no access to user data); some reports are web-only. **DOC** [D24][D5][D25][D26][D18][D31]

---

## 1. Investigation checklist (final status)

| # | Question | Status | Key evidence |
|---|---|---|---|
| Q1 | What is YNAB, who is it for, how is it priced and distributed? | Answered | D13, D14, D15, D28 |
| Q2 | What is the method/philosophy the logic encodes? | Answered | D16, D1 |
| Q3 | What are the domain entities and their fields? | Answered | A1 (+ A2 internals) |
| Q4 | How do Ready to Assign / Assigned / Activity / Available compute, and what happens at month rollover? | Answered (formula reconstructed) | D2, D3, A1 |
| Q5 | How does overspending work (cash vs credit)? | Answered | D3, D4 |
| Q6 | How are credit cards modelled? | Answered (exact per-transaction allocation partly INF) | D6, D7, D27, A2 |
| Q7 | How do targets, Underfunded, Auto-Assign, progress bars work? | Answered (exact Underfunded arithmetic UNK) | A1, D8–D12, D40 |
| Q8 | Accounts, transactions, transfers, splits, scheduled, reconcile | Answered | A1, D5, D17, D22, D25, D44, D45, D50 |
| Q9 | Import pipeline (direct import, matching, rename rules, auto-categorization) | Answered | D19, D20, D21, D26, D29, D30 |
| Q10 | Reports (Reflect) | Answered | D31–D34 |
| Q11 | UI information architecture, screens, states, interactions | Answered (pixel-level design tokens UNK) | D2, D9, D11, D35–D38, A2 |
| Q12 | Front-end/sync architecture | Partially answered | A1, A2 |
| Q13 | Integrations, API, AI | Answered | A1, D39, D18 |
| Q14 | Growth & monetization mechanics | Answered | D13, D14, D23, D30 |
| Q15 | Age of Money exact algorithm | Partially answered | D34 |

---

## 2. Product overview

### 2.1 Positioning
- **Promise:** "get good at money" — framed as a learnable skill, not a character flaw. Claims: average user saves $600 in month one and $6,000 in year one (survey-based). **DOC** [D13]
- **Pain points it targets** (selectable on the homepage): feeling organized, less money stress, fewer arguments with a partner, paying off and staying out of debt, saving without feeling restricted, having next month's money saved, confidence with irregular income. **DOC** [D13]
- **Trust stance:** no ads, no third-party product pushes, does not sell data, revenue only from subscriptions; bank-grade encryption and 2-step verification. **DOC** [D14][D15]

### 2.2 Pricing & plans (as of Nov 2026)
| Item | Value | Tag |
|---|---|---|
| Monthly | $14.99 USD / month (+ tax) | DOC [D14] |
| Annual | $109 USD / year (≈ $9.08/mo) | DOC [D14] |
| Trial | 34 days, no card required when signing up directly; reminder email one week before end | DOC [D14] |
| Referred friends | 6-week trial (since Sep 2026); referrer gets a free month | DOC [D30] |
| Gifts | Themed gift subscriptions; giver earns 3 free months when redeemed | DOC [D30] |
| Students | Free 365 days with proof of enrolment | DOC [D14] |
| YNAB 4 upgraders | 10% lifetime discount on annual | DOC [D14] |
| Subscription sharing | **YNAB Together** — 1 manager + up to 5 members on one subscription | DOC [D23] |
| Currency | Priced only in USD | DOC [D14] |

### 2.3 Platforms
| Platform | Notes | Tag |
|---|---|---|
| Web | Desktop browsers only (not mobile browsers); installable as a browser app; offline use claimed on features page | DOC [D15][D28] |
| iOS | Also the supported path on iPad; TestFlight beta; widgets, Siri, Shortcuts, Spotlight (iOS 26 integration), custom app icons, Face ID/app lock, "Your Plan, Unfolded" layout for the iPhone foldable (Oct 2026) | DOC [D28][D30][D35][D41] |
| Android | Android 11+; Play Store beta; widgets | DOC [D28] |
| API | Public REST API v1 (`api.ynab.com/v1`) with personal tokens & OAuth | OBS [A1], DOC [D39] |
| ChatGPT | "@ynab" app inside ChatGPT — curated content + debt calculator only; no access to the user's plan | DOC [D18] |

### 2.4 Terminology shift: Budget → Plan
| Evidence | Tag |
|---|---|
| API v1.78.0 renamed `budget_id` → `plan_id`; v1.79.0 renamed `/budgets/...` → `/plans/...` and response keys (`budgets`→`plans`, `default_budget`→`default_plan`). Old paths still work but are undocumented. | DOC [D39] |
| Spec v1.88.0 exposes only `/plans/...` paths. | OBS [A1] |
| Toolkit for YNAB ships a feature "Reword 'Plan' to 'Budget'" that rewrites the nav label `.navlink-budget .navlink-label` from "Plan" back to "Budget". | OBS [A2] `src/extension/features/general/reword-plan-to-budget/` |
| Field names still carry the old vocabulary: `budgeted` (= Assigned), `to_be_budgeted` (= Ready to Assign), internal `budgetVersionId`. | OBS [A1][A2] |

**Vocabulary map (UI ↔ API ↔ web-app internals)**

| UI term | API | Web-app internal (Toolkit types) |
|---|---|---|
| Plan | `plan` (`plan_id`) | `budgetVersionId`, route `budget.index` |
| Category Group | `category_group` | `MasterCategory` |
| Category | `category` | `SubCategory` |
| Assigned | `budgeted` | — |
| Activity | `activity` | — |
| Available | `balance` | — |
| Ready to Assign | `to_be_budgeted` (month); category "Inflow: Ready to Assign" | `Category/__ImmediateIncome__` |
| Target | `goal_*` fields | `goalTargetAmount`, `SubCategoryGoalType` |
| Deleted | `deleted: true` | `isTombstone` |
| Cleared state | `cleared` / `uncleared` / `reconciled` | `Cleared` / `Uncleared` / `Reconciled` |

---

## 3. Methodology (the "why" behind the logic)

### 3.1 Current framing: "What's your money for?"
YNAB's method page now presents **five purposes** for money **DOC** [D16]:

| Purpose | Meaning | Maps to classic YNAB rule (INF) |
|---|---|---|
| **For Now** | Decide what money must do before the next paycheck | Rule 1 — Give Every Dollar a Job |
| **For Later** | Set aside monthly for irregular/large expenses | Rule 2 — Embrace Your True Expenses |
| **For Ease** | Fund next month's bills in advance ("get a month ahead") | Rule 4 — Age Your Money |
| **For You** | Fund the life you want (goals, wishes) | (new emphasis) |
| **For Change** | Re-prioritise whenever life changes | Rule 3 — Roll With the Punches |

The help glossary still refers to "Rule Three" for covering credit overspending, so the classic Four Rules remain embedded in support content. **DOC** [D1]

### 3.2 Concepts the engine enforces
- **Zero-based planning:** add money to one category ⇒ take it from another. **DOC** [D1]
- **Envelope system, digitised:** categories are envelopes of assigned money. **DOC** [D1]
- **Whack-a-Mole:** moving money between categories to cover overspending is explicitly encouraged. **DOC** [D1]
- **Only plan with money you have:** forecasting with expected income is discouraged; "Cost to Be Me" compares targets to *expected* income without assigning it. **DOC** [D1][D12]
- **Get a month ahead:** assigning to future months is first-class (Assigned in Future). **DOC** [D2]
- **Wish Farm:** special groups funding up to three prioritised one-time purchases (small/medium/large). **DOC** [D1]
- **Credit-to-cash roadmap, getting out of the float:** guided content for moving off credit dependency. **DOC** [D1][D41]

---

## 4. Domain model

### 4.1 Entity-relationship diagram (from API v1.88.0, OBS [A1])

```mermaid
erDiagram
    USER ||--o{ PLAN : "owns / shared via YNAB Together"
    PLAN ||--|| PLAN_SETTINGS : has
    PLAN ||--o{ ACCOUNT : contains
    PLAN ||--o{ PAYEE : contains
    PAYEE ||--o{ PAYEE_LOCATION : "geo payees"
    PLAN ||--o{ CATEGORY_GROUP : contains
    CATEGORY_GROUP ||--o{ CATEGORY : contains
    PLAN ||--o{ MONTH : "plan months"
    MONTH ||--o{ MONTH_CATEGORY : "per-month category amounts"
    CATEGORY ||--o{ MONTH_CATEGORY : "assigned/activity/available per month"
    ACCOUNT ||--o{ TRANSACTION : register
    TRANSACTION ||--o{ SUBTRANSACTION : "split lines"
    TRANSACTION }o--o| CATEGORY : categorized
    TRANSACTION }o--o| PAYEE : payee
    TRANSACTION |o--o| TRANSACTION : "transfer / matched counterpart"
    ACCOUNT ||--o{ SCHEDULED_TRANSACTION : "repeating"
    SCHEDULED_TRANSACTION ||--o{ SCHEDULED_SUBTRANSACTION : "split lines"
    PLAN ||--o{ MONEY_MOVEMENT_GROUP : "money moves"
    MONEY_MOVEMENT_GROUP ||--o{ MONEY_MOVEMENT : contains
    MONEY_MOVEMENT }o--o| CATEGORY : "from / to"
    ACCOUNT ||--o| PAYEE : "transfer payee"
```

### 4.2 Entities and key fields (OBS [A1])

**Plan** — `id`, `name`, `last_modified_on`, `first_month`, `last_month`, `date_format`, `currency_format`. `GET /plans/{id}` returns a full export: accounts, payees, payee_locations, category_groups, categories, months, transactions, subtransactions, scheduled_transactions, scheduled_subtransactions. Special IDs: `last-used`, `default`.

**CurrencyFormat** — `iso_code`, `example_format`, `decimal_digits`, `decimal_separator`, `symbol_first`, `group_separator`, `currency_symbol`, `display_symbol`. One per plan.

**Account**
| Field | Notes |
|---|---|
| `type` | `checking, savings, cash, creditCard, lineOfCredit, otherAsset, otherLiability, mortgage, autoLoan, studentLoan, personalLoan, medicalDebt, otherDebt` (13). API can only *create* `checking, savings, cash, creditCard, otherAsset, otherLiability`. |
| `on_budget`, `closed`, `note` | on_budget = included in the plan |
| `balance`, `cleared_balance`, `uncleared_balance` | milliunits; balance = working balance |
| `transfer_payee_id` | the payee used to transfer into this account |
| `direct_import_linked`, `direct_import_in_error` | bank-link state |
| `last_reconciled_at` | |
| `debt_interest_rates`, `debt_minimum_payments`, `debt_escrow_amounts` | `LoanAccountPeriodicValue` = map of key → int64 (keys are period dates — **INF**) |
| `deleted` | soft delete, only in delta responses |

**CategoryGroup** — `id`, `name`, `hidden`, `internal`, `deleted`.

**Category** (also returned per month with month-specific amounts)
| Field | Notes |
|---|---|
| `category_group_id`, `name`, `hidden`, `internal`, `note` | |
| `budgeted` | **Assigned** this month (milliunits) |
| `activity` | **Activity** this month |
| `balance` | **Available** |
| `goal_type` | `TB` Target Category Balance · `TBD` Target Balance by Date · `MF` Monthly Funding · `NEED` Plan Your Spending · `DEBT` |
| `goal_needs_whole_amount` | NEED only: `true` = "Set aside another…" · `false` = "Refill up to…" |
| `goal_cadence` (0–14) + `goal_cadence_frequency` | 0 None, 1 Monthly, 2 Weekly, 13 Yearly repeat every `cadence × frequency`; 3–12 = every 2–11 months, 14 = every 2 years (frequency ignored) |
| `goal_day` | weekly: 0=Sun…6=Sat; otherwise day-of-month 1–31, null = last day |
| `goal_target`, `goal_target_date`, `goal_creation_month` | |
| Derived: `goal_percentage_complete`, `goal_months_to_budget`, `goal_under_funded`, `goal_overall_funded`, `goal_overall_left` | server-computed |
| `goal_snoozed_at` | snooze timestamp |
| `*_formatted`, `*_currency` | display helpers (since v1.82) |

**Month** — `month`, `note`, `income` (inflows to Ready to Assign), `budgeted` (total assigned), `activity` (all other transactions), `to_be_budgeted` (Ready to Assign), `age_of_money`, `categories[]`.

**Payee** — `id`, `name`, `transfer_account_id` (non-null ⇒ transfer payee). **PayeeLocation** — `payee_id`, `latitude`, `longitude` (geo payees on mobile).

**Transaction**
| Field | Notes |
|---|---|
| `date` (ISO, UTC), `amount` (milliunits; negative = outflow), `memo` | |
| `cleared` | `cleared`, `uncleared`, `reconciled` |
| `approved` | false = imported & awaiting review |
| `flag_color`, `flag_name` | red, orange, yellow, green, blue, purple, none; flag names are user-customisable |
| `account_id`, `payee_id`, `category_id` | category "Split" for split parents |
| `transfer_account_id`, `transfer_transaction_id` | transfer pair |
| `matched_transaction_id` | manual ↔ imported match |
| `import_id` | `YNAB:[milliunits]:[iso_date]:[occurrence]` for bank/file imports, e.g. `YNAB:-294230:2015-12-30:1` |
| `import_payee_name`, `import_payee_name_original` | payee before rename rules / as on statement |
| `debt_transaction_type` | `payment, refund, fee, interest, escrow, balanceAdjustment, credit, charge` |
| `subtransactions[]` | split lines with own amount, payee, category, memo, transfer |
| `deleted` | soft delete |
| API notes | `GET` excludes pending; default window = last year; filter `type=uncategorized|unapproved`; future-dated transactions can't be created here (they're scheduled) |

**ScheduledTransaction** — `date_first`, `date_next`, `frequency` (`never, daily, weekly, everyOtherWeek, twiceAMonth, every4Weeks, monthly, everyOtherMonth, every3Months, every4Months, twiceAYear, yearly, everyOtherYear`), amount, memo, flag, account, payee, category, transfer, subtransactions.

**MoneyMovement** — `month`, `moved_at`, `note`, `money_movement_group_id`, `performed_by_user_id`, `from_category_id`, `to_category_id`, `amount`. **MoneyMovementGroup** — `group_created_at`, `month`, `note`, `performed_by_user_id`. (A null from/to presumably means Ready to Assign — **INF**.)

### 4.3 Internal (system) categories — OBS [A2] `src/types/ynab/window/ynab-constants`
| Internal name | Purpose |
|---|---|
| `Category/__ImmediateIncome__` | "Inflow: Ready to Assign" |
| `Category/__DeferredIncome__` | legacy "income for next month" (YNAB 4 era) — **INF** |
| `Category/__Split__` | parent of split transactions |
| `Category/__None__`, `__uncategorized__` | uncategorized |
| `MasterCategory/__DebtPayment__` | "Credit Card Payments" group |
| `MasterCategory/__Hidden__` | hidden categories |
| `MasterCategory/__Internal__` | system group |
| `PseudoMasterCategory/__Pinned__` | pinned categories (Home tab) |

### 4.4 Money & time representation
- **Integer milliunits** everywhere (1000 = 1.000 currency unit); `_formatted` / `_currency` helpers added in v1.82. **DOC** [D39]
- **Dates:** ISO `YYYY-MM-DD`, UTC; months are the first day of the month (`2026-11-01`) and `current` is accepted. **OBS** [A1]
- **One currency per plan**; no conversion inside a plan. **DOC** [D24]

---

## 5. Core budgeting engine — logic spec

### 5.1 The money model in one picture

```mermaid
flowchart LR
    subgraph Accounts["On-plan accounts (Cash + Credit)"]
        CHK[Checking / Savings / Cash]
        CC[Credit Card / Line of Credit]
    end
    INC((Income inflow)) -->|categorised 'Inflow: Ready to Assign'| RTA[Ready to Assign]
    RTA -->|Assign| CAT[Spending categories<br/>Assigned → Available]
    CAT -->|Move money| CAT
    CAT -->|cash spending| CHK
    CAT -->|funded card spending<br/>auto-moves money| CCP[Credit Card Payment category]
    CCP -->|payment = transfer| CC
    CHK -.->|transfer| CC
    TRK[Tracking / Loan accounts<br/>off-plan] -.->|transfer needs a category| CAT
```

**Invariant (INF, derived from DOC [D5][D3][D4]):** for a month with no unresolved issues,

```
Σ working balance of on-plan CASH accounts
      = Ready to Assign
      + Σ Available of all categories (incl. Credit Card Payment categories)
      − Σ |credit overspending|   (yellow negatives — money that was never there)
```
YNAB's own wording: cash account balances should match the cash in your categories plus Ready to Assign. **DOC** [D5]

### 5.2 Per-category, per-month state
Each category has three numbers *per month* **DOC** [D1] / **OBS** [A1]:

| Column | API field | Definition |
|---|---|---|
| **Assigned** | `budgeted` | Money put into the category this month. Can be **negative** if more was moved out than in. |
| **Activity** | `activity` | Net of this month's transactions in the category (outflows negative, refunds positive). Click → transaction list. |
| **Available** | `balance` | What's left to spend. |

```
Available(c, m) = CarryIn(c, m) + Assigned(c, m) + Activity(c, m)

CarryIn(c, m)  = max(Available(c, m−1), 0)          -- positive rolls over, negative resets
```
At month start, `Assigned` is 0 unless the user already assigned into that future month. **DOC** [D3]

### 5.3 Ready to Assign (RTA)
Reconstructed from the Plan Header breakdown **DOC** [D2] and API month fields **OBS** [A1]:

```
RTA(m) =  LeftOver(m−1)                      -- RTA carried from last month
        + Inflows categorised to RTA in m    -- month.income
        + Inflows from debt accounts in m
        − CashOverspending(m−1)              -- red overspending not covered last month
        − Assigned(m)                         -- Σ budgeted across categories
        − AssignedInFuture(>m)                -- money already given jobs in later months
```

| RTA state | Web banner | Mobile | Tag |
|---|---|---|---|
| > 0 | **Green** "Ready to Assign" + amount + *Assign* button | RTA banner on Home | DOC [D2] |
| = 0 | **Grey** "All Money Assigned" | Banner disappears | DOC [D2] |
| < 0 | **Red** "You assigned more than you have" + *Fix This* | "Over assigned" alert | DOC [D2] |

### 5.4 Month rollover algorithm (DOC [D3][D4])

```text
on rollover(m → m+1):
  for each category c:
      if c is Credit Card Payment:      keep Available (it's money for the card)
      if Available(c,m) >= 0:            carry it into m+1
      else if overspending was CASH:     CashOverspending(m) += |Available|   -- hits RTA(m+1)
      else (CREDIT overspending):        card debt grows; CC Payment category shows
                                         an Underfunded alert in m+1
      Available shown in m+1 starts from max(Available,0) (grey 0 if it was negative)
  Assigned(m+1) = pre-assigned future amounts or 0
  RTA(m+1)      = RTA(m) − CashOverspending(m) + new inflows − assignments ...
```
Rules YNAB gives users: don't edit past months (uncovered overspending is pulled forward automatically); reconcile and check RTA ≥ 0 after rollover. **DOC** [D3][D4]

### 5.5 Overspending (DOC [D4])
| Kind | Cause | Colour | Consequence if not covered this month |
|---|---|---|---|
| **Cash** | Spent from checking/savings/cash beyond Available | **Red** negative Available ("urgent") | Deducted from next month's RTA |
| **Credit** | Card purchase beyond Available | **Yellow** negative Available | Becomes card debt; covered later via the payment category |
| **Mixed** | Both in one category | Red (cash is consumed first) | — |

How to cover: **move money** from another category (click the negative Available on web; banner on mobile), **assign more** from RTA, or **cover from future months** (toggle on web/iOS). Covering credit overspending moves the covered amount into the card's payment category. **DOC** [D4]

### 5.6 Credit card engine (DOC [D6][D7][D27])

**Setup:** each credit account auto-creates a **Credit Card Payment** category in the "Credit Card Payments" group (internal `MasterCategory/__DebtPayment__`). A pre-existing card balance is *not* auto-funded; the user assigns it manually. **DOC** [D27] / **OBS** [A2]

**Formulas (web Activity window):**
```
CCPayment.Activity             = FundedSpending + Payments&Returns      -- Payments&Returns ≤ 0
CCPayment.AvailableForPayment  = CashLeftOverFromLastMonth + Assigned + FundedSpending + PaymentsMade
```

**Per-purchase allocation (DOC behaviour; ordering detail INF):**
```text
on card outflow t (amount a > 0, category c, card k):
    funded   = clamp(Available(c) before t, 0, a)
    CCPayment(k).Activity += funded          -- money moves to the payment category
    Available(c)          -= a               -- category pays for the purchase
    unfunded = a − funded                    -- shows as yellow credit overspending in c
on card refund r categorised to c:            -- returns reduce funded spending
    CCPayment(k).Activity −= r ; Available(c) += r
on payment (transfer checking → card k, amount p):
    CCPayment(k).Activity −= p ; checking −= p ; card balance += p
```
The web app's internal transaction model carries `cashAmount`, `creditAmount`, `creditAmountAdjusted` and `subCategoryCreditAmountPreceding` **OBS** [A2], which suggests the funded/unfunded split is computed per transaction in chronological order within the category — **INF**.

**Payments:** recorded as transfers ("Payment: [Card]" payee). *Record Payment* autofills `min(Available in payment category, cleared card balance)`. Payments from outside YNAB are entered as an inflow to RTA. **DOC** [D6][D17]

**Interest (changed Oct 2026):** interest no longer shows as an overspent spending category. Interest transactions appear in the payment category; the app prompts an *interest payoff target*; transactions can be categorised to a single shared **Credit Card Interest** category (created on first interest charge) to keep them out of the plan. **DOC** [D30][D1]

**Payment matching (Aug 2026):** imported card payments are matched to their counterpart by amount within a few days, without a rule; ambiguous payee names fall back to amount matching. **DOC** [D30]

Related scenarios with dedicated guides: paid-in-full cards, carrying a balance, the "float", cash advances, positive card balances, balance transfers, shared cards, rewards/statement credits, BNPL. **DOC** [D41]

### 5.7 Targets (goals)

**UI model → API encoding** (OBS [A1], DOC [D8]):

| UI target | Behaviour | API |
|---|---|---|
| Weekly / Monthly / Yearly / Custom, **"Set aside another…"** | Ask for the full amount every period even if money rolled over (spend-as-you-go) | `NEED`, `goal_needs_whole_amount=true` |
| Weekly / Monthly / Yearly / Custom, **"Refill up to…"** | Ask only for the gap to the target | `NEED`, `goal_needs_whole_amount=false` |
| Custom, **"Have a balance of…"** (optional *by date*) | Accumulate; not meant to be spent before the date; can't repeat | `TB` (no date) / `TBD` (by date) |
| Monthly Funding (older "monthly savings builder" style — naming INF) | Add X every month | `MF` |
| Monthly debt payment (paired loan / card) | Pay X per month, shows payoff date and interest saved | `DEBT` |

- **Cadence:** repeat every `goal_cadence × goal_cadence_frequency` (1 Monthly, 2 Weekly, 13 Yearly), or fixed intervals (3–12 = every 2–11 months, 14 = every 2 years). **OBS** [A1]
- **Due day:** `goal_day` (weekday for weekly; day-of-month otherwise; null = month end). **OBS** [A1]
- **Snooze:** skip a target for the current month (`goal_snoozed_at`; `Shift+Z` on web). Snoozed targets count as "green" and are excluded from Underfunded unless the category has scheduled transactions; overfunding still shows. **OBS** [A1] / **DOC** [D10][D38]
- **Editing** a target rewrites it for all past and future months. Refunds don't count toward the current period. Weekly "Set aside" can over-ask when a weekday occurs 5 times in a month. **DOC** [D8]
- **Server-derived numbers:** `goal_under_funded` (needed this month to stay on track), `goal_overall_funded`, `goal_overall_left`, `goal_percentage_complete`, `goal_months_to_budget`. **OBS** [A1]
- **Cost to Be Me / Edit Plan:** Σ of this month's targets vs. user-entered *expected income*; YNAB also suggests target amounts from past spending (released Feb 2025). **DOC** [D12][D42]
- **Category templates:** prebuilt category sets (moving, home, variable income, kids, small business…) importable into a new or existing plan. **DOC** [D49]

**Underfunded priority order** (used by Auto-Assign → Underfunded with nothing selected) **DOC** [D10]:

| Priority | What gets funded |
|---|---|
| 1 | Overspent categories (cover overspending, then fund their target) |
| 2 | Scheduled transactions; weekly/monthly targets with a specific due date; custom targets due this month; monthly debt targets — ordered by due date |
| 3 | Monthly targets due "End of Month" |
| 4 | Custom targets due in future months — ordered by due date |
| 5 | Credit card: scheduled payments → payoff targets → payment categories with Underfunded alerts |
| — | Ties funded top-to-bottom; stops when RTA hits 0. Ignored: undated "Have a balance", categories without target/scheduled txn/alert, snoozed targets without scheduled txns. |

**Progress bars** **DOC** [D9]:
| Colour | Meaning |
|---|---|
| Green (light = spent, dark = still available) | Target funded, snoozed, or no target with money available |
| Yellow (light/dark same split) | Some money assigned but target not met |
| Grey / empty | Nothing assigned or spent this month |
| Red | Spending exceeds Available (fully red = nothing assigned) |
Bars are segmented: 1 section (month or target period), 2 sections for "Set aside" with rollover (rollover + this month), 4+ sections for weekly targets (one per week).

### 5.8 Auto-Assign (DOC [D40][D2])
| Option | Behaviour | Platforms |
|---|---|---|
| **Underfunded** | Fund targets in priority order (§5.7), then scheduled transactions and overspending | All |
| **Assigned Last Month** | Repeat last month's Assigned | All |
| **Spent Last Month** | Assign last month's spending | All |
| **Average Assigned** | Rolling average of Assigned, ≤12 months, excludes current month | All |
| **Average Spent** | Rolling average of spending, ≤12 months, excludes current month | All |
| **Reduce Overfunding** | Return excess beyond targets + scheduled txns to RTA (shown only if overfunded) | All |
| **Reset Available Amount** | Move Available back to RTA (can make Assigned negative) | Web |
| **Reset Assigned Amount** | Zero the Assigned column | Web |

Scope: whole plan (minus hidden categories) when nothing is selected; selected categories/groups on web; one category in mobile Assign Mode; respects the active Focused View. Whole-plan runs show a preview before saving. Assigning to a single category funds it fully even if RTA goes negative. **DOC** [D40][D10]

### 5.9 Money Moves (audit trail)
- Every assignment/move is logged; **Recent Moves** shows the last 34 days with filters *All / Moved / Assigned*; per-category history covers future months and 3 months back. **DOC** [D43]
- Icons: arrow (between categories), lightning bolt (Auto-Assign), trash can (deleted category's money moved), money stack/± circle (to/from RTA), calendar (made in another month's plan). **DOC** [D43]
- YNAB Together shows member avatars and a member filter on web. No undo for moves — move back manually. **DOC** [D43][D23]
- API: `GET /plans/{id}/money_movements`, `/money_movement_groups`, per month. **OBS** [A1]

### 5.10 Age of Money
- Average age (days) of the money used in the **last 10 cash outflows**; credit card payments count as outflows; transfers and starting balances don't; needs ≥10 qualifying outflows to show. Reported per month (`month.age_of_money`) and charted in Reflect (6 mo / 1 yr / 2 yr). **DOC** [D34] / **OBS** [A1]
- Which inflow a dollar is attributed to is not documented — first-in-first-out is the likely model (**INF**, **UNK** exactly).

### 5.11 Plan Reset vs Fresh Start (DOC [D46][D30])
| | Plan Reset (Sep 2026, iOS + web; partial Android) | Fresh Start |
|---|---|---|
| Purpose | Re-prioritise from zero inside the same plan | New plan, same setup, no history |
| Keeps | All history and past months | Accounts, linked connections & balances, categories, targets, scheduled txns, expected income, notes, payees |
| Effect | Unspent current/future money → RTA; card payment money stays | Old plan archived (dated name, still usable); new plan starts today; $0 starting balances to fix |
| Undo | Yes (before confirm / per category) | No (restore by un-archiving) |

### 5.12 Assigning ahead
- Users can assign money in future months; it shows as **Assigned in Future** (deducted from current RTA, appears as "Left over" next month). Inspector and Home show per-month funding with a red alert if a future month's RTA is negative. **DOC** [D2][D12][D36]

---

## 6. Accounts & the transaction pipeline

### 6.1 Account taxonomy (DOC [D5][D25], OBS [A1])
| Group | Types | In the plan? | Auto category | Notes |
|---|---|---|---|---|
| **Cash** | Checking, Savings, Cash | Yes | — | Money available now |
| **Credit** | Credit Card, Line of Credit | Yes | Credit Card Payment category per account | Balance normally negative |
| **Loans** | Mortgage, Auto, Student, Personal, Medical Debt, Other Debt | No (balances tracked) | Optional **paired** category | Interest rate, minimum payment, escrow (mortgage) |
| **Tracking** | Asset (investments, property), Liability (HELOC, other debt) | No | — | Only balances; feed Net Worth |

Transfer rules **DOC** [D17]:
- Cash ↔ Cash or Tracking ↔ Tracking: **no category** (money stays inside / outside the plan).
- Cash ↔ Tracking/Loan: **category required** (money enters or leaves the plan).
- Transfers use the target account's transfer payee ("Transfer: X" / "Payment: X"); approving one side approves the other (Apr 2026). **DOC** [D29]

### 6.2 Balances & reconciliation
- **Cleared** (bank-confirmed) + **Uncleared** (entered/pending) = **Working balance**; the plan runs on the working balance. **DOC** [D1]
- **Reconcile flow** (DOC [D22]): add missing transactions → mark cleared → compare YNAB cleared balance vs bank cleared balance → if equal, lock; if not, enter bank balance and *Create Adjustment & Finish* (a "Reconciliation Balance Adjustment" transaction).
- Reconciled transactions get a lock and can't be un-reconciled. After reconciling, imports dated more than 3 days before the last reconciled transaction are blocked (duplicate protection). **DOC** [D22]

### 6.3 Transactions
| Aspect | Behaviour | Tag |
|---|---|---|
| Sign | Web uses separate **Outflow** / **Inflow** columns; API uses signed milliunits | DOC [D50] / OBS [A1] |
| Mobile entry types | Spending, Inflow, Credit Card Payment, Transfer (last two skip payee & category) | DOC [D50] |
| Fields | Account, date, payee, category, memo, amount, cleared, flag, repeat, **photo** (Apr 2026) | DOC [D50][D29] |
| Approval | Imported transactions are *unapproved* until reviewed but **already affect the plan**; pending ones don't until they clear; rejected imports never re-import | DOC [D20] |
| Flags | 6 colours + none; colour names customisable | OBS [A1] |
| Splits | Lines must sum to the total; auto-distribute remainder proportionally (handles sales tax); each line has own payee/category/memo; a line can be a transfer | DOC [D44] |
| Scheduled | 13 frequencies; shown in a collapsible "Scheduled" section; don't affect the plan until due; enter in bold on the due date; matched to imports automatically; "Enter now"; edit one vs all future | DOC [D45] / OBS [A1] |
| Calculator | `+ − × /` typed directly in amount and Assigned cells | DOC [D38] |
| Undo/redo | `⌘Z` / `⌘⇧Z` on web (lost after refresh) | DOC [D38][D46] |
| Search | Spending tab and registers: suggested searches, filters, exact match, phrase; "Matched" filter | DOC [D29] |
| Hidden payees | Hide rarely used payees from suggestions (web, Sep 2026) | DOC [D29] |
| Geo payees | Mobile suggests payees by location (`payee_locations`) | DOC [D41] / OBS [A1] |

**Transaction lifecycle (INF from DOC [D20][D22][D45] and OBS [A1][A2])**

```mermaid
stateDiagram-v2
    [*] --> Scheduled: repeating / future-dated
    Scheduled --> Entered: due date reached or "Enter now"
    [*] --> Pending: bank reports pending (import)
    Pending --> Imported: clears at bank
    [*] --> Entered: manual entry
    Imported --> Matched: same amount, dates ≤10 days apart
    Entered --> Matched
    Imported --> Approved: user approves (List / Card Mode)
    Matched --> Approved: auto-approved
    Entered --> Approved
    Approved --> Cleared
    Cleared --> Reconciled: reconcile (locked)
    Reconciled --> [*]
```
Internal transaction sources in the web app: `Imported`, `ImportedPending`, `Matched`, `matched_import`, `matched_pending`, `Pending`, `raw_import`, `raw_pending`, `Scheduler`. **OBS** [A2]

### 6.4 Import pipeline

```mermaid
flowchart TD
    BANK[Bank / card] -->|MX or Plaid; EU/UK open-banking| DI[Direct Import<br/>refresh 1–2×/day]
    APPLE[Apple Card / Cash / Savings] --> DI
    FILE[CSV preferred · OFX/QFX/QIF] -->|built-in CSV converter| FBI[File-Based Import]
    DI --> NORM[Normalise:<br/>import_id = YNAB:amount:date:n]
    FBI --> NORM
    NORM --> DEDUP{Dated before last<br/>reconciled − 3 days?}
    DEDUP -->|yes| DROP[Skip]
    DEDUP -->|no| RENAME[Payee rename rules<br/>IS / CONTAINS, OR-combined]
    RENAME --> MATCH{Manual txn with same amount<br/>within 10 days?}
    MATCH -->|yes| MERGE[Match: keep bank amount,<br/>keep user's payee/memo/date/category<br/>→ auto-approved]
    MATCH -->|no| CAT[Auto-categorise:<br/>payee default category,<br/>or 2-of-last-3 rule]
    CAT --> REVIEW[Unapproved → review in<br/>List Mode / Card Mode]
```

| Step | Detail | Tag |
|---|---|---|
| Providers | MX and Plaid in North America (best-performing chosen per bank); Apple Wallet direct; EU/UK via open banking (provider unnamed; YNAB acts as agent of Plaid Financial Ltd. for regulated services) | DOC [D19][D13] |
| EU coverage | Austria, Belgium, Denmark, Estonia, Finland, France, Germany, Ireland, Italy, Latvia, Lithuania, Netherlands, Norway, Poland, Portugal, Spain, Sweden, UK. Other EU states (e.g. Croatia, Slovenia, Czechia, Hungary, Greece) are not listed → file import only. Some account types (cards, savings) may be missing under PSD2. | DOC [D26] |
| Latency | Usually 24–72 h after the transaction clears | DOC [D19] |
| History | Import starts at the link date with a Starting Balance transaction; earlier cleared transactions aren't imported | DOC [D19] |
| Linked loans | Can pull balance only, no transactions | DOC [D25] |
| Rename rules | **IS** (auto-created when the user edits an imported payee) and **CONTAINS** (manual, web *Manage Payees*); case-insensitive; no wildcards; OR logic; future imports only; per-payee "don't rename" toggle | DOC [D21] |
| Auto-categorisation | Uses the payee's default category; since Aug 2026 changes only when 2 of the payee's last 3 transactions agree; default category and on/off toggle per payee | DOC [D30] |
| Matching | Same amount, dates within 10 days, one-to-one (a split can't match several imports); Unmatch available | DOC [D20] |
| File import | CSV now preferred; built-in converter and semicolon CSVs (Sep 2026); same rename/categorisation logic as Direct Import | DOC [D29][D30] |
| API import | `POST /transactions/import` is deprecated and does nothing (imports are automatic) | OBS [A1] |

### 6.5 Loans & debt tools
- **Setup:** type, name, current balance, interest rate, monthly payment, escrow/fees (mortgage); linked or unlinked; gear icon flags missing details. **DOC** [D25]
- **Behaviour:** YNAB estimates and posts monthly interest automatically (editable on web); payments are transfers from cash; payment applies to interest → escrow/fees → principal. **DOC** [D25]
- **Paired category:** optional; adds payoff calculator, *Record Payment*, and loan details to the Inspector; Monthly Debt Payment target shows interest saved and payoff date, or solves for the payment given a payoff date. **DOC** [D25]
- **Loan Planner / payoff simulator:** "what each extra dollar saves" in time and interest; shareable celebration when a loan is paid off (Sep 2026). **DOC** [D15][D30]
- API: `debt_interest_rates`, `debt_minimum_payments`, `debt_escrow_amounts` as period-keyed maps; `debt_transaction_type` on loan transactions. **OBS** [A1]

### 6.6 Multi-currency
One currency per plan; no conversion. Workaround: one plan per currency plus a "Currency Transfer" category on both sides. **DOC** [D24]

### 6.7 Sharing & collaboration (YNAB Together)
- Group = 1 manager + up to 5 members; each has their own login; the manager pays. **DOC** [D23]
- Plans belong to users. Members' plans are always visible to the manager; plans can be shared with other group members.
- Plan owner: share, delete, Fresh Start, transfer ownership. Shared member: full edit of the plan, accounts and transactions, but no sharing/delete/Fresh Start.
- Bank connections are owned by whoever created them. Web shows member avatars on money moves.
- Constraints: one group per email; age 13+ (US) / 16+ elsewhere; leaving unlinks that person's connections.

---

## 7. Reflect (reports)

| Report | What it shows | Platforms | Tag |
|---|---|---|---|
| **Net Worth** | Monthly bars for assets vs debts + net worth trend line, from month-end account balances (today for current month); choose accounts; hover details; export; **Share Your Progress** image with optional hidden amounts | Web + mobile | DOC [D33] |
| **Spending Breakdown** | Stack-ranked categories by % of spending; presets (3/6/12 months, YTD, last year, all) and custom ranges; category/account filters; drill into transactions; "Positive Inflow Categories" section | Web + mobile | DOC [D32] |
| **Spending Trends** | Spending totals over time | Web | DOC [D31] |
| **Income v Expense** | Cash-flow-statement style spreadsheet of income and spending | Web | DOC [D31] |
| **Income vs Spending** | Whether you spent less than you earned, last 6 months (Feb 2026) | Mobile | DOC [D31][D29] |
| **Age of Money** | Line chart (6 mo / 1 yr / 2 yr) | Web + mobile | DOC [D34] |

Export of plan and reflection data is supported. The old web "Spending Report" was retired in favour of Breakdown + Trends. Shareable milestone images exist for net worth and loan payoff. **DOC** [D31][D32][D30]

Power-user gap signal: Toolkit for YNAB adds its own reports — balance over time, forecast, income breakdown, inflow/outflow, outflow over time, spending by payee/category — plus savings-ratio and debt-ratio. **OBS** [A2] `src/extension/features/toolkit-reports/pages`

---

## 8. UI / UX spec

### 8.1 Information architecture

**Web (desktop browser)** — three-pane layout. **DOC** [D12][D21][D31][D43][D46][D47][D50]
```
┌──────────────────┬────────────────────────────────────────────────────────┬──────────────────────┐
│ ▾ My Plan  (menu)│  ◀ Nov 2026 ▾ ▶   📝 note    ┌ Ready to Assign  $120 ┐ │ INSPECTOR            │
│   Plan           │                               └──────── [Assign ▾] ──┘ │ ▸ Cost to Be Me      │
│   Reflect        │  Views: All · Underfunded · Overfunded · Snoozed ·     │ ▸ Auto-Assign        │
│   All Accounts   │         Money Available · Overspent · +custom   🕘 ↶ ↷ │ ▸ Available in Nov   │
│ ▾ CASH   $2,340  │ ─────────────────────────────────────────────────────── │ ▸ Assigned in Future │
│    Checking      │ ☐ CATEGORY              ASSIGNED   ACTIVITY  AVAILABLE │ ▸ For You            │
│    Savings       │ ▾ Bills                    800.00    -650.00    150.00 │                      │
│ ▾ CREDIT  -$410  │   ☐ Rent   ▓▓▓▓▓▓▓▓▓▓      700.00    -700.00   ( 0.00 )│ (category selected → │
│    Visa          │   ☐ Phone  ▓▓▓▓░░░░░░      100.00     50.00    (50.00)🟢│  target editor,      │
│ ▾ LOANS          │ ▾ Credit Card Payments                                 │  available breakdown,│
│ ▾ TRACKING       │   ☐ Visa                   0.00      410.00   (410.00) │  upcoming, notes,    │
│ + Add Account    │ ▾ Everyday                                             │  money-move history) │
│ ⇤ collapse       │   ☐ Groceries ▓▓▓▓▓▓▓▓▓▓▓▓ 400.00   -432.00  (-32.00)🔴│                      │
└──────────────────┴────────────────────────────────────────────────────────┴──────────────────────┘
```
*Reconstruction from documentation, not a screenshot (INF).*

| Area | Contents | Tag |
|---|---|---|
| Sidebar | Plan-name menu (Plan Settings, **Manage Payees**, **Make a Fresh Start**, switch plans), **Plan**, **Reflect**, **All Accounts**, account groups with balances, *Add Account*; collapsible (`Shift+.`) which also hides balances | DOC [D21][D31][D46][D47][D38] |
| Plan header | Month arrows + date picker (to furthest month with money), month note (web only), RTA banner + *Assign* popup (manual / *Auto* tab) | DOC [D2] |
| Focused Views | 5 presets on web (Underfunded, Overfunded, Snoozed, Money Available, Overspent — yellow if credit-only, red if any cash); up to 12 custom named views per plan; selection is per device | DOC [D37] |
| Toolbar | Recent Moves (clock icon), undo/redo | DOC [D43][D38] |
| Plan grid | Checkbox, category (+ progress bar), **Assigned** (inline-editable, accepts math), **Activity** (click → transactions; card payment shows funded-spending window), **Available** (coloured pill + icon; click → move/cover popover) | DOC [D1][D9][D11][D43][D7] |
| Inspector | No selection = whole month (Cost to Be Me, Auto-Assign with averages/last-month numbers, Available-in-month = rollover + assigned + activity, Assigned in Future with red alert, For You). Selection = those categories; card payment shows payment planning; paired loan shows payoff calculator. Sections collapsible. | DOC [D12][D25] |
| Account register | Balances header (cleared / uncleared / working) + **Reconcile**; collapsible **Scheduled** section; rows with flag, date, payee, category, memo, outflow, inflow, cleared "c" toggle (green = cleared, lock = reconciled), optional running balance; floating **Action Bar** on selection (approve, reject, categorise, flag, move, duplicate, repeat, clear, match) | DOC [D1][D22][D45][D41] |

**Mobile (iOS / Android)** — bottom tabs called "spaces". **DOC** [D35][D36][D48]
```
┌──────────────────────────────┐
│ Hi Alex · My Plan      🎁  ⋯ │
│ ┌──────────────────────────┐ │  Alerts: money to assign · N new
│ │ Ready to Assign  $120  ▸ │ │  transactions · cover N overspent
│ └──────────────────────────┘ │
│ PINNED CATEGORIES      Edit  │  Pinned categories (available each)
│  Groceries $68 · Trip $410   │
│ CURRENT GOAL                 │  One target's progress donut
│  Emergency fund ◔ 42%        │
│ NOVEMBER SUMMARY             │  Total Targets · Assigned ·
│  Targets · Assigned · Under… │  Underfunded · Spent
│ ASSIGNED IN FUTURE MONTHS    │  Next month pie / ✓ funded
│ FOR YOU  (collapsible)       │  Podcasts, posts, videos
│                  [ + Txn ]   │
├──────┬──────┬────────┬───────┬────────┤
│ Home │ Plan │Spending│Accounts│Reflect │
└──────┴──────┴────────┴───────┴────────┘
```
*Reconstruction from documentation (INF).*

| Tab | Purpose | Tag |
|---|---|---|
| **Home** | Command center: alerts, pinned categories, one Current Goal, month summary, Assigned in Future, For You, support link; gift icon (refer / gift / hide amounts) | DOC [D36][D48] |
| **Plan** | Categories & groups (create, edit, reorder), Assign Mode, Focused Views (4 presets; overspending shown as a banner instead), Edit Plan / Cost to Be Me, Plan Reset (iOS) | DOC [D35][D37][D46] |
| **Spending** | All cash + credit transactions (not tracking), search with filters & suggestions, multi-select actions; replaced the old Transactions tab | DOC [D35] |
| **Accounts** | Add / link / edit / reorder / star / close accounts; per-account search; Reconcile in ⋯ menu | DOC [D35][D22] |
| **Reflect** | Spending Breakdown, Net Worth, Age of Money, Income vs Spending | DOC [D31] |

### 8.2 Key interaction patterns
| Pattern | Where | Tag |
|---|---|---|
| Inline calculator in money fields (`+ − × /`) | Web Assigned/Inflow/Outflow | DOC [D38] |
| Click Available → *Move* popover (amount + destination) | Web | DOC [D43] |
| Swipe right on category → Move Money; long-press → Add Transaction / Edit Target | iOS | DOC [D43][D36][D50] |
| **Assign Mode** with keypad and *Auto-Assign by…* | Mobile | DOC [D2][D40] |
| **Card Mode** approval: swipe right approve, left skip, undo, revisit skipped, then cover overspending; **List Mode** bulk approve | iOS (Sep 2026), Android (Oct 2026); web = list only | DOC [D29][D30][D20] |
| Keyboard-first web: `Shift+N` new txn, `A` approve, `Shift+L` approve all, `K` categorise, `S` split, `M` match, `C` toggle cleared, `Shift+F 0–6` flag, `Shift+T` repeat, `Shift+E` reconcile, `Shift+Z` snooze, `?` help; date picker `T`/`M`/`Y` | Web | DOC [D38] |
| Multi-select categories (checkbox / `Shift+↑↓`) re-scopes the Inspector and Auto-Assign | Web | DOC [D12][D38] |
| **Hide Amounts** for screenshots; share-image generators (net worth, loan payoff) | Web + mobile | DOC [D29][D33] |
| Themes: Default, Dark, Classic (bright blue); collapsible sidebar | Web + mobile | DOC [D47] |
| Siri, Shortcuts automations (e.g. show balance when opening a shopping app), Spotlight, widgets, custom app icons | iOS / Android | DOC [D35][D48][D41] |
| Emoji in category names, notes on categories & months, markdown not native (Toolkit adds it) | All | DOC [D41] / OBS [A2] |

### 8.3 Semantic colour & icon system (DOC [D2][D9][D11][D4])
| State | Colour / icon |
|---|---|
| Available > 0 and covers upcoming scheduled txns / target on track or snoozed | **Green** pill |
| Available = 0, not underfunded | **Grey** pill |
| Underfunded (target or upcoming txn) or credit overspending | **Yellow** pill |
| Cash overspending | **Red** pill ("act now") |
| Credit overspending | credit-card-with-! icon |
| Scheduled txn later this month not funded | calendar icon |
| Target partly funded | partly-filled pie |
| On track / met | green circle / green circle ✓ |
| Snoozed | "Zz" |
| RTA positive / zero / negative | green / grey / red banner |
| Exact hex values, typography, spacing | **UNK** (no runtime capture) |

DOM vocabulary in the web app (useful for mapping screens): `.budget-table-container`, `.budget-table-header`, `.budget-table-row`, `.budget-table-cell-available`, `.budget-inspector`, `.inspector-quick-budget`, `.inspector-category-note`, `.budget-breakdown-auto-assign`, `.to-be-budgeted`, `.budget-header-days-age`, `.ynab-grid-body-row`, `.ynab-grid-cell-memo`, `.ynab-grid-split-add-sub-transaction`, `.accounts-header-balances`, `.nav-main`, `.nav-account-row`, `.navlink-budget`, `.reports-income-expense`. **OBS** [A2] (as of Sep 2026)

### 8.4 Power-user pain points (signal of unmet needs)
Toolkit for YNAB (~95 opt-in features) adds, among others: pacing (spend rate vs month progress), days of buffering, "live on last month's income", subtract upcoming transactions from Available, total overspent, total monthly targets, fund-half quick budget, progress bars in rows, colored/striped rows, privacy mode, POS-style currency entry, bulk edit dates/memos/payees, markdown & hyperlinks in memos, reconciliation assistance, running balance by default, IRR calculation on accounts, custom reports (forecast, balance over time, spending by payee, savings/debt ratio), font and row-height controls, and renaming "Plan" back to "Budget". **OBS** [A2] `docs/feature-list.md`

---

## 9. Front-end & sync architecture (observed internals)

| Finding | Evidence | Tag |
|---|---|---|
| Web app is an **Ember.js** application; Toolkit reaches it via `YNAB.NAMESPACES[0]` and its `__container__` (`lookup('service:accounts')`, `controller:budget`, `template:budget`, `-view-registry:main`) | `src/extension/utils/ember.*` | OBS [A2] |
| Routes: `budget.index`, `budget.select`, `accounts.index`, `accounts.select`, `users.budgets` (plan picker), `reports.spending`, `reports.net-worth`, `reports.income-expense` | `ynab-constants` | OBS [A2] |
| Services: `accounts`, `register-grid`, `budget`, `modal`, `application` | `src/types/ynab/services` | OBS [A2] |
| Shared domain library `ynab.YNABSharedLib` with `defaultInstance.entityManager`: `getAllAccounts`, `getAllMasterCategories`, `getAllSubCategories`, `getAllTransactions`, `getAllSubTransactions`, `getAllPayees`, `getAllMonthlyBudgetCalculations`, `getAllAccountCalculations`, `getAccountById`, `getTransactionById`, `performAsSingleChangeSet(fn)`; plus `formattingManager`, `dateFormatter` | grep of `src/` | OBS [A2] |
| View models: `budgetMonth`, `allBudgetMonths`, `categories`, `account`, `allAccount`, `payees`, `sidebar`, `settings`, `user`, `reportsSpending`, `reportsNetWorth`, `reportsIncomeExpense` | `ynab-constants` | OBS [A2] |
| Entities carry `entityId`, `isTombstone`, `sortableIndex`, `budgetVersionId` | `src/types/ynab/data` | OBS [A2] |
| **Local-first client store**: the full plan lives in the browser; derived "calculation" entities (monthly budget calculations, account calculations) are computed client-side; edits are grouped into change sets and synced; the server exposes a monotonically increasing knowledge counter (`server_knowledge`) and tombstones for deletes. Consistent with the claimed offline use. | A1 + A2 + D15 | **INF** |
| Sep 2026 note: "Plan tab rebuilt under the hood for performance" — internals may have moved on from the Toolkit snapshot (last commit 2026-09-09, project in maintenance mode) | D30 | DOC |
| Mobile app technology | not analysed | **UNK** |

---

## 10. Public API & integrations

### 10.1 API v1 (OBS [A1], DOC [D39])
| Aspect | Detail |
|---|---|
| Base | `https://api.ynab.com/v1` (old `api.youneedabudget.com` still works) |
| Auth | Personal Access Token; OAuth Implicit and Authorization Code (refresh tokens), tokens expire after 2 h; `read-only` scope; `state`; PKCE S256; new apps restricted to 25 external users until reviewed |
| Rate limit | 200 requests / hour / token, rolling window → `429 too_many_requests` |
| Formats | Milliunits (+ `_formatted`, `_currency`), ISO dates in UTC |
| Delta sync | Responses include `server_knowledge`; pass `last_knowledge_of_server` to get only changes (incl. `deleted: true` tombstones) |
| Shortcuts | `plan_id = last-used | default`, `month = current` |

**Endpoints (44 operations):**
| Resource | Operations |
|---|---|
| User | `GET /user` |
| Plans | list, get (full export, delta), settings |
| Accounts | list, get, **create** (cash/credit/tracking types only) |
| Categories & groups | list, get, create, update (name, note, group, simple targets: `goal_target`, `goal_target_date`, `goal_needs_whole_amount`, `goal_frequency` monthly/weekly/yearly); per-month get & **update Assigned only** |
| Payees & locations | list, get, create, update; payee locations read-only |
| Months | list, get (with categories) |
| Money movements & groups | read-only, all or per month |
| Transactions | list (since/until/type filters, delta), by account/category/payee/month, create one or many, bulk update by `id` or `import_id`, update, delete; `import` deprecated |
| Scheduled transactions | list, get, create, update, delete |

**Not exposed (absence in spec):** reconciliation, rename rules, focused views, pinned categories, snooze writes, Auto-Assign, Plan Reset, attachments/photos, flag-name management. **OBS** (absence) [A1]

### 10.2 Other integrations
| Integration | Notes | Tag |
|---|---|---|
| **ChatGPT app** (`@ynab`) | Curated YNAB articles/videos + debt payoff calculator; completely separate from the user's plan; no sign-in; free | DOC [D18] |
| Siri / Shortcuts / Spotlight (iOS 26) | Category balances by voice; automations | DOC [D48][D35] |
| Apple Wallet | Apple Card, Apple Cash, Savings direct connections | DOC [D41] |
| Widgets | iOS & Android | DOC [D41] |
| Community | Toolkit for YNAB extension; many third-party MCP servers / automation connectors built on the API | OBS [A2] / [C1] |

---

## 11. Growth & monetisation mechanics
| Lever | Detail | Tag |
|---|---|---|
| Free trial | 34 days, no card; reminder a week before end | DOC [D14] |
| Referral | Free month per referral (Apple subscribers too since Jul 2026); referred friends get 6-week trial; QR codes in *Share & Earn* | DOC [D30][D29] |
| Gifting | Themed gift subscriptions; giver earns 3 free months | DOC [D30][D29] |
| Household | YNAB Together (6 seats per subscription) | DOC [D23] |
| Education funnel | "20 minutes to start getting good"; live hangouts/workshops, blog, podcast, coach directory, college program, in-app *For You* | DOC [D13][D36][D12] |
| Social proof loops | Shareable net-worth images (4 formats, hide amounts), loan-payoff celebration | DOC [D29][D30] |
| Onboarding hook | Homepage pain-point picker ("What will you accomplish?"), category templates by life situation | DOC [D13][D49] |
| Retention | Monthly rollover ritual, Underfunded nudges, Age of Money, Home alerts, YNAB Checkup guide | DOC [D41][D36] |
| Brand | Apple App of the Day (Aug 2026); 4.6 Trustpilot, 4.7 app rating; YNAB Shop merch | DOC [D13][D29] |

---

## 12. Recent change timeline (2025 → Nov 2026)
| Date | Change | Tag |
|---|---|---|
| 2025-02-26 | Edit Plan / **Cost to Be Me** + suggested target amounts | DOC [D42] |
| 2025-09-15 | **Great YNAB Remodel** (mobile): new Home tab, reworked Spending tab, Siri/Shortcuts for iOS 26 | DOC [D48] |
| 2026-01 → 02 | Register search (iOS), advanced search (Android), **Income vs Spending** on mobile | DOC [D29] |
| 2026-03-23 | Share Net Worth images (web) | DOC [D29] |
| 2026-04 | **Photos on transactions**; approve transfers once | DOC [D29] |
| 2026-05 → 07 | New transaction screen (iOS, Android); Hide Amounts (web); Share & Earn; bank-connection self-reset; matched-transaction details + Unmatch (web) | DOC [D29][D30] |
| 2026-08 | CSV-first file import; card payment auto-matching by amount; **2-of-3 auto-categorisation** + Manage Payees redesign | DOC [D29][D30] |
| 2026-09 | CSV converter; **Plan Reset**; Matched filter; Plan tab rebuilt; **Card Mode** (iOS); Hidden Payees (web); referred-friend 6-week trial | DOC [D29][D30] |
| 2026-10 | **Credit card interest rework**; Card Mode on Android; iPhone foldable layout | DOC [D29][D30] |

Direction of travel (INF): mobile-first redesigns, less manual data work (import, matching, categorisation), gentler debt handling, and viral/referral loops. No AI features operate on user data as of Nov 2026.

---

## 13. Unknowns & how to close them

| Unknown | Why it's open | How to close (REA workflow) |
|---|---|---|
| Exact Underfunded arithmetic per target type | Docs give priority order, not formulas | Compare `goal_under_funded` from the API across target configurations on a test plan |
| Age of Money attribution model (FIFO?) | Not documented | Reproduce with a synthetic plan via API; compare `age_of_money` |
| Per-transaction card funding order | Inferred from internal field names | Runtime observation of the web app with a test plan |
| Visual design tokens (colours, fonts, spacing), animations | No authenticated runtime capture possible here | With your own logged-in session: `npx rea-agents setup` locally, then `capture_browser_scenario` / passive capture on app.ynab.com (include API origins in `allowed_origins`) |
| Current web internals after the Sep 2026 Plan-tab rebuild | Toolkit snapshot predates it | Same runtime capture, or `analyze_javascript_application` on the saved web bundle |
| Mobile app stack and offline model | Binaries not analysed | REA `inspect_android_package` on an APK you obtain from the official store |
| Focused Views / pinned categories storage | Not in API | Runtime network capture |

---

## 14. Design takeaways for Pluthos Core *(recommendations — not observations)*

1. **Copy the envelope engine's invariants, not just its UI.** Store category × month rows (assigned) and derive activity/available; enforce the cash-balance invariant (§5.1) with automated tests, including cash vs credit overspending and rollover.
2. **Use integer minor units** (YNAB uses milliunits) with a per-plan currency format — but go further than YNAB: per-account currency with FX conversion, since investment and savings accounts are often in other currencies. Single-currency plans are a documented YNAB limitation.
3. **Replicate the Credit Card Payment category** (auto-moving funded spending, payment-as-transfer, partially funded purchases). It's YNAB's most distinctive mechanic and its most documented support burden — build clear explanations into the UI.
4. **Encode targets compactly** (type + cadence + due day + set-aside/refill flag + snooze) and compute *underfunded* server-side; use YNAB's priority order as a starting point for Pluthos Core's auto-assign.
5. **Keep a money-movement ledger** (who moved what, when) — it powers undo, partner transparency, and AI explanations ("why is Groceries short?").
6. **Delta sync with a server knowledge counter + tombstones** suits React Native offline-first; YNAB's API shape is a proven reference for Pluthos Core's own sync API.
7. **Investments are YNAB's blind spot**: tracking accounts hold only balances. Pluthos Core's holdings, prices, performance and net-worth breakdown are a clear differentiator; keep YNAB's rule that moving cash to an investment account leaves the plan and needs a category.
8. **AI on the user's own data is open ground**: YNAB's only AI touchpoint is a content-only ChatGPT app. Categorisation, anomaly detection, "cost to be me" forecasting and natural-language questions over the plan would be differentiators (with explicit consent and privacy design).
9. **Import heuristics worth copying:** `import_id = source:amount:date:occurrence`, 10-day match window, IS/CONTAINS rename rules, 2-of-last-3 categorisation, block imports older than last reconcile − 3 days, CSV converter for unsupported banks (YNAB's EU sync covers 18 countries).
10. **Aim for platform parity**: several YNAB features are web-only (Spending Trends, Income v Expense, Reset Assigned/Available) or mobile-only (Income vs Spending, Card Mode); a shared React Native + web codebase can avoid that split.

---

## 15. Sources

**Static artifacts (cloned and inspected 2026-11-04)**
- **[A1]** YNAB official JS SDK — `open_api_spec.yaml` v1.88.0, commit `bb20e75` (2026-11-04): https://github.com/ynab/ynab-sdk-js
- **[A2]** Toolkit for YNAB (browser extension hooking the YNAB web app) — commit `631c914` (2026-09-09); files: `src/types/ynab/**`, `src/extension/utils/ember.*`, `src/extension/features/**`, `docs/feature-list.md`: https://github.com/toolkit-for-ynab/toolkit-for-ynab
- **[C1]** Example community MCP server for YNAB: https://glama.ai/mcp/servers/calebl/ynab-mcp-server

**YNAB documentation & pages**
- [D1] YNAB Glossary — https://support.ynab.com/en_us/ynab-glossary-a-guide-BJd80SORq
- [D2] The Plan Header — https://support.ynab.com/en_us/the-plan-header-BkmiuJ_C9
- [D3] When the Month Rolls Over — https://support.ynab.com/en_us/when-the-month-rolls-over-a-guide-rkyyd6qC9
- [D4] Handling Overspending in YNAB — https://support.ynab.com/en_us/overspending-in-ynab-a-guide-ryWoxEyi
- [D5] Account Types (Cash, Credit, Loan, and Tracking) — https://support.ynab.com/en_us/account-types-an-overview-BkmGM0qCq
- [D6] Credit Card Payments — https://support.ynab.com/en_us/credit-card-payments-a-guide-r1_506Q1j
- [D7] Credit Card Activity — https://support.ynab.com/en_us/credit-card-activity-an-overview-Sk2mLluA9
- [D8] How to Use Targets — https://support.ynab.com/en_us/how-to-use-targets-rk5kkI9ks
- [D9] Progress Bars — https://support.ynab.com/en_us/progress-bars-a-guide-SkDEhot09
- [D10] Underfunded — https://support.ynab.com/en_us/underfunded-a-guide-BJwPhQO09
- [D11] Colors and Icons in Your Plan — https://support.ynab.com/en_us/colors-and-icons-in-your-plan-HJQv_XHko
- [D12] The Inspector — https://support.ynab.com/en_us/the-inspector-an-overview-ryylY7OCq
- [D13] YNAB homepage — https://www.ynab.com/
- [D14] Pricing — https://www.ynab.com/pricing
- [D15] Features — https://www.ynab.com/features
- [D16] What's your money for? (method page) — https://www.ynab.com/ynab-four-rules-budgeting
- [D17] Transfer Transactions — https://support.ynab.com/en_us/transfer-transactions-a-guide-HJOsZz4Jj
- [D18] YNAB's ChatGPT App — https://support.ynab.com/en_us/ynab-and-chatgpt-H1QI25JRZe
- [D19] How Direct Import Works — https://support.ynab.com/en_us/how-direct-import-works-H1IGYLgnxl
- [D20] Approving and Matching Transactions — https://support.ynab.com/en_us/approving-and-matching-transactions-a-guide-ByYNZaQ1i
- [D21] How to Rename Payees — https://support.ynab.com/en_us/how-to-rename-payees-BkotNUSyo
- [D22] Reconciling Accounts — https://support.ynab.com/en_us/reconciling-accounts-a-guide-BJFE3fHys
- [D23] YNAB Together — https://support.ynab.com/en_us/ynab-together-B1nS78Cki
- [D24] Using Multiple Currencies in YNAB — https://support.ynab.com/en_us/using-multiple-currencies-in-ynab-a-guide-SyBF6PHno
- [D25] Loan Accounts — https://support.ynab.com/en_us/loan-accounts-a-guide-HkNSkPHJi
- [D26] Direct Import in Europe — https://support.ynab.com/en_us/direct-import-in-europe-Syae1z_A9
- [D27] Handling Credit Cards in YNAB — https://support.ynab.com/en_us/handling-credit-cards-overview-ry7cNub1s
- [D28] The YNAB App — https://support.ynab.com/en_us/the-ynab-app-SyP94gTjkx
- [D29] Updates to YNAB — https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC
- [D30] Release notes — https://www.ynab.com/release-notes
- [D31] Reflect in YNAB — https://support.ynab.com/en_us/reflect-in-ynab-B1GJsrWkj
- [D32] Spending Breakdown — https://support.ynab.com/en_us/spending-breakdown-H1H7YxmD0
- [D33] Net Worth — https://support.ynab.com/en_us/net-worth-BkwQO5WA5
- [D34] Age of Money — https://support.ynab.com/en_us/age-of-money-H1ZS84W1s
- [D35] Spaces in (and out of) the Mobile App — https://support.ynab.com/en_us/spaces-in-the-mobile-app-S1iIZQoqgg
- [D36] At Home in YNAB (Home tab) — https://support.ynab.com/en_us/spotlight-BkdHBZUokg
- [D37] Focused Views — https://support.ynab.com/en_us/focused-views-a-guide-BksnNYqLh
- [D38] Keyboard Shortcuts — https://support.ynab.com/en_us/keyboard-shortcuts-Skw9Xp9A9
- [D39] YNAB API documentation — https://api.ynab.com/
- [D40] Auto-Assign — https://support.ynab.com/en_us/auto-assign-a-guide-r1gBNbBJo
- [D41] Help center index (article inventory) — https://support.ynab.com/llms.txt
- [D42] What's It Cost To Be You? — https://ynab.com/whats-new/whats-it-cost-to-be-you
- [D43] Moving Money in Your Plan — https://support.ynab.com/en_us/moving-money-in-your-plan-ryyCKbBJi
- [D44] Split Transactions — https://support.ynab.com/en_us/split-transactions-a-guide-SJLEKwY0q
- [D45] Scheduled Transactions — https://support.ynab.com/en_us/scheduled-transactions-a-guide-BygrAIFA9
- [D46] Plan Resets and Fresh Starts — https://support.ynab.com/en_us/plan-resets-and-fresh-starts-HkXYR_c0q
- [D47] Theme updates — https://www.ynab.com/the-new-design-is-rad-ynab-theme-updates
- [D48] The Great YNAB Remodel — https://www.ynab.com/whats-new/the-great-ynab-remodel
- [D49] Category Templates — https://support.ynab.com/en_us/category-templates-HknjS_RA
- [D50] How to Add Transactions — https://support.ynab.com/en_us/how-to-add-transactions-in-ynab-HyDwA_byi
