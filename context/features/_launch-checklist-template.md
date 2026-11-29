# 1.0.0 Launch Checklist — {{Project}}

> Everything that must be true before the version number loses its `0.`. Copy to
> `context/features/launch-checklist.md`, delete what does not apply, and treat an unticked box as
> **a decision you have not made yet**, not a task you skipped.
>
> Written {{YYYY-MM-DD}} · **Version:** {{0.9.x}} today → **1.0.0** on landing.

<!--
HOW TO USE THIS TEMPLATE

Delete every section that does not apply. A checklist is not improved by boxes nobody can tick.

Order is deliberate. §0 gates everything below it — SEO and lifecycle emails are polish on a
product nobody returns to. §1–§4 are the sections that fail SILENTLY: a missing env var, a cron
that never fires, a policy nobody read. Those are what launches actually die on, not features.

Tick a box only with evidence someone else could reproduce: a command and its output, a log line,
a screenshot, a row in a dashboard. "I'm fairly sure that works" is an unticked box.

⚠ marks work the codebase CANNOT verify — console settings, DNS, provider dashboards, legal
documents. Every one of them fails open and silent when forgotten.
-->

---

## 0. The launch gate

Nothing below this section matters until these are true.

- [ ] Alpha cohort ({{100–250}} users) ran without a hotfix you had to ship mid-session
- [ ] Beta cohort (up to {{1000}}) ran on the same build
- [ ] Day-1 retention measured, and above your own line: **{{fill in}}%**
- [ ] You can name the ONE metric that says this is working

> If retention is below the line, fix the product. Launching harder does not fix a leaky bucket —
> it just fills it faster. Write the number down before you measure it, or you will rationalise
> whatever you get.

---

## 1. Security

- [ ] No privileged function, service-role key or admin client bypasses row-level security / tenant scoping
- [ ] Every query reading user data carries the tenant id in its `WHERE` — proven against a real second tenant, not by reading the code
- [ ] CDN and edge never cache an authenticated page (`private, no-store` on anything session-dependent)
- [ ] No existence oracle: "does not exist" and "not yours" return the same status, body and timing
- [ ] DNS has no dangling records (subdomain takeover)
- [ ] CI actions pinned to commit SHAs, not floating tags
- [ ] Webhooks verify the signature over the **raw** body, plus timestamp rejection (replay prevention)
- [ ] Sourcemaps excluded from the production bundle
- [ ] Third-party scripts carry SRI integrity hashes — and you can recite the list of them
- [ ] Resource ids are UUID/cuid, never sequential
- [ ] Logs scrub tokens, passwords and PII — check the error-tracker payloads too, not just stdout
- [ ] Admin surfaces require MFA
- [ ] Rate limits on auth, exports, uploads and expensive endpoints — with one deliberate 429 observed **in production**
- [ ] Security response headers: HSTS · CSP · X-Frame-Options · X-Content-Type-Options · Referrer-Policy · Permissions-Policy
- [ ] Secret scanning over **full history**, not only the pushed range
- [ ] Dependency audit clean at high/critical, or every exception dated with a reason
- [ ] Uploads validated by magic bytes — never the extension, never the client's `Content-Type`
- [ ] Session cookies: `HttpOnly` · `Secure` · `SameSite`

---

## 2. Privacy, legal & compliance

⚠ Mostly documents, not code. A missing one is legal exposure, not a bug.

- [ ] Privacy policy — written against what the app **actually** collects, then reviewed
- [ ] Terms of service — reviewed
- [ ] Cookie policy
- [ ] Refund / cancellation policy (if you take money)
- [ ] Cookie + form consent, and the consent genuinely **gates** the tracker
- [ ] Data minimisation: every field you collect has a reason you can say out loud
- [ ] Every analytics, tracking and third-party tool that sees user data is listed and justified
- [ ] Subprocessor list published; DPAs in place
- [ ] Data export (portability) and erasure paths built and exercised end to end
- [ ] Business details published: legal entity, address, registration number, VAT, contact
- [ ] Licences verified: dependencies, fonts, icons, images, stock assets
- [ ] **No invented social proof** anywhere in the shipped build — no placeholder testimonials, no fabricated stats, no "trusted by" logos you have not earned
- [ ] **No unsupported claims** — every "secure", "encrypted", "verified", "audited" is true today or deleted

> The last two are the ones that ship by accident. Placeholder proof written during design looks
> finished, so nobody removes it. Grep the repo for the fixture names before you launch.

---

## 3. Data & infrastructure

- [ ] Backup tiers decided: short-window point-in-time · scheduled snapshots · never-expiring manual snapshot before every migration
- [ ] Recovery runbook written, and read by someone who did not write it
- [ ] A restore has actually been performed once, on a copy
- [ ] Migration policy decided — attended or unattended — and the deploy pipeline matches the decision
- [ ] ⚠ Env vars present in **every** environment, and you know which ones fail **open** (missing = feature silently off) versus fail **loud**
- [ ] Scheduled jobs / crons verified firing in production, not only locally
- [ ] Instance sizing pinned — including the project **default** that new or restored instances inherit
- [ ] Payment provider configured in **live** mode, not only test: portal settings, webhooks, tax
- [ ] Email: sender domain verified, SPF + DKIM + DMARC resolving in public DNS
- [ ] Every email template delivered once to a real inbox and read there
- [ ] Bounce / complaint webhook wired and exercised against the **deployed** endpoint
- [ ] Rollback plan written: back to the last good deploy in under {{N}} minutes

