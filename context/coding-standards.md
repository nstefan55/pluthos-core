# Coding Standards

> **TEMPLATE NOTE.** This file ships with the Next.js 16 / TypeScript / Tailwind v4 / Prisma
> conventions the template was extracted from. If your project uses a different stack, **replace
> the sections below wholesale** — do not try to keep both. A standards file that describes a
> stack you are not using is worse than no standards file, because agents will follow it.
>
> Whatever the stack, keep the *shape*: strictness rules, framework rules, file organisation,
> naming, styling, data access, error handling, testing scope, code quality. Those headings are
> the part that transfers.

## TypeScript

- Strict mode enabled
- No `any` types - use proper typing or `unknown`
- Define interfaces for all props, API responses, and data models
- Use type inference where obvious, explicit types where helpful

## React

- Functional components only (no class components)
- Use hooks for state and side effects
- Keep components focused - one job per component
- Extract reusable logic into custom hooks

## Next.js

- Server components by default
- Only use `'use client'` when needed (interactivity, hooks, browser APIs)
- Use Server Actions for form submissions and simple mutations
- Use API routes when you need:
  - Webhooks (payment providers, OAuth, etc.)
  - File uploads with progress tracking
  - Long-running operations
  - Specific HTTP status codes or headers
  - Endpoints for future mobile/CLI clients
  - Third-party integrations
- Otherwise, fetch data directly in server components

## Tailwind CSS v4

**CRITICAL**: This project uses Tailwind CSS v4, which uses CSS-based configuration.

- **DO NOT** create `tailwind.config.ts` or `tailwind.config.js` files (those are for v3)
- All theme configuration must be done in CSS using the `@theme` directive in `src/app/globals.css`
- Use CSS custom properties for colors, spacing, etc.
- No JavaScript-based config allowed

```css
@import "tailwindcss";

@theme {
  --color-primary: oklch(50% 0.2 250);
}
```

- Write font sizes as `rem`, never `px` (`text-[0.8125rem]`, not `text-[13px]`). A hardcoded px
  value silently opts that element out of any user text-scaling preference.

## File Organization

- Components: `src/components/[feature]/component-name.tsx`
- Pages: `src/app/[route]/page.tsx`
- Server Actions: `src/actions/[feature].ts`
- Types: `src/types/[feature].ts`
- Lib/Utils: `src/lib/[utility].ts`

## Naming

- Components: PascalCase (`ItemCard.tsx`)
- Files: Match component name or kebab-case
- Functions: camelCase
- Constants: SCREAMING_SNAKE_CASE
- Types/Interfaces: PascalCase (no prefix)

## Styling

- Tailwind CSS for all styling
- Use shadcn/ui components where applicable
- No inline styles

## Database

- Use the ORM for all database operations
- Always use a real migration for schema changes — never a schema push
- Check migration status before committing to verify migrations are in sync
- Production deployments must run migrations before the app starts, as a deliberate gated step —
  not silently inside the build command

## Data Fetching

- Server components fetch directly
- Client components use Server Actions
- Validate all inputs with a schema validator (Zod or equivalent)

## Error Handling

- Use try/catch in Server Actions
- Return `{ success, data, error }` from actions
- Display user-friendly error messages via toast

## Unit Testing

- Runner: Vitest, node environment — config in `vitest.config.ts`
- Test **server actions and utilities only**; no component/UI unit tests (browser + E2E cover UI)
- Colocate tests: `src/lib/foo.ts` → `src/lib/foo.test.ts` (`.test.ts` only, never `.test.tsx`)
- Server actions: mock the database client and the session helper — never hit a real DB
- Modules reading env at import time: `vi.stubEnv` + `vi.resetModules` + dynamic import
- Run the tests AND the type checker before every commit — Vitest strips types and cannot catch a
  broken build

## Code Quality

- No commented-out code unless specified
- No unused imports or variables
- Keep functions under 50 lines when possible
- One derivation, many screens: a number shown in two places has exactly one implementation
