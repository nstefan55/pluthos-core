# Profile and security settings

**Version:** 0.3.0 · **Date:** 2026-11-29 · **Scope:** feature spec F-SEC-01 (profile) and
F-SEC-02 (two-factor, password, signed-in devices); closes the Phase 1 exit criteria for profile
edit and two-factor enrolment

This note is for anyone changing the settings screens, the user record or the sign-in flow. It
explains how a profile value travels from the screen to the database, how the two-factor screens
use BetterAuth, and the two bugs that are easy to bring back.

## What a user can do

| Screen | Route | What it does |
| ------ | ----- | ------------ |
| More | `/more` | Links to Profile and Security, and sign out |
| Profile | `/settings/profile` | Name, base currency, region, with a live preview of an amount and a date |
| Security | `/settings/security` | Two-factor status, change password, signed-in devices |
| Two-factor | `/settings/two-factor?mode=on\|off\|codes` | Turn on, turn off, or make new backup codes, each behind the password |
| Password | `/settings/password` | Change the password; every other device is signed out |

The settings screens live in their own stack (`app/settings/`), pushed over the tabs, and sit
inside the signed-in `Stack.Protected` group in the root layout. Each has a back link through the
`back` prop of `Screen`.

## Profile values: one schema, three places

Base currency and region are stored on BetterAuth's `user` row (`base_currency`, `locale`), added
by migration `20261129143357_profile_preferences`. They are not in a separate table.

```
packages/domain/src/profile/profile.ts      BASE_CURRENCIES, SUPPORTED_LOCALES, the Zod schemas
        │
        ├──▶ apps/api/src/lib/auth.ts        user.additionalFields: defaultValue + validator.input
        │                                    (BetterAuth's update-user and sign-up run the schema)
        └──▶ apps/mobile/src/app/settings/profile.tsx   the choice lists; saved values read with
                                                       schema.catch(default) so bad data can't crash
```

- To add a currency or a region, add it to `profile.ts` only. The server validator and the
  screen both read the same list. Every region must be a tag `Intl` supports, and a test checks
  that.
- `apps/mobile/src/lib/auth-client.ts` repeats the two field names in `inferAdditionalFields`,
  because the app cannot import the API package. If you add a field on the server, add it there
  too, or the client's types won't know it.
- Sign-up sends `matchLocale(<device locale>)`: an exact tag match first (case and `_` ignored),
  then the same language, then `hr-HR`.
- The region decides how amounts and dates are written (through `Intl`); the app's language stays
  English. There is no separate date-format setting.
- Changing the base currency is free today because no money is stored yet. Once wallets exist,
  totals must be re-derived in the new currency; stored amounts never change.

## Formatting money

`formatMoney(money, locale)` in `packages/domain/src/money/format.ts` is the one way to turn a
`Money` into text. It passes `Intl.NumberFormat` the decimal string from `toMajorString()`, not a
number, so an amount never goes through a float, even past 2^53. Use it everywhere an amount is
shown.

## Two-factor, password and devices

All of these are BetterAuth endpoints; there are no custom routes.

- **Turn on:** `twoFactor.enable({ password })` returns the `otpauth://` URI and ten backup codes,
  but two-factor is not active yet. The screen shows the QR code (`components/qr-code.tsx`, always
  dark on light so it scans in dark mode) and the key in groups of four. `twoFactor.verifyTotp`
  with a real code turns it on, then the backup codes are shown once.
- **Turn off / new backup codes:** `twoFactor.disable` and `twoFactor.generateBackupCodes`, both
  with the password.
- **Password:** `changePassword({ ..., revokeOtherSessions: true })`. It always signs out other
  devices.
- **Devices:** `listSessions`, `revokeSession({ token })`, `revokeOtherSessions`. BetterAuth scopes
  each of them to the signed-in user; `auth.test.ts` checks that one user cannot revoke another's
  session.
- Error codes become plain sentences in `lib/auth-errors.ts`. Add new codes there, never show
  the raw code.

`verifyTotp` replaces the session with a new one. A test or script that calls two-factor routes
one after another must use the cookie from the verify response, or the next call gets a 401.

## Things that are easy to break

- **The first-load latch in `app/_layout.tsx`.** BetterAuth sets `isPending` again on every session
  refetch while the user is signed out: after the password step when the account needs a code,
  and when the window regains focus. If the root layout returns `null` while pending, the
  navigator unmounts and the user lands back on the sign-in screen with their input gone. That is
  why the layout hides the app only until the first load finishes. Removing the latch breaks
  two-factor sign-in.
- **Accessibility state on the web.** React Native Web 0.21 ignores `accessibilityState`. Use the
  `aria-*` props (`aria-checked`, `aria-selected`, `aria-disabled`, `aria-busy`), which work on
  native too. `Button`, `ChoiceList` and the tab bar already do.
- **Prisma 7 and `migrate dev`.** It no longer regenerates the client. Run
  `pnpm --filter @pluthos/api exec prisma generate` after a migration, or BetterAuth fails with
  `SchemaMismatchError` and every auth call returns 500.
- **Expo with `CI=1`.** Metro stops watching files, so edits are silently not served. Start the web
  app without it when you are changing code.

## New building blocks

`Section` (titled card of rows), `ListRow` (icon, title, subtitle, trailing slot, chevron when
pressable), `ChoiceList` (a radio group as rows), `StatusPill` (one of the five status tones, always
with an icon) and `QrCode`. `Button` has a `text` variant for inline actions such as "Sign out" in
the devices list. Reuse these for later settings screens.

## Tests

- `packages/domain`: `profile.test.ts` (locale matching, schemas, every region supported by
  `Intl`) and `format.test.ts` (locales, zero- and three-decimal currencies, very large amounts).
- `apps/api/src/lib/auth.test.ts`, against a real Postgres through `TEST_DATABASE_URL`: profile
  defaults and validation on sign-up and update, two-factor enrol, sign-in with a code and with a
  backup code, disable, password change, and session scoping. It computes real TOTP codes with Web
  Crypto.

## Not done yet

Native builds (the "Open in authenticator app" button only appears on native), the desktop
sidebar layout, email change, account deletion, passkeys (N8) and the account switcher (Q12).
