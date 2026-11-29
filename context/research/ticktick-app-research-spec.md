# TickTick → Pluthos Core Invest — App Research Spec

*Reverse-engineering report of TickTick, plus an adaptation of its features, UI and logic to Pluthos Core's investment and portfolio module.*

| | |
|---|---|
| **Target** | TickTick — web app, macOS, Windows, iOS, Android, Apple Watch, MCP server — https://ticktick.com/ |
| **Prepared for** | Pluthos Core (all-in-one investment, budgeting and expense app with AI; React Native mobile + web) |
| **Companion doc** | `context/research/ynab-app-research-spec.md` (budgeting side) |
| **Date of research** | 2026-11-05 |
| **Method** | Same workflow as the YNAB report: question checklist → evidence per question → findings ledger → residual unknowns, then a translation layer for Pluthos Core |
| **Scope** | Features, UI/IA, task-engine logic, data model, sync/API, AI, growth mechanics → mapped to investments and portfolios |

---

## How to read this document

The document has two parts.

- **Part A (§0–§10)** describes TickTick as it ships today.
- **Part B (§11–§18)** turns each TickTick mechanic into a spec for **Pluthos Core Invest**, the investment and portfolio module.

Every finding carries a **confidence tag** and a **source ID** (see §19 Sources).

| Tag | Meaning |
|---|---|
| **OBS** | Observed in a shipped artifact: the JSON schemas of TickTick's MCP server, or the source of an open-source client for TickTick's internal API. |
| **DOC** | Stated by TickTick: website, upgrade page, official blog, help center, release notes, official social account. |
| **3P** | Stated by a third party (reviews, cheat sheets). Plausible but unverified. |
| **INF** | Inference drawn from OBS/DOC evidence. Treat as a hypothesis. |
| **UNK** | Unknown — not established by available evidence (see §18). |
| **REC** | Recommendation for Pluthos Core (Part B). A design decision, not an observation. |

**Evidence limits.**
- No authenticated runtime session was captured, and no TickTick account was created or signed into for this work.
- TickTick's help center (help.ticktick.com) renders client-side and returned empty pages to the fetcher. Help content came from a third-party markdown mirror of that site [D10], the official blog, the upgrade page and a release-notes feed.
- The MCP evidence comes from the TickTick connector attached to this workspace. Only its tool schemas and documentation were read (`get_tool_details`); no tasks, habits or other user data were read or changed.
- The internal-API client [A1] is a 2023 snapshot. Endpoints may have drifted since then.

---

# Part A — TickTick as it ships

## 0. Executive summary

**TickTick**

1. **One primitive, many lenses.** Almost everything is a *task* carrying iCalendar semantics: start/due dates, RFC 5545 `RRULE` recurrence, `TRIGGER` reminders, all-day and floating-time flags, priority, tags and a list. Smart lists, filters, calendar, Kanban, timeline, the Eisenhower Matrix and search are computed views over that one entity. **OBS** [M1] + **DOC** [D1]
2. **Small integer enums do most of the work.** Priority `0/1/3/5`, status `0` active / `2` completed / `−1` abandoned ("Won't Do"), kind `TEXT/NOTE/CHECKLIST`, habit check-in status `0/1/2`, focus type `0` pomodoro / `1` timing. **OBS** [M1]
3. **Feedback loops wrap the task core.** Focus records link to tasks and habits. Habits log a value against a goal with a unit, per day. Countdowns track dates. Statistics, achievements and the Summary report close the loop. **OBS** [M1] / **DOC** [D1][D6][D10]
4. **Capture is nearly frictionless.** Natural-language date parsing, symbol tokens (`*` date, `!` priority, `#` tag, `~`/`^` list, `@` assignee), AI voice that splits several tasks from one utterance, email, browser, Telegram bot, widgets, Siri and MCP. **DOC** [D1][D10][R1] / **3P** [T4]
5. **Freemium by count limits.** Premium is US$49.99/year. Free is capped at 9 lists, 99 tasks per list, 2 reminders per task, 5 habits and 5 countdowns. **DOC** [D2]
6. **2026 direction: AI and customisable lenses.** Release 8.0 (Jan 2026) added suggested tasks and a year-view heatmap. May brought MCP support and AI voice input. September–October brought the AI Assistant. November brought multiple saved Eisenhower Matrix views with their own rules. **DOC** [R1] / **3P** [T1]
7. **Sync is a batch protocol.** One account-wide `batch/check/{checkpoint}` read, batch writes shaped `{add, update, delete}` returning `id2etag` / `id2error`, per-entity `etag` optimistic locking, soft deletes, and gap-based int64 `sortOrder` values in multiples of 2^40. **OBS** [A1][M1]

**For Pluthos Core Invest**

8. **Core proposal:** model every investment *intention* as an **Action** (a TickTick task plus instrument and money fields), and every market fact as an **Event**. Reuse TickTick's proven encodings, and turn its lenses into investment views. **REC**
9. **Five TickTick mechanics map especially well:**
   - Filters → Smart Views and screeners over a portfolio field catalog.
   - Eisenhower Matrix → an Act / Plan / Automate / Drop matrix for portfolio actions.
   - Habits → contribution routines that check themselves in from the transaction ledger.
   - Countdowns → maturities, lock-ups, vesting and tax holding-period thresholds.
   - Calendar → an income and corporate-events calendar.
   **REC**
10. **Guardrails are part of the design.** Reward *process* (contributing, reviewing, journalling), never trading frequency or raw returns. Alerts inform; they don't advise. The AI organises and explains but doesn't execute trades or make personalised recommendations. **REC**

---

## 1. Investigation checklist (final status)

| # | Question | Status | Key evidence |
|---|---|---|---|
| Q1 | What is TickTick, who is it for, how is it priced and distributed? | Answered | D1, D2, D3, T2, R1 |
| Q2 | What are the core entities and their fields? | Answered | M1, A1 |
| Q3 | Task lifecycle: status, completion, Won't Do, subtasks, notes | Answered | M1, D10, T4 |
| Q4 | Recurrence and reminders | Answered | M1, D1, D5 |
| Q5 | Organisation: lists, folders, tags, sections/columns | Answered | M1, A1, T5, T6 |
| Q6 | Smart lists and custom filters | Partially (filter rule storage UNK) | M1, T4, T6, D10, D4 |
| Q7 | Eisenhower Matrix rules and drag behaviour | Partially (default thresholds UNK) | D9, D10, R1, T5 |
| Q8 | Calendar, Kanban, timeline views | Answered | D1, D4, D5, M1, T1 |
| Q9 | Capture: smart recognition, symbols, voice | Answered (symbols 3P) | D10, D5, R1, T4, T5 |
| Q10 | Focus (Pomodoro / stopwatch) | Answered | M1, D5, D10 |
| Q11 | Habits | Answered | M1, D6, D7, D8 |
| Q12 | Countdowns | Answered | M1, D11, R1 |
| Q13 | Statistics and achievements | Partially (score formula UNK) | D1, D2, D4 |
| Q14 | Summary (reports) | Answered | D10, D5 |
| Q15 | Collaboration and activity history | Answered | M1, D2, D4 |
| Q16 | Sync / API | Answered (2023 internal API + 2026 MCP surface) | A1, M1 |
| Q17 | AI and integrations | Answered | R1, T3, D1 |
| Q18 | Growth and monetisation mechanics | Answered | D2, D3, T2 |

---

## 2. Product overview

### 2.1 Positioning
- **Promise:** a to-do list and calendar that keep you organised, plus a built-in productivity toolbox: habit tracker, Pomodoro, Eisenhower Matrix and countdowns. **DOC** [D1]
- **Breadth over depth:** each toolbox module is lighter than a dedicated app. One reviewer calls the habit tracker "rudimentary" next to dedicated trackers. **3P** [T6]
- **No team plan.** TickTick is consumer and prosumer software; collaboration is per shared list. **3P** [T2][T3]

### 2.2 Pricing and limits (as of Nov 2026)

| Item | Free | Premium | Tag |
|---|---|---|---|
| Price | US$0 | **US$49.99 / year** (no monthly plan listed on the upgrade page) | DOC [D2] |
| Lists | 9 | 299 | DOC [D2] |
| Tasks and notes per list | 99 | 999 | DOC [D2] |
| Checklist items per task | 19 | 199 | DOC [D2] |
| Reminders per task | 2 | 5 | DOC [D2] |
| Members per shared list | 2 | 29 | DOC [D2] |
| Attachments uploaded per day | 1 | 199 | DOC [D2] |
| Habits | 5 | 299 | DOC [D2] |
| Countdowns | 5 | 299 | DOC [D2] |
| Calendar views, Eisenhower Matrix, widgets, themes, statistics | Basic | Unlimited | DOC [D2] |
| Always free | Smart recognition (NLP), list and Kanban views, cross-platform sync | — | DOC [D2] |
| Premium-only highlights | Multiple calendar views, task duration, email reminders, AI features | — | DOC [D2] |

- **Price discrepancy:** 2026 third-party reviews still quote US$35.99/year or US$3.99/month [T2][T3]. The official upgrade page currently shows only US$49.99/year, and another 2026 source agrees [T7]. Treat US$49.99 as current. Regional pricing is **UNK**.
- **Lapsed subscriptions:** data is kept, but the user can't add items beyond the free limits until they renew. Refunds are possible within 14 days of purchase. **DOC** [D3]
- **Older premium detail (2020, may be outdated):** custom smart lists, list and task activity history, checklist-item reminders, Pomodoro estimates, weekly focus trends, calendar subscriptions, time blocking ("Arrange Tasks"), and *Plan Your Day* limited to 2 runs per week on free. **DOC** [D4]

### 2.3 Platforms

| Platform | Notes | Tag |
|---|---|---|
| Web, macOS, Windows | Three-column layout; global quick-add shortcut; mini window; menu-bar Pomodoro; sticky notes on desktop | DOC [D1] / 3P [T4][T6] |
| iOS, Android | Widgets; iOS lock-screen pinned reminders; location reminders (iOS only); Live Activities; Siri AI task creation (iOS 27) | DOC [D1][R1] |
| Apple Watch | Sync supported | 3P [T2] |
| MCP server | Lets ChatGPT and Claude manage tasks (since May 2026) | DOC [R1] / OBS [M1] |
| Telegram bot | Forward messages or create tasks (June 2026) | DOC [R1] |
| Other capture | Email plugin, browser right-click, Google Calendar, voice | DOC [D1] |

---

## 3. Mental model — one primitive, many lenses

```mermaid
flowchart LR
    subgraph Capture
        QA[Quick add + smart recognition]
        VO[AI voice input]
        EXT[Email · browser · Telegram · Siri · MCP]
    end
    QA --> T
    VO --> T
    EXT --> T
    T[(Task<br/>dates · RRULE · TRIGGER<br/>priority · tags · list)]
    T --> SL[Smart lists<br/>Today · Tomorrow · Next 7 Days]
    T --> FL[Custom filters]
    T --> CAL[Calendar<br/>day → year]
    T --> KB[Kanban<br/>columns]
    T --> TL[Timeline]
    T --> MX[Eisenhower Matrix]
    T --> FO[Focus sessions]
    FO --> ST[Statistics · achievements]
    T --> SUM[Summary report]
    HB[(Habit + check-ins)] --> ST
    HB --> FO
    CD[(Countdown)] --> CAL
```

Concepts the product enforces (**INF** from the evidence below):