---

## 4. Observability & operations

- [ ] Error tracking wired — tag tenant and route, never PII or raw tokens
- [ ] Uptime monitor on every public host
- [ ] Alerting on job / cron failure
- [ ] Load smoke test on the hottest path at realistic cohort size — nothing broader
- [ ] ⚠ Billing alerts on **every** provider (hosting · database · cache · email · payments · storage)
- [ ] You know where the logs are and can find a single request in them

---

## 5. SEO & discoverability

- [ ] `robots.txt` correct — and nothing important disallowed by accident
- [ ] `sitemap.xml` generated and submitted to search consoles
- [ ] Canonical URL on every indexable page
- [ ] Meta title + description **per page**, not one template repeated
- [ ] Open Graph + X/Twitter cards with a real preview image
- [ ] Custom favicon at every required size
- [ ] Custom 404 page **and** a global catch-all for genuinely unmatched URLs
- [ ] Structured data / schema where it applies
- [ ] `hreflang` if multi-locale — and every advertised locale actually reachable
- [ ] Alt text on every meaningful image
- [ ] No broken links, internal or outbound
- [ ] FAQ page
- [ ] A clear CTA on every page that has a job to do
- [ ] Indexable pages verified as a crawler sees them (view-source, not devtools)

---

## 6. Analytics & measurement

- [ ] Analytics installed, marketing site → product funnel joined end to end
- [ ] Conversion events defined **before** launch, not reverse-engineered after
- [ ] Consent wired to the tracker — loading it before consent makes the consent decorative
- [ ] Tooling chosen deliberately: self-hosted / open-source vs paid, costed at 10× current traffic
- [ ] You can answer *"where did today's signups come from"* without opening a database

---

## 7. Accessibility, UX & performance

- [ ] Every interactive element keyboard-reachable, with a visible focus state
- [ ] Screen-reader pass over the primary flow
- [ ] Colour is never the only carrier of meaning
- [ ] Contrast meets AA on the real background, not on white
- [ ] Primary flow completed on a real phone, not a resized browser window
- [ ] Touch targets ≥ 44px
- [ ] Core Web Vitals measured on the **deployed** build; LCP element identified and optimised
- [ ] Images sized, compressed, served in a modern format
- [ ] Caching strategy decided for the pages that deserve one

---

## 8. Marketing & growth

- [ ] Landing page complete: hook → problem → proof → CTA, using real product screenshots
- [ ] Pre-launch / waitlist page live at {{launch.domain}}

  > Collect the channel you will actually use. SMS open rates (~85%) beat email (~15%) by a wide
  > margin — ask for a phone number if you intend to send one, and an email if you do not.

- [ ] Store listing (if applicable): screenshots as a mini sales page, search keyword in the title
- [ ] Lifecycle sequences written **before** launch — 5–7 messages in week one:
  - [ ] Welcome on sign-up
  - [ ] Activation nudge — the one action that predicts retention
  - [ ] Win-back after {{7}} days of silence
  - [ ] Onboarding arc over weeks 1–4: activate → engage → educate → inspire
- [ ] Feedback board live (Canny, UserJot or similar) — what users vote to the top will not be what you planned
- [ ] Launch channels chosen and dated (Product Hunt, communities, directories, press)
- [ ] Launch timed **after** the boxes above are green, not on a date picked in advance

---

## 9. Code & repo hygiene

- [ ] Lint · typecheck · tests · build all green on a **clean checkout**
- [ ] CI required checks genuinely enforced on the default branch

  > A required check with no producer blocks nothing and reports nothing — it is listed as
  > *missing*, never as *failing*, so the repository looks healthy while the gate is off.

- [ ] Dead code, unused dependencies and abandoned feature flags removed
- [ ] Comments trimmed to intent — one or two lines, no essays
- [ ] No `TODO` / `FIXME` marking launch-blocking work
- [ ] Architecture / codebase map matches what actually shipped
- [ ] Version bumped to **1.0.0** and tagged

---

## 10. Final automated passes

Run these last, against the build you intend to ship — not against `main` three commits ago.

- [ ] Security review
- [ ] Cleanup / housekeeping pass
- [ ] Auth audit
- [ ] UI + accessibility review
- [ ] Full codebase scan
- [ ] QA agents over the primary user flows

---

## 11. Launch day

- [ ] Deploy from a green pipeline, never from a laptop
- [ ] Smoke-test the primary flow on production within five minutes
- [ ] Watch errors and signups for the first hour
- [ ] Rollback plan open in a tab
- [ ] Support inbox / channel monitored

---

## 12. First 30 days

- [ ] Day-1 and day-7 retention measured against the numbers written in §0
- [ ] First 10 support conversations read in full, not summarised
- [ ] Feedback board triaged weekly
- [ ] One post-launch retro: what shipped broken, and **which box in this file would have caught it**

> That last line is the only thing that makes this template better next time. When something breaks
> that no box covered, add the box before you close the retro.

---

## Placeholders

| Token | Meaning |
| ----- | ------- |
| `{{Project}}` | Product name |
| `{{YYYY-MM-DD}}` | Date this instance was started |
| `{{0.9.x}}` | Version today |
| `{{100–250}}` · `{{1000}}` | Alpha and beta cohort sizes |
| `{{fill in}}%` | Your day-1 retention gate — decide it before measuring |
| `{{N}}` | Rollback budget, in minutes |
| `{{launch.domain}}` | Pre-launch / waitlist host |
| `{{7}}` | Silence window before the win-back message |
