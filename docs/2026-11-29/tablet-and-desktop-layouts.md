# Tablet and desktop layouts

**Version:** 0.4.0 · **Date:** 2026-11-29 · **Scope:** implementation plan Phase 1, "App shell:
side rail on Medium and sidebar on Expanded" (design system §6.2 and §6.3)

This note is for anyone adding a screen, a navigation entry or a size-dependent style. It explains
how the app picks its navigation for the window size, where the breakpoints come from, and what
is easy to break.

## Four window classes

| Class | Width | Navigation | Screen padding |
| ----- | ----- | ---------- | -------------- |
| Compact (phone) | < 600 px | Floating glass tab bar, "+" at its right end | 20 px |
| Medium (tablet) | 600–1023 px | 72 px side rail, "+" at the top | 24 px |
| Expanded (desktop) | 1024–1439 px | 264 px sidebar, collapsible to the rail; "Add transaction" in the top bar | 32 px |
| Wide | ≥ 1440 px | Same as Expanded | 32 px |

Content is capped at 1200 px in every class (`max-w-[75rem]` in `Screen`). The same features are
on every size; only the arrangement changes.

## One set of breakpoints, two ways to read it

The values live in `breakpoint` in `packages/design/src/theme.ts` (generated from the design
tokens). They reach the code in two ways:

- **Class names.** `packages/design/scripts/build.mjs` writes them into `uniwind-theme.css` as
  Tailwind breakpoints, after clearing Tailwind's own: `md:` is Medium (600), `lg:` is Expanded
  (1024), `xl:` is Wide (1440). Tailwind's `sm:` and `2xl:` no longer exist. Use these for styling
  that only changes with size, such as padding or a type size.
- **Code.** `useLayoutClass()` in `apps/mobile/src/lib/layout.ts` returns `compact`, `medium`,
  `expanded` or `wide`. Use it only for choices a class name cannot make, such as which navigation
  component to render.

To change a breakpoint, change the design tokens and run `pnpm --filter @pluthos/design build`.
Never write a pixel width into a component.

## How the navigation is put together

```
app/_layout.tsx
└── AppShell (components/app-shell.tsx)       row: [rail or sidebar] [the root Stack]
    ├── SideRail   on Medium, or Expanded with the sidebar collapsed
    ├── Sidebar    on Expanded and Wide
    └── Stack
        ├── (tabs)     its TabBar renders only on Compact
        ├── settings   pushed screens; the rail or sidebar stays beside them
        └── quick-add  form sheet
```

- `AppShell` sits beside the whole root stack, not inside the tabs, so the rail or sidebar stays
  in place on the settings screens. Choosing a tab from there calls `router.navigate(tab.href)`,
  which leaves the settings stack and switches tab.
- The tree has the same shape in every class (the navigation slot is just empty on phones), so
  resizing a browser window across a breakpoint keeps the current screen and its history.
- `TABS` in `components/tab-bar.tsx` is the one list of tabs, with each tab's `href`. The tab bar,
  the rail and the sidebar all read it. `tabForPath()` decides which tab is current; the settings
  screens count as More. While the quick-add sheet is open, the shell keeps the tab underneath
  it marked.
- The sidebar shows the four main tabs, then a "More" group. For now that group holds only
  Settings, which opens the More screen. Net worth and planning, Habits and Reports join the
  group as their screens are built; the account and wallet list joins the sidebar in Phase 2.
- The collapsed state of the sidebar lasts for the session only. Keeping it per device belongs
  with Settings › Appearance.
- When the rail stands in for the collapsed desktop sidebar, its "+" is replaced by "Expand
  sidebar", because the top bar already has "Add transaction".

## Accessibility

The rail and the sidebar use the same pattern as the tab bar: a `tablist` of `tab` items with
`aria-selected` on the current one, because React Native has no `aria-current` prop. The current
item is never marked by colour alone: it has a filled icon, a bolder label and a surface
background with a border.

## Things that are easy to break

- **Wrapping the stack differently per size.** If `AppShell` returned a different tree on phones,
  crossing a breakpoint would remount the navigator and drop the user on the first screen.
- **Tailwind's default breakpoints.** They are cleared on purpose: Tailwind's `sm` (640) would sit
  above Medium (600), and its `md` (768) is not a design breakpoint.
- **A new tab or route.** Add it to `TABS` (with its `href`) and the tab bar, rail and sidebar pick
  it up. A new pushed screen that belongs to a tab needs a line in `tabForPath()`.

## Checked

In Chromium against `wrangler dev`, light and dark: at 1280 and 1600 px the sidebar navigates,
stays on Profile and Security, collapses to the rail and opens again; at 800 px the rail
navigates, including into the settings screens; resizing from 800 to 390 px keeps the screen; at
390 px nothing changed and the page has no horizontal scroll. No console errors. The exported web
CSS uses only the 600, 1024 and 1440 px breakpoints.

## Not done yet

Native tablet builds (an iPad or Android tablet in landscape), the account and wallet list in the
sidebar, the list + detail and inspector panes, the `Ctrl K` command menu, and keeping the
collapsed state per device.