- **Dates are optional but central.** Undated tasks live in lists; dated tasks also appear in smart lists, calendar, timeline and matrix.
- **Everything is a view over the same rows.** Moving a card on a board, dragging in the calendar or dropping into a matrix quadrant writes back fields on the task (`columnId`, dates, priority).
- **"Won't Do" is a first-class outcome**, separate from completion and deletion. **OBS** [M1] / **3P** [T4]
- **Process feedback over output:** focus time, habit streaks and achievements reward consistency rather than the content of the work.

---

## 4. Domain model

### 4.1 Entity-relationship diagram (OBS [M1][A1])

```mermaid
erDiagram
    USER ||--|| INBOX_PROJECT : "inbox{userId}"
    USER ||--o{ PROJECT_GROUP : "folders"
    PROJECT_GROUP ||--o{ PROJECT : contains
    USER ||--o{ PROJECT : owns
    PROJECT ||--o{ COLUMN : "kanban sections"
    PROJECT ||--o{ TASK : contains
    COLUMN ||--o{ TASK : groups
    TASK ||--o{ CHECKLIST_ITEM : items
    TASK ||--o{ TASK : "parentId subtasks"
    TASK }o--o{ TAG : tags
    TAG ||--o{ TAG : "parent (nested)"
    TASK ||--o{ COMMENT : comments
    PROJECT }o--o{ MEMBER : "shared, read/comment/write"
    TASK }o--o| MEMBER : assignee
    USER ||--o{ HABIT : tracks
    HABIT_SECTION ||--o{ HABIT : groups
    HABIT ||--o{ HABIT_CHECKIN_YEAR : "one doc per year"
    HABIT_CHECKIN_YEAR ||--o{ CHECKIN : entries
    USER ||--o{ FOCUS_RECORD : logs
    FOCUS_RECORD }o--o{ TASK : "time slices"
    FOCUS_RECORD }o--o| HABIT : "optional"
    USER ||--o{ COUNTDOWN : tracks
    USER ||--o{ CALENDAR_ACCOUNT : "connected calendars"
    CALENDAR_ACCOUNT ||--o{ CALENDAR_EVENT : "read-only events"
```

### 4.2 Entities and key fields

**Task** — OBS [M1][A1]

| Field | Notes |
|---|---|
| `id` | 24-hex ObjectId string |
| `projectId` | List; the inbox is a pseudo-project `inbox{userId}` [A1] |
| `title`, `content`, `desc` | `content` for TEXT/NOTE; `desc` shown for CHECKLIST |
| `kind` | `TEXT`, `NOTE`, `CHECKLIST`. NOTE tasks can't be parents or subtasks. |
| `status` | `0` active, `2` completed, `−1` abandoned ("Won't Do") |
| `priority` | `0` none, `1` low, `3` medium, `5` high (gaps leave room for future levels — INF) |
| `startDate`, `dueDate` | ISO datetime; `dueDate` doubles as the end of a duration |
| `isAllDay`, `timeZone`, `isFloating` | IANA zone; floating = same wall-clock time in every zone [D5] |
| `reminders[]` | iCalendar triggers: `TRIGGER:-PT60M`, `TRIGGER:-P1DT2H`, `TRIGGER;RELATED=END:-PT15M`, `TRIGGER:PT0S` |
| `repeatFlag` | `RRULE:FREQ=WEEKLY;BYDAY=MO,WE` **or** `ERULE:NAME=CUSTOM;BYDATE=20260325,20260330` (explicit date list) — never both |
| `repeatFrom` | `'0'` due date, `'1'` completion date, `'2'` default |
| `repeatFirstDate`, `exDate[]` | Series anchor and skipped occurrences [A1] |
| `items[]` | Checklist items: `id`, `title`, `status` 0/1, `sortOrder`, optional `startDate`/`isAllDay`/`timeZone` (dated checklist items) |
| `parentId` (+ internal `childIds`) | Subtasks; reparenting goes through a dedicated `batch/taskParent` endpoint [A1] |
| `columnId` | Kanban column |
| `tags[]` | Unique set of tag names |
| `progress` | Integer percentage, set via the "status bar" [D5] |
| `assigneeUsername` | Member of a shared project |
| `completedTime` | Editable only on a closed task; can't be cleared |
| `sortOrder` | int64, see §4.3 |
| `etag` | Optimistic locking token |
| `createdTime`, `modifiedTime`, `creator`, `deleted` (0/1) | Audit and soft delete [A1] |

**Project (list)** — `id`, `name`, `color`, `sortOrder`, `closed` (archived), `groupId` (folder), `viewMode` `list | kanban | timeline`, `permission` `read | comment | write`, `kind` `TASK | NOTE`. The internal API adds `isOwner`, `inAll` (included in "All"), `muted`, `teamId`, `userCount`, `sortType`, `notificationOptions`, `etag`, `modifiedTime`. **OBS** [M1][A1]

**ProjectGroup (folder)** — `id`, `name`, `showAll`, `sortOrder`, `viewMode`. Folders hold lists only; the hierarchy is two levels deep (folder → list). Dragging one list onto another creates a folder. **OBS** [M1] / **3P** [T5]

**Column** — `id`, `name`, `projectId`, `sortOrder`. **OBS** [M1]

**Tag** — `name` (lower-case key), `label` (display), `color` (`#RRGGBB`), `parent` (one nesting level), `sortOrder`, `sortType`, `type` `1` personal / `2` shared. Names are at most 64 characters, with no whitespace or `\ / " # : * ? < > |`. Separate endpoints exist to rename and merge tags. Searching a parent tag returns tasks with its child tags. **OBS** [M1][A1] / **3P** [T6]

**Comment** — `id`, `userId`, `title` (plain text, max 1,024 characters), `createdTime`, `modifiedTime`, `replyCommentId`, `replyUserId` (threaded replies). **OBS** [M1]

**Habit** — `id`, `name`, `iconRes` (custom icons prefixed `txt_` — letter/emoji icons [D8]), `color`, `sortOrder`, `status`, `encouragement`, `type`, `goal`, `step`, `unit`, `repeatRule`, `reminders[]`, `recordEnable` (habit log), `sectionId`, `targetDays`, `targetStartDate` (int `YYYYMMDD`), `exDates[]`, `style`. **OBS** [M1]

**Habit check-in** — stored as **one document per habit per year** (`habitId`, `year`, `checkins[]`). Each entry has `stamp` (int `YYYYMMDD`), `value`, `goal`, `status` (`0` unmarked, `1` not completed, `2` completed), `time`, `opTime`. **OBS** [M1]

**Focus record** — `type` (`0` pomodoro, max 3 h; `1` timing/stopwatch, max 12 h), `startTime`, `endTime`, `pauseDuration` (s), `adjustTime` (s), `duration`, `note`, `taskId`, `tasks[]` (per-task slices with `taskId` / `habitId` / `timerId`, `timerName`, `startTime`, `endTime`), `status`, `added` (manual record), `relationType[]`, `etag`, `etimestamp`. Queries are capped at a one-month range. **OBS** [M1]

**Countdown** — `type`, `name`, `date` (int `yyyyMMdd`), `ignoreYear` (annual), `showCalendarType`, `reminders[]`, `annoyingAlert` (constant reminder), `repeatFlag`, `remark`, `showRemark`, `status`, `sortOrder`, `style`, `styleColor[]`, `iconRes`, `color`, `dateDisplayFormat`, `timerMode`, `showAge`, `daysOption`, `createdTime`, `modifiedTime`. **OBS** [M1]

**Calendar event (connected calendars, read-only)** — `accountId`, `calendarId`, `calendarName`, `uid`, `title`, `content`, `startTime`, `endTime`, `isAllDay`, `timeZone`, `location`, `repeatFlag`, `recurrence`, `originalStartTime`, `exDates[]`. Queries are capped at three months and return `status` `complete | partial | failed` with per-account error codes. **OBS** [M1]

### 4.3 Encodings worth copying
| Encoding | Detail | Tag |
|---|---|---|
| IDs | 24-hex MongoDB ObjectIds (time-ordered) | OBS [M1] |
| Ordering | `sortOrder` int64 in multiples of 2^40 (`-1099511627776`, `-2199023255552`, `-3298534883328`…); new items get a lower value so they sort first. The gaps leave about 2^40 midpoint insertions between neighbours. | OBS [A1] / INF |
| Dates | `2021-01-13T08:00:00.000+0000` strings plus an IANA `timeZone`; day-level data as integer stamps (`20260401`) | OBS [A1][M1] |
| Reminders | iCalendar `TRIGGER` durations relative to start, or to end with `RELATED=END` | OBS [M1] |
| Recurrence | RFC 5545 `RRULE`, or an explicit-dates `ERULE` | OBS [M1] |
| Concurrency | `etag` per entity; batch write responses return `id2etag` and `id2error` | OBS [A1][M1] |
| Deletes | `deleted` flag (Trash) rather than hard deletes | OBS [A1] |

---

## 5. Engine logic

### 5.1 Task lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active: create (quick add, voice, email, MCP)
    Active --> Active: edit · move list · reschedule · drag in view
    Active --> Completed: complete (status 2, completedTime set)
    Active --> WontDo: won't do (status -1)
    Completed --> Active: undo / uncheck
    WontDo --> Active: restore
    Active --> Trash: delete (deleted = 1)
    Completed --> Trash: delete
    Trash --> Active: restore
    Trash --> [*]: empty trash
    Completed --> NextOccurrence: if repeatFlag set
    NextOccurrence --> Active: next instance generated
```

- **Completing a recurring task** closes the current instance and produces the next one. Whether the next date is computed from the due date or from the completion date is a per-task choice (`repeatFrom`; "Repeat Type" in the UI). **OBS** [M1] / **DOC** [D5]
- **Subtasks** use `parentId`. NOTE tasks can't take part in hierarchies, and a task with subtasks can't be converted to a note. **OBS** [M1] / **DOC** [D10]
- **Conversions:** task → event or note (Aug 2026). Converted items stay in their original list. **DOC** [R1][D10]
- **Completed / Won't Do / Trash** each have their own smart list. **3P** [T4]

### 5.2 Recurrence engine (reconstructed — INF from OBS [M1][A1] and DOC [D5])

```text
on complete(task t):
    if t.repeatFlag is empty: t.status = 2; return
    anchor = (t.repeatFrom == '1') ? now()            -- "from completion date"
                                   : t.dueDate         -- "from due date" (default)
    if t.repeatFlag starts with 'ERULE':
        next = first date in BYDATE list > anchor
    else:
        next = rrule(t.repeatFlag, dtstart = t.repeatFirstDate)
                 .after(anchor, excluding t.exDate[])
    if next is null: t.status = 2; return             -- series ended (COUNT/UNTIL)
    record completion of this instance (completed list, statistics)
    shift startDate/dueDate by (next − t.dueDate), keeping duration
    reset checklist items to status 0
    t.status stays 0                                  -- same task row rolls forward

on skip(task t):
    t.exDate.append(current occurrence); roll forward without a completion record
```
Whether completed instances are stored as separate rows or as history on the same row is **UNK**.

### 5.3 Reminder engine
| Aspect | Behaviour | Tag |
|---|---|---|
| Trigger syntax | `TRIGGER[;RELATED=START|END]:[-]P…` — before or after start, or relative to end ("end-time notices") | OBS [M1] / DOC [D1] |
| Default reminder | New tasks get a default offset (on time, 15 min, 30 min before…) | DOC [D5] |
| Constant reminder | Keeps alerting until completed (`annoyingAlert`); configurable separately for tasks, habits and countdowns (May–Jun 2026) | DOC [D1][R1] / OBS [M1] |
| Channels | Push, email (Premium), location (iOS only), lock-screen pinned (iOS), Live Activities | DOC [D1][D2][R1] |
| Daily notification | Daily digest of completed and open tasks at a set time, optionally skipping weekends | DOC [D5] |
| Checklist-item reminders | Dated checklist items can remind (Premium) | DOC [D4] / OBS [M1] |
| Time zones | Fixed time follows the zone it was set in; floating keeps the same wall-clock time when travelling | DOC [D5] / OBS [M1] |
| Smart recognition | Ambiguous times resolve to the next valid occurrence ("remind me at 9pm" at 4pm → 9pm today); recognition also picks up repeats, early reminders and postponed reminders | DOC [D10] |

```text
fire_time(task, trigger):                        -- INF
    base = trigger.related == END ? task.dueDate : (task.startDate ?? task.dueDate)
    if task.isAllDay: base = local_midnight(base) + user.allDayReminderTime
    if task.isFloating: interpret base in device's current zone
    else:               interpret base in task.timeZone
    return base + trigger.offset                  -- negative offset = before
```

### 5.4 Smart lists and custom filters

**Built-in smart lists** (keyboard navigation `G` + letter — **3P** [T4]): All, Today, Tomorrow, Next 7 Days, Assigned to Me, Inbox, Completed, Won't Do, Summary, Trash. Each can be shown or hidden in settings (Summary via *Settings → Functions → Smart Lists*). **DOC** [D10] / **3P** [T5]

| Smart list | Definition (INF) |
|---|---|
| Today | status = 0 and start/due ≤ end of today (overdue included) |
| Tomorrow | due on tomorrow's date |
| Next 7 Days | due today … today + 6, grouped by day |
| Assigned to Me | `assigneeUsername` = me in shared lists |
| Inbox | `projectId` = `inbox{userId}` |
| All | every active task in lists with `inAll = true` |

**Custom filters (Premium):** normal mode picks lists, tags, dates, priorities and so on. Advanced mode combines up to 3 conditions with AND/OR. Filters can use the timeline view; the built-in Today/Tomorrow/Next 7 Days lists can't. **3P** [T6] / **DOC** [D4][D10]

The MCP filter shows the field set the server indexes: `startDate`, `endDate`, `projectIds[]`, `priority[]`, `tag[]`, `kind[]`, `status[]`, plus time shortcuts `today`, `tomorrow`, `last24hour`, `next24hour`, `last7day`, `next7day`. **OBS** [M1]

How filter rules are stored is **UNK**.

### 5.5 Eisenhower Matrix
| Aspect | Behaviour | Tag |
|---|---|---|
| Access | Off by default; enabled as a tab (*Settings → Tab Bar*) | DOC [D9] / 3P [T5] |
| Placement | Tasks are sorted into four quadrants automatically from their **time and priority**; priority labels stay in sync with the matrix | DOC [D9] / 3P [T5] |
| Rules | Preset rules per quadrant, editable by the user | DOC [D9][D10] |
| Multiple views | Since 2 Nov 2026 users can save several matrices, each with its own rules (e.g. work, personal, per project) via *… → Manage View* | DOC [R1] |
| Interaction | Long-press and drag between quadrants | DOC [D10] |
| Tier | Basic on free, unlimited on Premium | DOC [D2] |
| Default rule thresholds; which field a drag writes | Not documented in retrievable sources; most likely priority, given the label sync | UNK / INF |

### 5.6 Views

| View | Behaviour | Tag |
|---|---|---|
| **List** | Three columns: navigation, task list, task detail (notes, images, Markdown). Group by date, priority, list, tag or created time; sort by date, title, priority, created or modified time, newest or oldest first (Jul–Sep 2026). Mobile and desktop can keep separate view settings (Jun 2026). | DOC [D1][R1] |
| **Kanban** | Columns per project (`columnId`, ordered by `sortOrder`), showing progress and status; free | DOC [D1][D2] / OBS [M1] |
| **Timeline** | Lightweight Gantt: tasks drawn by duration and draggable to retime; available on lists and filters | DOC [D1][D10] |
| **Calendar** | Day, 3-day, week, multi-day, multi-week, month, agenda, year (year view with heatmap since 8.0; task previews in year view since Jun 2026). Colour by list, tag or priority. Hidden early/late hour slots can be dragged open. Configurable week and year start. Pinch-to-zoom month view. | DOC [D1][D5][R1] / 3P [T1] |
| **Time blocking** | "Arrange Tasks" — drag undated tasks into calendar slots | DOC [D4] |
| **Calendar subscriptions** | Google, Outlook and other calendars shown alongside tasks; events are read-only | DOC [D4] / OBS [M1] |

### 5.7 Capture: smart recognition and symbols

```mermaid
flowchart LR
    IN[Typed or spoken text] --> TOK[Tokenise]
    TOK --> SYM{Symbol tokens}
    SYM -->|"* date"| D[Date picker / phrase]
    SYM -->|"! priority"| P[Priority]
    SYM -->|"# tag"| TG[Tags]
    SYM -->|"~ or ^ list"| L[List]
    SYM -->|"@ member"| A[Assignee]
    TOK --> NLP[Date / time / repeat / reminder recogniser]
    NLP --> HL[Highlight recognised phrase<br/>tap to revert to text]
    HL --> STRIP{Remove date text<br/>from title?}
    STRIP --> TASK[(Task)]
    D --> TASK
    P --> TASK
    TG --> TASK
    L --> TASK
    A --> TASK
    VOICE[AI voice capture] -->|split into several tasks| TASK
```

- **Recognition:** dates, times, repeats, early and postponed reminders, in English and several other languages. The user chooses whether the recognised date text is removed from the title. **DOC** [D10] / **3P** [T2]
- **Symbols:** `*` date, `!` priority, `#` tag, `~` or `^` list, `@` assignee. **3P** [T4][T5]
- **AI voice capture (May 2026):** recognises date, list, tags and priority, and splits several tasks spoken in one utterance. **DOC** [R1] / **3P** [T3]
- **Draggable "+" on mobile:** drop the add button where the task should go, e.g. under a parent. **DOC** [D5]

### 5.8 Focus (Pomodoro and stopwatch)
| Aspect | Behaviour | Tag |
|---|---|---|
| Modes | Pomodoro (25 / 5, long break after 4) and stopwatch ("timing") | DOC [D10] / OBS [M1] |
| Linking | A session can cover several tasks in sequence (`tasks[]` slices), or a habit | OBS [M1] |
| Estimate vs actual | Estimate a task in Pomos or as a duration; actual focus time appears next to it | DOC [D5][D4] |
| Corrections | Pauses and manual adjustments stored (`pauseDuration`, `adjustTime`); records can be added after the fact (`added`) | OBS [M1] |
| Ambient | White noise; timer in the menu bar and the browser tab title | DOC [D4][R1] / 3P [T6] |
| Statistics | Focus statistics for all users; weekly trends on Premium (2020) | DOC [D4] |

### 5.9 Habits
| Aspect | Behaviour | Tag |
|---|---|---|
| Goal types | "Achieve it all" (one check per day) or "Reach a certain amount" (`goal`, `step`, `unit`) | DOC [D6] / OBS [M1] |
| Check-in modes | **Auto** (adds a fixed `step` per check-in), **Manual** (enter the amount), **Complete all** | DOC [D6] |
| Frequency | Specific weekdays; N times per week; every N days | DOC [D7][D8] |
| Reminders | Up to 10 per habit | DOC [D7] |
| States | Unmarked, Unachieved, Completed (0 / 1 / 2) | DOC [D8] / OBS [M1] |
| Streaks | Toggle between current streak and total days | DOC [D5][D8] |
| Log | Optional journal entry per check-in, with emoticons (`recordEnable`) | DOC [D8] / OBS [M1] |
| Organisation | Sections (`sectionId`), gallery templates (Life, Health, Sports, Mindset), custom letter/emoji icons, custom colours (8.0) | DOC [D8] / OBS [M1] / 3P [T1] |
| Targets | `targetDays` from `targetStartDate` (e.g. a 21-day challenge) | OBS [M1] |
| Sharing | Shareable image of the day count | DOC [D8] |

```text
current_streak(habit, today):                     -- INF
    n = 0
    for d in scheduled_dates(habit.repeatRule, until=today, reverse=True):
        if d in habit.exDates: continue          -- skipped dates don't break the streak
        c = checkin(habit, d)
        if c.status == 2 or (c.value >= c.goal): n += 1
        elif d == today and c.status == 0: continue   -- today not yet due
        else: break
    return n
```

### 5.10 Countdowns
- **Purpose:** birthdays, anniversaries, exams and deadlines. Launched as a beta in April 2025 (iOS TestFlight and web first). **DOC** [D11]
- **Model:** a target date with yearly repeat (`ignoreYear` / `repeatFlag`), reminders, constant alert, remark, style and colours, display format, count-up options (`timerMode`, `showAge`, `daysOption`). **OBS** [M1]
- **Related:** a "countdown mode" on any task's due date toggles between the date and the days remaining. **DOC** [D5]

### 5.11 Statistics, achievements and planning aids
| Feature | Behaviour | Tag |
|---|---|---|
| Statistics | Tasks completed, focus time, habit logs; Basic on free, unlimited on Premium | DOC [D1][D2] |
| Achievements | Help-center sections "Achievements and Statistics" and "Badges" exist; scoring rules not retrievable | DOC (titles) [D10] / UNK |
| Plan Your Day | Guided walk through overdue and today's tasks: reschedule, complete or delete each | DOC [D5] |
| Suggested Tasks | Since 8.0: proposes unfinished tasks to focus on next | 3P [T1][T2] |
| Year heatmap | Twelve-month activity summary in the calendar | 3P [T1] |

### 5.12 Summary (reports)
- **Inputs:** date range, lists, status; under *More*, priority and tags. **DOC** [D10]
- **Shape:** group by status or list, choose fields (status, progress, tags, completion date), sort order. **DOC** [D10]
- **Templates:** save a filter configuration as a summary template. **DOC** [D10]
- **Output:** share as text or image, save as a note, print. **DOC** [D10][D5]

### 5.13 Collaboration and history
- **Shared lists** with `read`, `comment` or `write` permission; 2 members on free, 29 on Premium. **OBS** [M1] / **DOC** [D2]
- **Assignment** to project members, and an "Assigned to Me" smart list. **OBS** [M1] / **3P** [T4]
- **Comments** are plain text with threaded replies. **OBS** [M1]
- **List and task activity history** shows who changed what and when (Premium). **DOC** [D4]
- **Shared tags** (`type 2`). **OBS** [M1]

### 5.14 Notes, templates, editor
- **Notes** are items without completion (`kind NOTE`); a whole list can be a note list (`project.kind NOTE`). **OBS** [M1] / **DOC** [D10]
- **Templates** for tasks and notes: searchable, drag-to-reorder, usable from the slash menu and the calendar (June 2026). **DOC** [R1][D10]
- **Markdown editor:** hidden formatting marks, highlight colours, collapsible headings, one-click code copy (Jun–Sep 2026). **DOC** [R1]
- **Task links:** paste one task's link into another's description to jump between them. **DOC** [D5]

---

## 6. UI / UX spec

### 6.1 Desktop and web

```
┌────┬─────────────────────┬──────────────────────────────────┬──────────────────────────┐
│ ☑  │ ☀ Today          5  │  Today                  ⋯  ⚙ view │ ☐  Tue 4 Nov, 15:00  ⚑▾  │
│ 📅 │ ☼ Tomorrow       2  │ ┌──────────────────────────────┐ │ Prepare quarterly review │
│ ⊞  │ 7 Next 7 Days   11  │ │ + Add task to "Inbox"        │ │ ──────────────────────── │
│ ⏱  │ 👤 Assigned to me    │ └──────────────────────────────┘ │ ☐ Pull last quarter data │
│ ✓  │ 📥 Inbox         3  │ ▾ Overdue                        │ ☐ Draft summary          │
│ ⏳  │ ─────────────────── │   ☐ Pay invoice      Yesterday ⚑ │ ☑ Book meeting room      │
│ 🔍 │ ▾ Work (folder)      │ ▾ Today                          │                          │
│    │    Projects          │   ☐ Prepare quarterly…  15:00 ⚑ │ Markdown notes…          │
│    │    Meetings          │   ☐ Call supplier       17:30   │                          │
│    │ ▾ Personal           │   ☐ Gym  #health                 │ # tags   📎 attachments  │
│    │ ─────────────────── │                                  │ 💬 comments · activity   │
│    │ Filters  ▸ Someday   │                                  │                          │
│ ⚙  │ Tags ▸ #health …     │                                  │                          │
│    │ ✔ Completed · Won't Do · 🗑 Trash                        │                          │
└────┴─────────────────────┴──────────────────────────────────┴──────────────────────────┘
```
*Reconstruction from documentation, not a screenshot (INF). The left rail holds the enabled modules (Tasks, Calendar, Matrix, Focus, Habit, Countdown, Search, AI Assistant), configured under Settings → Tab Bar / Features. **DOC** [D9][R1]*

| Area | Contents | Tag |
|---|---|---|
| Module rail | One icon per enabled module; on/off per user | DOC [D9][R1] / 3P [T5] |
| Sidebar | Smart lists → folders and lists → filters → tags → Completed / Won't Do / Trash; per-list backgrounds and colours | DOC [D1][T1] |
| Task list | Quick-add bar at the top, groups and sections, inline date and priority chips, drag to reorder or reparent | DOC [D1][D5] |
| Detail pane | Date and priority row, title, Markdown or checklist body, subtasks, tags, attachments, comments, activity | DOC [D1][D4] |
| Command menu | `⌘K`; `?` lists shortcuts | 3P [T4] |

### 6.2 Mobile
- A **bottom tab bar** built from the enabled modules (Settings → Tab Bar). **DOC** [D9][R1]
- The **Tasks tab** has a list drawer and a floating "+" that can be dragged into place. **DOC** [D5]
- **Quick add** accepts the symbol tokens and smart recognition of §5.7; long-pressing "+" starts voice input. **3P** [T5]
- **Gestures:** custom left and right swipe actions [D5]; long-press to drag, including in the matrix [D10].
- **Plan Your Day** is a button at the top of Today. **DOC** [D5]
- **System surfaces:** widgets (extra-large on iOS 27), Live Activities in landscape and StandBy, Siri AI task creation. **DOC** [R1]

### 6.3 Interaction patterns worth noting
| Pattern | Why it matters | Tag |
|---|---|---|
| Recognised phrases are highlighted and reversible | The user trusts NLP because they can undo it with one tap | DOC [D5] |
| Every view writes back to the same fields | Drag in calendar = date; drag across Kanban = `columnId`; drag in matrix = priority (INF) | DOC [D1] / OBS [M1] |
| Separate "Won't Do" outcome | Keeps completion statistics honest | OBS [M1] |
| Estimate vs actual | Calibrates planning without extra input | DOC [D5] |
| Daily digest, Plan Your Day, suggested tasks | Habit-forming daily touchpoints | DOC [D5] / 3P [T1] |
| Keyboard-first desktop | `G`+letter navigation, `⌘K`, `Ctrl/⌘ 0–3` priority, `Ctrl/⌘ 1–3` today/tomorrow/next week | 3P [T4] |
| Personalisation | 40+ themes, list backgrounds, modern interface style, font sizes, custom date formats | DOC [D1][R1] / 3P [T1] |

---

## 7. Sync and API architecture

### 7.1 Internal API (web client protocol, 2023 snapshot — OBS [A1])
| Call | Purpose |
|---|---|
| `GET /api/v2/batch/check/0` | Full account state: `inboxId`, `projectGroups`, `projectProfiles`, `syncTaskBean.update[]` (open tasks), `tags` |
| `POST /api/v2/batch/task` | `{add:[…], update:[…], delete:[…]}` → `{id2etag:{id:etag}, id2error:{}}` |
| `POST /api/v2/batch/project`, `/batch/projectGroup`, `/batch/tag` | Same batch shape per entity |
| `POST /api/v2/batch/taskProject` | Move tasks between lists (`fromProjectId`, `toProjectId`) |
| `POST /api/v2/batch/taskParent` | Set or clear subtask parent |
| `POST /api/v2/tag/rename`, `/tag/merge` | Tag maintenance |
| `GET /api/v2/project/all/completed` | Completed tasks in a date window |
| `GET /api/v2/user/preferences/settings` | Time zone, profile id, settings |

The path parameter `check/{checkpoint}` suggests that a non-zero checkpoint returns only changes since that point (**INF**). Batches carry many entities per request, which keeps chatty edits like drag-reordering cheap (**INF**).

### 7.2 MCP surface (May 2026 → today — OBS [M1])
| Area | Tools |
|---|---|
| Tasks | `create_task`, `update_task` (null clears selected fields), `batch_add_tasks`, `batch_update_tasks`, `complete_task`, `complete_tasks_in_project`, `move_task`, `delete_task`, `get_task_by_id`, `filter_tasks`, `search`, `list_undone_tasks_by_date`, `list_undone_tasks_by_time_query`, `list_completed_tasks_by_date`, `complete_checklist_item` |
| Projects | `list_projects`, `get_project_by_id`, `get_project_with_undone_tasks`, `create/update_project`, project groups, columns, members, `assign_task` / `unassign_task` |
| Tags | `list_tags`, `create_tag`, `update_tag`, `rename_tag`, `delete_tag` |
| Comments | `add_comment`, `get_comment`, `delete_comment` |
| Habits | `list_habits`, `get_habit`, `create/update_habit`, `list_habit_sections`, `get_habit_checkins`, `upsert_habit_checkins` |
| Focus | `create_focus`, `get_focus`, `get_focuses_by_time` (≤ 1 month), `update/delete_focus` |
| Other | `list_countdowns`, `list_calendar_accounts`, `query_calendar_events` (≤ 3 months), `get_user_preference` |

Every time-sensitive tool takes a `client_timezone` that overrides the stored preference — a clean answer to "whose today is it?". **OBS** [M1]

### 7.3 Client architecture
- The web, desktop and mobile technology stacks are **UNK**.
- Offline-capable local stores fed by the batch-check protocol, with optimistic writes reconciled through `id2etag` / `id2error`, are consistent with the evidence (**INF**).
- **Backups** are generated from the web app's *Settings → Backup & Restore*. **DOC** [D10]

---

## 8. AI and integrations
| Capability | Detail | Tag |
|---|---|---|
| AI Assistant (Sep–Oct 2026) | Creates tasks, breaks down projects, organises lists and reviews progress from natural-language requests; enabled as a tab on mobile or under Settings → Features on desktop | DOC [R1] |
| AI voice capture (May 2026) | Parses date, list, tags and priority; splits multiple tasks | DOC [R1] / 3P [T3] |
| Recording summary | Transcribes audio attachments and generates a one-click summary | DOC [R1] |
| MCP server | ChatGPT, Claude and other agents manage tasks, habits, focus, countdowns and calendars | DOC [R1] / OBS [M1] |
| Suggested Tasks | Recommends unfinished tasks for today (8.0) | 3P [T1][T2] |
| Integrations | Calendar subscriptions, Notion, Telegram bot, email plugin, browser, Siri / Shortcuts | DOC [D1][R1] |
| AI quotas and model providers | Not published in retrievable sources | UNK |

---

## 9. Recent change timeline (2025 → Nov 2026)
| Date | Change | Tag |
|---|---|---|
| 2025-04 | Countdown beta (iOS TestFlight and web) | DOC [D11] |
| 2026-01 | **TickTick 8.0**: suggested tasks, year view with heatmap, list backgrounds, custom habit and countdown colours, modern interface style, pinch-to-zoom month view, new desktop task cards | 3P [T1][T2] |
| 2026-05 | **MCP support**; AI voice input; audio transcription and summaries; constant reminder for tasks, habits and countdowns; custom date formats; focus timer in the browser tab | DOC [R1] |
| 2026-06 | Telegram bot; search filters; year-view task previews; searchable templates and slash-menu templates; separate mobile and desktop list views; calendar shortcuts | DOC [R1] |
| 2026-07 | Group by created time; sort by created or modified time; newest-first ordering | DOC [R1] |
| 2026-08 | Convert task → event or note | DOC [R1] |
| 2026-09 | **AI Assistant**; Markdown editor upgrades; smaller font sizes | DOC [R1] |
| 2026-10 | AI Assistant general launch; iOS 27: Siri AI task creation, extra-large widgets, Live Activities in landscape and StandBy | DOC [R1] |
| 2026-11-02 | **Multiple Eisenhower Matrix views** with their own rules | DOC [R1] |

Direction of travel (**INF**): AI layered on top of a stable data model; more customisable lenses (matrix views, view settings per device); more capture channels (voice, Telegram, Siri, MCP).

---

## 10. Growth and monetisation mechanics
| Lever | Detail | Tag |
|---|---|---|
| Generous free core | NLP, lists, Kanban and sync are free, so the habit forms before the paywall | DOC [D2] |
| Count-based limits | Lists, tasks per list, reminders, members, habits, countdowns, attachments | DOC [D2] |
| Feature tiers | Calendar views, matrix, widgets, themes and statistics: "basic" vs "unlimited" | DOC [D2] |
| Graceful lapse | Data stays readable; creation is blocked over the limits | DOC [D3] |
| Education pricing | Student discount program (about 25% per a 2026 review) | 3P [T2] |
| Self-expression | Themes, list backgrounds, icons, colours | DOC [D1] / 3P [T1] |
| Daily touchpoints | Daily notification, Plan Your Day, widgets, Live Activities | DOC [D5][R1] |
| Shareables | Habit day-count images; summaries as images | DOC [D8][D10] |

---

# Part B — Pluthos Core Invest: TickTick's mechanics applied to investments and portfolios

Everything in Part B is **REC** (a design proposal) unless it cites a TickTick source.

## 11. Translation map

| TickTick | Pluthos Core Invest | Why it fits |
|---|---|---|
| Task | **Action** — an intention about money: buy, sell, contribute, rebalance, review, research | Same lifecycle, dates, recurrence, reminders and priority |
| Note (`kind NOTE`) | **Journal entry / investment thesis** | A record without completion |
| Checklist | **Pre-trade and review checklists** | Structured steps inside one action |
| Subtasks | **Child trades of a rebalance** | A parent with measurable progress |
| List (project) | **Portfolio** ("Long-term ETFs", "Pension", "Crypto") | The main container |
| Folder (project group) | **Portfolio group** ("Retirement", "Household") | Two-level hierarchy is enough |
| Inbox | **Inbox** — quick-adds without a portfolio, plus imported trades that need a decision | One place for "unsorted" |
| Nested tags | **Nested tags** — strategy (`#core`, `#satellite`), theme (`#dividend`), region | Cross-cutting slices |
| Kanban columns | **Idea pipeline stages** | Ideas move through research → thesis → position |
| Timeline | **Holding and goal timeline** | Positions and goals have durations |
| Calendar | **Financial calendar** — dividends, earnings, coupons, maturities, contributions, tax deadlines | Money events are dated |
| Calendar subscriptions | **Market-event feeds** in, **ICS export** out | |
| Today / Next 7 Days | **Today / This Week** — due actions, events and triggered alerts | Daily entry point |
| Custom filters | **Smart Views** — screeners over holdings, actions, events and transactions | Same rule engine, richer fields |
| Eisenhower Matrix | **Act · Plan · Automate · Drop** matrix | Triage for portfolio work |
| Reminders (`TRIGGER`) | **Time reminders** plus **condition alerts** (price, drift, drawdown) | Markets need conditions, not just clocks |
| Constant reminder | **Persistent alert** until acknowledged | For must-not-miss events |
| Habits | **Routines** — contribution plans (DCA), review cadences | Goal + unit + period = contribution |
| Habit "Auto" check-in | **Ledger-matched check-in** | Real transactions prove the habit |
| Focus | **Research and review sessions** | Time spent thinking before acting |
| Countdowns | **Maturities, lock-ups, vesting, tax holding thresholds, goal dates** | Investments have deadlines |
| Statistics | **Portfolio analytics + process statistics** | |
| Achievements, badges | **Discipline score and milestones** (process only) | Reward behaviour that compounds |
| Summary | **Portfolio report** (monthly, quarterly, annual) | |
| Plan Your Day, Suggested Tasks | **Daily brief and weekly review** | Habit-forming touchpoint |
| Smart recognition and symbols | **Investment quick-add grammar** (`$ticker`, amounts, prices) | Fast capture of intentions |
| Shared lists and permissions | **Shared portfolios** (partner, advisor, accountant) | `read / comment / write` already fits |
| AI Assistant, MCP | **Pluthos Core AI, Pluthos Core MCP** | Natural-language layer over a strict engine |
| Won't Do | **Passed** — abandoned idea with a reason | Honest record of decisions not taken |
| Templates | **Model portfolios, checklists, thesis and report templates** | |
| Year heatmap | **Contribution, income or return heatmap** | |
| Widgets, Live Activities | **Net-worth widget (hide amounts)**, running-session Live Activity | |

**Container rule:** each account belongs to exactly one portfolio, just as each task belongs to one list. Strategy splits inside an account (core vs satellite) use tags and Smart Views, not a second container. That keeps position and performance maths unambiguous.

---

## 12. Domain model

### 12.1 Entity-relationship diagram

```mermaid
erDiagram
    USER ||--o{ PORTFOLIO_GROUP : folders
    PORTFOLIO_GROUP ||--o{ PORTFOLIO : contains
    PORTFOLIO ||--o{ ACCOUNT : contains
    PORTFOLIO ||--o{ TARGET_ALLOCATION : "model weights"
    ACCOUNT ||--o{ LEDGER_TXN : "append-only ledger"
    INSTRUMENT ||--o{ LEDGER_TXN : traded
    LEDGER_TXN ||--o{ LOT : "opens / closes"
    INSTRUMENT ||--o{ PRICE : "quotes"
    INSTRUMENT ||--o{ MARKET_EVENT : "dividends, earnings, coupons"
    PORTFOLIO ||--o{ ACTION : contains
    PIPELINE_STAGE ||--o{ ACTION : groups
    ACTION ||--o{ ACTION_ITEM : checklist
    ACTION ||--o{ ACTION : "children (rebalance)"
    ACTION }o--o| INSTRUMENT : about
    ACTION }o--o{ LEDGER_TXN : "fulfilled by"
    ACTION }o--o{ TAG : tags
    TAG ||--o{ TAG : "parent"
    ACTION ||--o{ COMMENT : comments
    ALERT_RULE ||--o{ ALERT_EVENT : fires
    ALERT_EVENT |o--o| ACTION : spawns
    ROUTINE ||--o{ ROUTINE_CHECKIN : periods
    ROUTINE_CHECKIN }o--o{ LEDGER_TXN : "auto-matched"
    SESSION }o--o{ ACTION : "time slices"
    SESSION }o--o{ INSTRUMENT : researched
    COUNTDOWN }o--o| LOT : "tax threshold"
    COUNTDOWN }o--o| INSTRUMENT : "maturity"
    PORTFOLIO }o--o{ MEMBER : "read / comment / write"
    USER ||--o{ SAVED_VIEW : "smart views"
    USER ||--o{ MATRIX_VIEW : matrices
```

### 12.2 Key entities

**Action** (TickTick Task + money fields)

| Field | Type / values | Origin |
|---|---|---|
| `id`, `portfolioId`, `stageId` (Kanban), `parentId` | UUIDv7 | TickTick `projectId`, `columnId`, `parentId` |
| `kind` | `TRADE`, `CONTRIBUTE`, `REBALANCE`, `REVIEW`, `RESEARCH`, `NOTE`, `CHECKLIST` | TickTick `kind`, extended |
| `status` | `0` open, `2` done, `−1` passed (with `passReason`) | TickTick `status` |
| `priority` | `0/1/3/5` (= conviction or importance) | TickTick `priority` |
| `startDate`, `dueDate`, `isAllDay`, `timeZone`, `isFloating` | as TickTick | TickTick |
| `repeatFlag`, `repeatFrom`, `exDate[]` | RRULE / ERULE; `'0'` due, `'1'` completion | TickTick |
| `reminders[]` | iCalendar `TRIGGER` strings | TickTick |
| `tags[]`, `items[]`, `progress`, `assigneeId`, `sortOrder`, `etag`, `deleted` | as TickTick | TickTick |
| `instrumentId`, `accountId` | references | new |
| `side` | `BUY`, `SELL` (TRADE only) | new |
| `plannedQty` | decimal | new |
| `plannedAmountMinor`, `currency` | integer minor units + ISO 4217 | new (YNAB lesson) |
| `limitPrice` | decimal, instrument currency | new |
| `linkedTxnIds[]` | ledger transactions that fulfilled it | new |
| `triggerRuleId` | alert that created it | new |
| `noteId` | thesis or journal entry | new |
| `estimatedMinutes` | for research and review | TickTick Pomo estimate |
| `passReason` | `PRICE_MOVED`, `THESIS_BROKEN`, `NO_CASH`, `CHANGED_MIND`, `OTHER` | new |

**Instrument** — `id`, `isin`, `symbol`, `mic` (exchange), `name`, `assetClass` (`EQUITY`, `ETF`, `FUND`, `BOND`, `CRYPTO`, `CASH`, `REAL_ESTATE`, `OTHER`), `currency`, `quantityScale`, `priceScale`, bond terms (`couponRate`, `couponFrequency`, `maturityDate`), `issuerId`, `sector`, `region`.

**LedgerTxn** (append-only) — `id`, `accountId`, `instrumentId?`, `type` (`DEPOSIT`, `WITHDRAWAL`, `BUY`, `SELL`, `DIVIDEND`, `INTEREST`, `FEE`, `TAX`, `SPLIT`, `TRANSFER_IN`, `TRANSFER_OUT`, `FX`), `tradeDate`, `settleDate`, `qty`, `price`, `amountMinor`, `currency`, `fxRateToBase`, `feeMinor`, `taxMinor`, `importId`, `source`, `correctsTxnId?` (corrections are new rows, never edits).

**Lot** — `id`, `accountId`, `instrumentId`, `openTxnId`, `openDate`, `openQty`, `remainingQty`, `costMinor`, `closedBy[]` (`{txnId, qty, proceedsMinor, realisedMinor}`).

**AlertRule** — `id`, `scope` (`INSTRUMENT | POSITION | PORTFOLIO`), `scopeId`, `condition` (rule AST, §13.6), `resetCondition?`, `hysteresisPct`, `cooldownMin`, `constant`, `channels[]` (`PUSH`, `EMAIL`), `quietHours`, `marketHoursOnly`, `maxStalenessMin`, `expiresAt`, `oneShot`, `spawnAction` (template), `status`.

**Routine** (TickTick Habit) — `id`, `name`, `kind` (`CONTRIBUTE`, `REVIEW`, `CUSTOM`), `repeatRule` (RRULE), `goal`, `unit` (currency or `times`), `step`, `checkinMode` (`AUTO_LEDGER`, `MANUAL`, `COMPLETE_ALL`), `basis` (`DEPOSIT` or `BUY` — what counts as contributing), `scope` (portfolio, accounts, instruments + split weights), `reminders[]`, `exDates[]`, `targetPeriods`, `targetStart`, `sectionId`, `recordEnable`, `color`, `icon`.

**RoutineCheckin** — `routineId`, `stamp` (int `yyyyMMdd`, first day of period), `value` (minor units or count), `goal`, `status` (`0` open, `1` missed, `2` done), `linkedTxnIds[]`, `note`.

**Session** (TickTick Focus) — `id`, `type` (`0` timed block, `1` stopwatch), `startTime`, `endTime`, `pauseSec`, `adjustSec`, `slices[]` (`{actionId?, instrumentId?, routineId?, start, end}`), `noteId?`.

**Countdown** — `id`, `type` (`MATURITY`, `LOCKUP`, `VESTING`, `TAX_THRESHOLD`, `GOAL_DATE`, `CUSTOM`, `COUNT_UP`), `date` (int `yyyyMMdd`), `ignoreYear`, `sourceRef` (lot, instrument, goal), `reminders[]`, `constant`, `remark`, `style`, `color`.

**MarketEvent** — `id`, `instrumentId`, `type` (`EX_DIVIDEND`, `DIVIDEND_PAY`, `EARNINGS`, `COUPON`, `MATURITY`, `SPLIT`, `AGM`, `OPTION_EXPIRY`, `TAX_DEADLINE`, `CUSTOM`), `date`, `time?`, `exchangeTz?`, `session?` (`BMO`, `AMC`), `amountPerUnit?`, `currency?`, `status` (`EXPECTED`, `CONFIRMED`, `PAID`), `source`.

**TargetAllocation** — `portfolioId`, `key` (instrument, asset class or tag), `weight`, `bandAbsPp?` or `bandRelPct?`.

### 12.3 Number representation
- **Cash amounts:** integer minor units (`bigint`) plus currency, as recommended in the YNAB report.
- **Quantities and prices:** decimals, not integers. Fractional shares and crypto need up to 18 decimal places, and prices often have more decimals than the currency (e.g. 4 for FX). Use `NUMERIC(38,18)` in PostgreSQL and a decimal library on clients.
- **Dates:** UTC instants plus an IANA zone for timed items; integer `yyyyMMdd` stamps for date-only data (ex-dates, check-in periods, countdowns), as TickTick does.

---

## 13. Logic spec

### 13.1 Field catalog (what views, alerts and the matrix can reference)

| Field | Definition |
|---|---|
| `mv` | market value in base currency = `qty × price × fx` |
| `weight` | `mv / Σ mv(portfolio)` |
| `target`, `band` | from TargetAllocation; band absolute (±pp) or relative (±% of target) |
| `drift_pp` | `(weight − target) × 100` |
| `out_of_band` | `abs(drift_pp) > band_pp` |
| `cost` | cost basis by account lot method (FIFO default, average cost optional) |
| `upl`, `upl_pct` | `mv − cost`, `upl / cost` |
| `days_held` | days since the oldest open lot (per-lot variant `lot_days_held`) |
| `day_change_pct`, `drawdown_pct` | vs previous close; vs trailing 52-week high |
| `income_ttm`, `yield_on_cost` | trailing-12-month dividends and interest; `income_ttm / cost` |
| `next_event.type`, `next_event.in_days` | nearest MarketEvent for the instrument |
| `last_review_days` | days since the last completed REVIEW action on the instrument |
| `concentration` | weight of the largest single instrument or issuer |
| `price_age_min` | minutes since the last quote (data freshness) |
| Action fields | `kind`, `status`, `priority`, `due`, `tags`, `portfolio`, `assignee`, `stage` |

**Performance:**
- **TWR** = Π(1 + rᵢ) − 1, with sub-periods split at every external cash flow, where rᵢ = (V_end − V_start − CF) / (V_start + CF).
- **MWR** = XIRR over external flows (deposits, withdrawals) plus the ending value.
- Show both, labelled: TWR measures the investments, MWR measures the investor's timing.

### 13.2 Action engine

```mermaid
stateDiagram-v2
    [*] --> Open: quick add · template · alert · AI
    Open --> Open: edit · drag (date / stage / quadrant)
    Open --> PartlyFilled: ledger match below planned qty
    PartlyFilled --> Done: fills reach planned qty
    Open --> Done: manual complete or full ledger match
    Open --> Passed: pass with reason (status -1)
    PartlyFilled --> Passed: pass the remainder
    Done --> Open: unlink / undo
    Passed --> Open: revive idea
    Open --> Trash: delete
    Trash --> Open: restore
    Done --> NextOccurrence: if repeatFlag
    NextOccurrence --> Open
```

**Completion with evidence** — the engine links real trades to planned actions:

```text
on ledger_txn_ingested(tx):
    if tx.type not in (BUY, SELL, DEPOSIT): return
    candidates = open actions a where
        a.kind in (TRADE, CONTRIBUTE)
        and a.instrumentId == tx.instrumentId (TRADE) or a.portfolioId == portfolio(tx) (CONTRIBUTE)
        and a.side matches tx.type
        and abs(tx.tradeDate − a.dueDate) <= 5 days            -- configurable window
    rank by |filled + tx.qty − a.plannedQty| then by date distance
    if one clear winner a:
        a.linkedTxnIds += tx.id
        a.progress = round(100 × filled_qty(a) / a.plannedQty)
        if filled_qty(a) >= 0.98 × a.plannedQty: complete(a, completedTime = tx.tradeDate)
    elif several candidates: Inbox item "Which plan does this trade belong to?"
    else: Inbox item "Unplanned trade — add a note?"           -- journalling prompt
```
`progress` is TickTick's progress field reused for partial fills.

### 13.3 Rebalance generator

```text
rebalance(P, cash_in = 0, mode = CASHFLOW_FIRST | FULL, min_trade):
    V = Σ mv(P) + cash_in
    for each target t in P.targets:
        gap[t] = t.weight × V − mv[t]
    if mode == CASHFLOW_FIRST:                     -- buy-only, uses new money
        spread cash_in over positive gaps in proportion to their size
    else:
        buys for gap > 0; sells for gap < 0 only where out_of_band
    drop trades below min_trade; round to whole units unless fractional is allowed
    create Action(kind = REBALANCE) with child Actions(kind = TRADE)
    attach per-sell realised gain preview using the account's lot method
```
Cash-flow-first is the default because it avoids selling (and realising gains) where new contributions can close the gap.

### 13.4 Routines (contribution plans and review cadences)

Routines reuse TickTick's habit model: a goal with a unit, a period rule, check-in modes, skip dates and streaks.

| TickTick habit | Pluthos Core routine |
|---|---|
| "Reach a certain amount" + unit | `CONTRIBUTE` routine: goal = €300, unit = EUR, period = monthly |
| "Achieve it all" | `REVIEW` routine: "Monthly portfolio check-in" |
| Auto check-in | `AUTO_LEDGER`: deposits or buys inside the routine's scope fill the period |
| Manual check-in | `MANUAL`: user enters the amount (e.g. a pension paid outside connected accounts) |
| Frequency (weekdays, N per week, every N days) | Any RRULE: `FREQ=MONTHLY;BYMONTHDAY=5`, `FREQ=WEEKLY;INTERVAL=2` |
| Target days | `targetPeriods`, e.g. a 12-month challenge |
| Skip dates | `exDates` — a skipped month doesn't break the streak |

```text
on ledger_txn_ingested(tx):
    for r in routines where r.kind == CONTRIBUTE and r.checkinMode == AUTO_LEDGER:
        if tx.type != r.basis or not in_scope(tx, r): continue   -- basis avoids counting deposit AND buy
        p = period_containing(r.repeatRule, tx.tradeDate, grace = 3 days)
        c = checkin(r, p)
        c.value += convert(tx.amountMinor, to = r.unit, at = tx.tradeDate)
        c.linkedTxnIds += tx.id
        if c.value >= c.goal: c.status = 2

at end of each period p for routine r:
    c = checkin(r, p)
    if p in r.exDates: leave status 0 (skipped)
    elif c.value < c.goal: c.status = 1                -- missed; partial value is kept
```
Each scheduled period also appears as a CONTRIBUTE action in Today and the calendar; its completion follows the check-in.

### 13.5 Alert engine

```mermaid
stateDiagram-v2
    [*] --> Armed: create rule
    Armed --> Triggered: condition true (fresh data, market hours if required)
    Triggered --> Acked: user opens / acknowledges
    Triggered --> Triggered: constant alert re-notifies every N min
    Triggered --> Snoozed: snooze
    Snoozed --> Triggered: snooze ends and condition still true
    Acked --> Armed: reset condition met (hysteresis)
    Triggered --> Armed: reset condition met
    Armed --> Disabled: expiresAt reached or oneShot fired
    Disabled --> [*]
```

```text
evaluate(rule, snapshot):
    if snapshot.price_age_min > rule.maxStalenessMin: return       -- never fire on stale data
    if rule.marketHoursOnly and not market_open(rule.scope, now): return
    if rule.status == ARMED and eval(rule.condition, snapshot):
        fire(rule, snapshot)
    elif rule.status in (TRIGGERED, ACKED) and reset(rule, snapshot):
        rule.status = ARMED

reset(rule, s):        -- default: condition false by a margin, to stop flapping
    return rule.resetCondition ? eval(rule.resetCondition, s)
                               : not eval(widen(rule.condition, rule.hysteresisPct), s)

fire(rule, s):
    create AlertEvent(rule, s); notify(rule.channels) unless in quietHours
    if rule.spawnAction: create Action(kind = REVIEW, triggerRuleId = rule.id,
                                       priority = rule.spawnAction.priority, dueDate = today)
    rule.status = rule.oneShot ? DISABLED : TRIGGERED
```
- **Time reminders** use TickTick's syntax unchanged, on actions and market events: `TRIGGER:-P1D` = one day before an ex-dividend date.
- **Alerts feed the action system.** A triggered alert becomes a review action, so nothing important lives only in a notification — the same "everything lands as a task" principle TickTick follows.

### 13.6 Smart Views (rule engine)

Rule AST, shared by Smart Views, alerts and matrix quadrants:

```json
{
  "entity": "holding",
  "match": {
    "op": "and",
    "rules": [
      { "field": "portfolio", "op": "in", "value": ["pf_core", "pf_pension"] },
      { "field": "assetClass", "op": "in", "value": ["ETF", "EQUITY"] },
      { "op": "or", "rules": [
          { "field": "drift_pp", "op": "abs_gt", "value": 2.0 },
          { "field": "next_event.type", "op": "eq", "value": "EX_DIVIDEND" }
      ]}
    ]
  },
  "sort": [{ "field": "drift_pp", "dir": "desc_abs" }],
  "groupBy": "portfolio"
}
```
- **Entities:** `holding`, `action`, `event`, `transaction`.
- **Operators:** `eq`, `neq`, `in`, `nin`, `lt`, `lte`, `gt`, `gte`, `between`, `abs_gt`, `contains`, `exists`, `within_days`, `before`, `after`; logic `and`, `or`, `not`.
- **Depth:** at most two levels. TickTick keeps advanced filters to three conditions [T6]; a shallow tree stays editable in a form UI.
- **One evaluator:** a single TypeScript package runs on device (offline views), on the web, and on the server (alerts, notifications), so a view and an alert built from the same rule always agree.

**Built-in views**

| View | Rule (summary) |
|---|---|
| Today | open actions due ≤ today + events today + alerts triggered and not acked |
| This Week | the same over 7 days, grouped by day |
| Inbox | actions without a portfolio + unmatched imported trades |
| Assigned to Me | shared-portfolio actions assigned to me |
| Watchlist | instruments with an open RESEARCH action or an entry alert, no position |
| Out of Band | holdings with `out_of_band = true` |
| Upcoming Income | EX_DIVIDEND, DIVIDEND_PAY, COUPON events in the next 30 days for held instruments |
| Stale Reviews | holdings with `last_review_days > 180` (configurable) |
| Concentration | holdings with `weight > 10%` or issuer exposure above a threshold |
| Unrealised Losses | holdings with `upl_pct < 0`, sorted by `upl` — informational, for tax planning with an adviser |
| Done · Passed · Trash | as TickTick's Completed, Won't Do and Trash |

### 13.7 Act · Plan · Automate · Drop matrix

```json
{
  "name": "Pension portfolio",
  "scope": { "portfolios": ["pf_pension"] },
  "quadrants": [
    { "id": "act",      "label": "Act now",  "rule": "important AND urgent" },
    { "id": "plan",     "label": "Plan",     "rule": "important AND NOT urgent" },
    { "id": "automate", "label": "Automate", "rule": "NOT important AND urgent" },
    { "id": "drop",     "label": "Drop",     "rule": "NOT important AND NOT urgent" }
  ]
}
```

Default definitions (editable, as in TickTick):

```text
important(a) = a.priority >= 3
            or impact_share(a) >= 5%        -- |plannedAmount or affected mv| / portfolio mv
urgent(a)    = a.dueDate <= today + 3 days
            or (a.triggerRuleId and alert fired within 48 h)
            or linked MarketEvent within 2 trading days
```

| Quadrant | Typical items | Built-in actions |
|---|---|---|
| Act now | Drift far out of band before a contribution date; bond maturing this week; an alert on a large position | "Open trade checklist", "Log trade" |
| Plan | Annual review, thesis refresh, rebalancing within band | "Schedule", "Start research session" |
| Automate | Small recurring buys, dividend reinvestment confirmations | "Turn into routine" |
| Drop | Noisy alerts, stale ideas | "Pass with reason", "Mute alert" |

**Drag semantics** (with an undo toast):
- Moving across the importance axis sets `priority` to 5 (important) or 1 (not important).
- Moving into an urgent quadrant sets `dueDate = today` when it was later or empty.
- Moving out of an urgent quadrant sets `dueDate = today + 7 days`.

Several saved matrices (per portfolio or per household member) follow TickTick's November 2026 multi-view design [R1].

### 13.8 Financial calendar

| Item | Source | Display |
|---|---|---|
| Ex-dividend, pay date | corporate-actions feed | Date-only, floating (same date in every zone) |
| Earnings | earnings feed | Exchange zone + session (`BMO` / `AMC`), shown in the user's zone |
| Coupons, maturity | computed from bond terms | Date-only |
| Contributions | Routine RRULEs | Date-only, with check-in status |
| Tax deadlines | per jurisdiction, user-configurable | Date-only, constant reminder optional |
| Planned actions | Actions with dates | Timed or all-day; draggable (time-blocking reviews) |

```text
expected_income(e: DIVIDEND_PAY) =
    qty_held(instrument, at close of the business day before e.exDate)
    × e.amountPerUnit × fx(e.currency → base, e.payDate)
    × (1 − withholding_rate(instrument.country, user))      -- user-configurable

received(e) = DIVIDEND ledger txn for the instrument with payDate ± 7 days
```
- **Month view:** expected vs received income chips per day.
- **Year view:** heatmap (TickTick 8.0 style) switchable between contributions, income and daily return.
- **ICS export:** a private feed URL so events appear in the user's own calendar, the inverse of TickTick's calendar subscriptions.

### 13.9 Idea pipeline (Kanban)

| Stage | Entry gate |
|---|---|
| Inbox | none |
| Researching | — |
| Thesis written | a linked NOTE using the thesis template |
| Watching | an entry alert rule (price or valuation condition) |
| Position open | a linked BUY transaction (or prompt to log one) |
| Exit review | a REVIEW action due |
| Closed | a post-mortem note: what happened vs the thesis |

Gates are soft by default: the card moves, and a banner asks for the missing piece.

### 13.10 Holding and goal timeline
- **One bar per position,** from first buy to today (or last sell), with markers for dividends, reviews and the tax-threshold countdown.
- **Goal bars** run from start to target date and show projected progress.
- **Planned actions** with a duration (e.g. "phase into bonds, Jan–Jun") are drawn as bars.
- **Only planned items can be dragged.** Historical transactions are fixed.

### 13.11 Research and review sessions
- **Model:** TickTick's focus record — timed block or stopwatch, with slices across several actions or instruments, plus pauses and manual adjustments.
- **Estimate vs actual:** `estimatedMinutes` on REVIEW and RESEARCH actions, compared with logged session time.
- **Optional cool-off rule (user-configurable):** a TRADE action above X% of the portfolio, or created less than 24 hours ago, needs its pre-trade checklist completed before it can be marked done manually. Pluthos Core never sits between the user and their broker; this only shapes the record.

### 13.12 Countdowns

| Type | Auto-created from | Example |
|---|---|---|
| `MATURITY` | bond or deposit terms | "Govt bond 2029 matures in 412 days" |
| `LOCKUP`, `VESTING` | equity grant data entered by the user | "RSU cliff in 37 days" |
| `TAX_THRESHOLD` | `lot.openDate + jurisdiction holding period` (only where the user's tax rules define one) | "Lot #3 reaches the holding period in 58 days" |
| `GOAL_DATE` | goal | "House deposit target date: 2028-06-01" |
| `COUNT_UP` | first deposit | "Investing for 1,204 days" |

Fields mirror TickTick's countdown (`date` int, `ignoreYear`, `reminders`, constant alert, `remark`, style and colours) [M1].

### 13.13 Statistics, discipline score and milestones

**Analytics tabs**
- **Overview:** net worth, invested, gain, income.
- **Performance:** TWR, MWR, benchmark comparison.
- **Allocation:** asset class, region, currency, sector, against targets.
- **Income:** monthly dividends and interest, expected vs received.
- **Activity:** trades, fees, turnover.
- **Process:** discipline score, routine adherence, review time.

**Discipline score** (0–100 per month; the level uses a rolling 12-month average)

| Component | Weight | Measure |
|---|---|---|
| Contribution adherence | 35 | completed contribution periods ÷ scheduled periods (skipped periods excluded) |
| Review adherence | 25 | REVIEW actions completed by their due date ÷ due |
| Allocation discipline | 20 | share of days with every position in band, or rebalanced within 14 days of leaving it |
| Journalling | 20 | trades with a linked thesis or note ÷ all trades |

- **Never scored:** number of trades, returns, time spent in the app, or streaks of buying and selling.
- **Milestones:** first investment, 12-month contribution streak, first dividend, dividends covering a monthly bill (linked to the budgeting module), first completed annual review, emergency fund fully funded.

### 13.14 Portfolio reports (TickTick Summary)
- **Template:** `{range, portfolios, accounts, sections[], groupBy, fields[], hideAmounts}`.
- **Sections:** performance, allocation vs targets, income, trades with their linked theses, actions completed and passed, journal highlights.
- **Output:** an in-app note, a share image (with amounts hidden on request), PDF and CSV.
- **Scheduled delivery:** a monthly email or push, like TickTick's daily notification.

### 13.15 Quick-add grammar

| Token | Meaning | TickTick equivalent |
|---|---|---|
| `$VWCE`, `$IE00BK5BQT80` | instrument (ticker or ISIN) | — (new) |
| `#core` | tag | `#` |
| `~Pension` (or `^Pension`) | portfolio | `~` / `^` list |
| `!high`, `!1`–`!3` | priority | `!` |
| `*fri`, natural dates | date | `*` + smart recognition |
| `@ 112,50` | price | — (TickTick uses `@` for assignee) |
| `+ana` | assignee | `@` |
| `300 €`, `€300`, `300 EUR`, `10 shares`, `5%` | amount, quantity, weight | — |
| verbs | `buy`, `sell`, `dca`/`contribute`, `rebalance`, `review`, `research`, `alert`, `note`, `watch` | — |

`@` is reassigned to price because "10 @ 112.50" is standard trading notation. Assignees use `+name`.

| Input | Result |
|---|---|
| `buy 10 $VWCE @ 112,50 tomorrow ~ETF #core !high` | TRADE, BUY, qty 10, limit 112.50 EUR, due tomorrow, portfolio ETF, tag core, priority 5 |
| `dca 300 € into $VWCE every month on the 5th ~ETF` | Routine CONTRIBUTE, goal 30000 minor EUR, `RRULE:FREQ=MONTHLY;BYMONTHDAY=5` |
| `alert if $BTC below 50 000 USD` | AlertRule `price < 50000 USD` on BTC |
| `review $AAPL every 3 months from completion` | REVIEW, `RRULE:FREQ=MONTHLY;INTERVAL=3`, `repeatFrom = '1'` |
| `rebalance ~Pension when drift > 5%` | AlertRule on portfolio `max(abs(drift_pp)) > 5` spawning a REBALANCE action |
| `note $MSFT thesis: cloud margins keep expanding` | NOTE linked to MSFT using the thesis template |

```mermaid
flowchart LR
    IN[Typed or spoken text] --> TOK[Tokenise · locale-aware numbers]
    TOK --> SYM[Symbols: $ # ~ ! * @ +]
    TOK --> VERB[Verb classifier]
    TOK --> DATE[Date / RRULE recogniser]
    SYM --> RES{Instrument resolution}
    RES -->|one listing| OK[Resolved]
    RES -->|several listings| ASK[Chip: pick exchange]
    VERB --> BUILD[Build Action / Routine / Alert]
    DATE --> BUILD
    OK --> BUILD
    ASK --> BUILD
    BUILD --> PREV[Preview with highlighted chips<br/>tap a chip to revert to text]
    PREV --> SAVE[(Save)]
    VOICE[Voice input] -->|AI splits several intents| TOK
```
- **Locale-aware numbers:** `112,50` and `50 000` parse correctly under `hr-HR`; `112.50` and `50,000` under `en-US`.
- **Offline first:** the deterministic grammar runs on device; the AI parser is a fallback for free-form or multi-intent voice input.
- **Reversible:** every recognised chip can be tapped back into plain text, as in TickTick [D5].

### 13.16 Pluthos Core AI and MCP

| TickTick AI capability | Pluthos Core equivalent |
|---|---|
| Create tasks from a request | Create actions, routines and alerts from a request ("Set up €200 a month into my pension ETF on payday") |
| Break down projects | Break a goal into a target allocation, routines and countdowns ("Save €30k for a house deposit by 2028") |
| Organise lists | Suggest tags, portfolio groupings and duplicate clean-up |
| Review progress | Monthly narrative built from engine numbers: performance, drift, income, routine adherence |
| AI voice capture | Multi-intent voice quick add |
| Recording summary | Summaries of research notes or uploaded reports |

**Pluthos Core MCP server** (mirrors TickTick's tool granularity [M1]):
- **Read tools:** `list_portfolios`, `get_positions`, `get_performance`, `query_view`, `list_actions`, `list_events`, `get_routine_checkins`.
- **Write tools:** `create_action`, `update_action`, `create_alert`, `upsert_routine_checkin`, `create_note`. Each write asks for confirmation.
- **No trading tools.** There is no order placement anywhere in the surface.
- **Engine computes, model explains.** The language model never calculates P/L, drift or performance itself; it calls tools that return engine-computed numbers with data timestamps.

### 13.17 Collaboration, templates and journal
- **Shared portfolios** with `read`, `comment` and `write` permissions (TickTick's enum [M1]); assignable actions; threaded comments; an activity log per portfolio and action.
- **Templates:** model portfolios (target allocations), pre-trade checklist, annual review checklist, thesis note (business, edge, valuation, risks, exit criteria), report templates. All are reachable from a slash menu, as in TickTick [R1].
- **Journal:** NOTE actions linked to instruments and trades. Passed ideas keep their reason, which feeds the journalling score and later reviews.

---

## 14. UI / UX spec for Pluthos Core Invest

### 14.1 Desktop and web

```
┌────┬───────────────────────┬────────────────────────────────────────┬────────────────────────────┐
│ ☀  │ ☀ Today            4  │ ETF Portfolio   Holdings | Actions   ⋯ │ VWCE · Vanguard FTSE All-W │
│ 💼 │ 7 This Week        9  │ ┌────────────────────────────────────┐ │ 112.48 EUR  ▲0.6%  15:42 ⓘ │
│ 📅 │ 📥 Inbox           2  │ │ + buy 10 $VWCE @ 112,50 tomorrow…  │ │ ▁▂▃▅▆▅▆▇ 1Y                │
│ ⊞  │ 👤 Assigned to me     │ └────────────────────────────────────┘ │ ───────────────────────── │
│ 🔁 │ 👁 Watchlist           │ HOLDING       VALUE   WEIGHT  TGT  P/L │ Position   84.2 units      │
│ ⏳  │ ⚖ Out of band      1  │ VWCE        9,472 €   61.0%   60% +18% │ Weight ███████▌|  61 / 60% │
│ 📊 │ 💶 Upcoming income     │ AGGH        3,105 €   20.0%   25% −2%  │ Cost 8,023 €  P/L +1,449 € │
│ ✨ │ ─────────────────────  │ ⚠ IWDA     2,940 €   19.0%   15% +9%  │ ───────────────────────── │
│ 🔍 │ ▾ Retirement (group)  │ ─────────────────────────────────────  │ ☐ Review thesis   Fri  ⚑  │
│    │    ETF Portfolio      │ ▾ Open actions                         │ ⏰ Ex-div 12 Dec · est 41 € │
│    │    Pension            │   ☐ Rebalance: trim IWDA  Today  ⚑⚑⚑  │ 🔔 Alert: < 100 € (armed)  │
│    │ ▸ Crypto              │   ☐ DCA 300 € → VWCE      5 Dec  🔁   │ 📝 Thesis · 💬 2 · activity│
│ ⚙  │ Views · Tags · Done · Passed · Trash                            │                            │
└────┴───────────────────────┴────────────────────────────────────────┴────────────────────────────┘
```
*Proposed layout (REC). The module rail is user-configurable like TickTick's tab bar: Today, Portfolios, Calendar, Matrix, Routines, Countdowns, Reports, AI, Search.*

| Area | Contents |
|---|---|
| Module rail | Enabled modules only; the order is user-defined |
| Sidebar | Smart views → portfolio groups and portfolios → saved views → tags → Done / Passed / Trash |
| Main pane | Holdings or Actions tab; view modes List, Kanban (pipeline), Timeline — TickTick's `viewMode` |
| Inspector | Instrument card: price with timestamp and delay label, chart, position, weight vs target with band bar, cost and P/L, lots, open actions, alerts, events, thesis, comments, activity |

### 14.2 Mobile

```
┌──────────────────────────────┐
│ Today · Thu 5 Nov       👁 ⋯ │  👁 = hide amounts
│ ┌──────────────────────────┐ │
│ │ Net worth  ••••••  ▲0.4% │ │
│ └──────────────────────────┘ │
│ ⚠ 1 portfolio out of band  ▸ │  alerts and triggered rules
│ DUE TODAY                    │
│  ☐ Rebalance Pension   ⚑⚑⚑  │
│  ☐ Review AGGH thesis   ⚑    │
│ THIS WEEK                    │
│  💶 Ex-div VWCE · est 41 €   │
│  🔁 DCA 300 € → VWCE (5 Dec) │
│  ⏳ Bond matures in 6 days    │
│ ROUTINES  ●●●●●●○  6/7 months│
│                       [ ＋ ] │  draggable quick add
├──────┬─────────┬────────┬──────┬──────┤
│Today │Portfolio│Calendar│Matrix│ More │
└──────┴─────────┴────────┴──────┴──────┘
```
- **Quick add:** a bottom sheet with chips for instrument, amount, date, portfolio and priority; long-press "+" for voice.
- **Swipe actions** (configurable, as in TickTick): done, pass, snooze alert, open trade checklist.
- **Widgets:** net worth (amounts hidden by default) and today's actions.
- **Live Activity:** a running research session only. A live price ticker on the lock screen would encourage compulsive checking.

### 14.3 Interaction patterns
| Pattern | Pluthos Core behaviour | TickTick origin |
|---|---|---|
| Every lens writes the same fields | Drag in calendar = date; across pipeline = stage; across matrix = priority / due | §6.3 |
| Reversible recognition | Quick-add chips tap back into text | [D5] |
| Daily brief | "Plan your day": walk overdue actions, triggered alerts and today's events; reschedule, complete or pass each | Plan Your Day [D5] |
| Weekly review | Suggested items: stale reviews, out-of-band holdings, upcoming income | Suggested Tasks [T1] |
| Estimate vs actual | Review and research time | [D5] |
| Separate "Passed" outcome | Keeps decision statistics honest | Won't Do [M1] |
| Keyboard-first web | `⌘K` command menu, `G`+letter navigation, `!` and `*` in quick add | [T4] |
| Personalisation | Themes, portfolio colours and icons | [D1][T1] |

### 14.4 Semantic colour and state
| State | Treatment |
|---|---|
| Gain / loss | Green / red by default, swappable in settings (some markets use red for up); always paired with ▲ ▼ and a sign, never colour alone |
| Priority | Flag icons with 1–3 marks; colour secondary |
| Out of band | Amber band bar on the weight cell; ⚠ in lists |
| Alert states | Armed (outline bell), Triggered (filled bell, badge), Snoozed (bell with zz), Disabled (grey) |
| Stale data | Grey price with ⓘ "delayed / last updated" |
| Hidden amounts | `••••` everywhere, percentages still visible |

---

## 15. Sync and API for Pluthos Core (REC)

| Concern | Decision | Reference |
|---|---|---|
| Read sync | `GET /v1/sync?checkpoint=N` → `{checkpoint, upserts: {entity: [...]}, deletes: {entity: [ids]}}`; `N = 0` = full state | TickTick `batch/check/{cp}` [A1]; YNAB `server_knowledge` |
| Write sync | `POST /v1/batch/{entity}` with `{add, update, delete}` → `{id2etag, id2error}` | TickTick batch [A1] |
| Concurrency | `etag` per row; on conflict the server returns the current row and the client merges field by field | [A1][M1] |
| Ordering | int64 `sortOrder` with 2^40 gaps, or fractional-index strings | [A1] |
| IDs | UUIDv7 (time-ordered like ObjectIds, native in PostgreSQL) | — |
| Ledger | Append-only; corrections are new rows; lots and positions are derived server-side and re-derived after back-dated edits | — |
| Market data | Not in the sync log; a separate quote endpoint plus polling or websocket; clients cache the last price with its timestamp | — |
| Time | UTC instants + IANA zone; date-only data as `yyyyMMdd` ints; every time-relative endpoint accepts `client_timezone` | [M1] |
| Shared code | One TypeScript domain package used by React Native, web and server: rule-AST evaluator, RRULE expansion, quick-add parser, money and decimal maths | — |
| Agents | Pluthos Core MCP server (§13.16) | [M1] |

---

## 16. Guardrails

**Behavioural**
- No streaks, badges or celebrations tied to trading activity; nothing animates on a buy or sell.
- Neutral alert copy: "VWCE is 10% below your reference price", not "Buy the dip".
- The cool-off rule and "Passed" reasons make impulsive trades visible without blocking the user.

**Regulatory** (orientation only, not legal advice)
- In the EU, personalised investment recommendations are a regulated service under MiFID II. Keep alerts, views and AI output informational and user-defined unless Pluthos Core is licensed or partners with a licensed firm.
- No order execution in early versions; broker connections read-only.
- Account aggregation through a licensed provider (PSD2 in the EU), as in the YNAB report.
- Explicit consent before any financial data is sent to an AI model; GDPR export and deletion.

**Data honesty**
- Every price shows its timestamp and delay; every converted amount shows the FX rate and date.
- "Hide amounts" mode on every surface, including widgets and share images.

---

## 17. MVP phasing (REC)

| Phase | Scope | TickTick mechanics used |
|---|---|---|
| 1 — Core | Portfolios and groups, ledger import, positions and lots, Actions (list view), Today / This Week / Inbox, quick-add grammar, time reminders, financial calendar (month view) | Task model, smart lists, NLP, `TRIGGER`, calendar |
| 2 — Discipline | Routines with ledger check-ins, condition alerts, Smart Views, Act · Plan · Automate · Drop matrix, countdowns, target allocations and rebalance generator | Habits, filters, matrix, countdowns |
| 3 — Depth | Idea pipeline (Kanban), timeline, research sessions, reports, discipline score and milestones, sharing and comments | Kanban, timeline, focus, summary, statistics, collaboration |
| 4 — AI | Pluthos Core AI assistant, voice capture, Pluthos Core MCP server | AI Assistant, AI voice, MCP |

---

## 18. Unknowns and how to close them

| Unknown | Why it's open | How to close |
|---|---|---|
| Default Eisenhower quadrant rules and what a drag writes | Help pages render client-side; rules not in retrievable sources | Open the matrix in your own TickTick account and edit a rule; drag a task and check its fields through the MCP `get_task_by_id` tool |
| Achievement score formula, levels, badges | Article titles only | Read help.ticktick.com in a browser, or watch the score while completing and missing tasks on a test account |
| Custom filter storage format and limits | Not exposed by MCP | Inspect network traffic of the web app in your own session |
| Delta semantics of `batch/check/{checkpoint}` | Client only calls `0` | Network capture in your own session |
| Whether completed recurring instances are stored as separate rows | Not exposed | Complete a recurring task in a test list and query completed tasks via MCP |
| AI Assistant quotas and models | Not published | Release notes and in-app limits |
| Client tech stacks (web, desktop, mobile) | Not analysed | Inspect the web bundle; check desktop app packages |
| Current Plan Your Day free limit; mobile tab-bar slot count | Only 2020 data | In-app check on a free account |
| Regional pricing | Only USD seen | Upgrade page from other regions or app stores |

---

## 19. Sources

**Static artifacts (inspected 2026-11-05)**
- **[M1]** TickTick MCP server, as exposed through the TickTick connector in this workspace — tool schemas and documentation via `get_tool_details` for `create_task`, `update_task`, `get_task_by_id`, `create_project`, `get_project_by_id`, `create_project_group`, `create_column`, `create_tag`, `assign_task`, `add_comment`, `create_habit`, `upsert_habit_checkins`, `get_habit_checkins`, `create_focus`, `get_focuses_by_time`, `list_countdowns`, `filter_tasks`, `list_undone_tasks_by_time_query`, `query_calendar_events`, `search`. No user data was read.
- **[A1]** ticktick-py (unofficial client for TickTick's internal v2 API), commit `9ebc0c5` (2023-07-08); files `ticktick/api.py`, `ticktick/managers/tasks.py`, `projects.py`, `tags.py`: https://github.com/lazeroffmichael/ticktick-py

**TickTick pages**
- [D1] Features — https://ticktick.com/features?language=en_us
- [D2] Upgrade (pricing and limits) — https://ticktick.com/upgrade
- [D3] About upgrade (renewal, refunds) — https://ticktick.com/about/upgrade
- [D4] TickTick Premium 101 (blog, 2020) — https://blog.ticktick.com/2020/10/30/ticktick-premium-101/
- [D5] 20 Lesser-Known TickTick Features (blog, 2020) — https://blog.ticktick.com/2020/12/08/20-lesser-known-ticktick-features/
- [D6] Habit "Goal" in TickTick 5.2.0 (blog, 2019) — https://blog.ticktick.com/2019/08/07/ticktick520goal/
- [D7] Habit Frequency and Reminder (blog, 2019) — https://blog.ticktick.com/2019/06/03/habit510/
- [D8] A Healthier Life With Evolved TickTick Habit (blog, 2020) — https://blog.ticktick.com/2020/05/22/a-healthier-life-with-ticktick-habit/
- [D9] Eisenhower Matrix (TickTick resources) — https://ticktick.com/resources/article/7310113943366664192/eisenhower-matrix
- [D10] TickTick help center, markdown mirror — https://docingest.com/markdown/help.ticktick.com.md (origin: https://help.ticktick.com)
- [D11] Countdown beta announcement, TickTick on X (Apr 2025) — https://x.com/ticktick/status/1915415957792858609
- [R1] TickTick release notes feed (May–Nov 2026) — https://releasebot.io/updates/ticktick

**Third-party**
- [T1] AlternativeTo — TickTick 8.0 (Jan 2026) — https://alternativeto.net/news/2026/1/ticktick-8-0-adds-suggested-tasks-improved-yearly-monthly-views-and-customization-options
- [T2] MakerStack — TickTick Review (2026) — https://makerstack.co/reviews/ticktick-review/
- [T3] TechHarry — TickTick Review 2026 (Sep 2026) — https://www.techharry.com/2026/09/tick-tick-review.html
- [T4] TickTick cheat sheet — https://cheatsheets.zip/ticktick
- [T5] MakeUseOf — A Complete Guide to Organizing Tasks in TickTick — https://www.makeuseof.com/guide-to-organizing-tasks-in-ticktick/
- [T6] Alex Kwa — TickTick Review (older; pricing outdated) — https://alexkwa.com/ticktick-review/
- [T7] Activepieces — TickTick Pricing in 2026 — https://www.activepieces.com/blog/ticktick-pricing-in-2026-for-free-and-premium-plans
