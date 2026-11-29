# Banner, bottom sheet and inspector

**Version:** 0.5.0 · **Date:** 2026-11-29 · **Scope:** implementation plan Phase 1 base
components (design system §8.2, §8.3 and the offline pattern in §10)

This note is for anyone who needs to tell the user something across a screen (a banner), or show
more about something without leaving the screen (a detail: a transaction, "how is this
calculated"). It explains which component to use and the traps found while building them.

## Banner

```tsx
<Banner tone="warning" message="Two categories are underfunded this month." />
<Banner tone="negative" message="Your bank connection has expired." action={{ label: "Reconnect", onPress }} />
```

- `tone` is one of the five status tones: positive, neutral, warning, negative, info. The tint,
  text colour and icon come from `STATUS_TONES` in `components/status-pill.tsx`, the same table
  the status pill uses, so a tone always looks the same and always has its icon.
- One sentence, at most one action. The action is a text button in the tone's text colour.
- It is a `role="status"` region, so screen readers announce it when it appears.
- Place it under the top bar, above the screen title.

**The offline banner** is built into `Screen`: every signed-in screen shows a neutral banner
while `expo-network` reports no connection, and hides it when the connection is back. Nothing
queues while offline yet, so the copy says plainly that nothing loads or saves. When sync lands,
change the copy and add the "pending" marker on queued edits (design system §10).

## Detail: bottom sheet or inspector

A screen never picks between the two. It passes a `detail` to `Screen`:

```tsx
const [open, setOpen] = useState(false);

<Screen
  title="Expenses"
  detail={open ? { title: "Lidl, 18 Nov", content: <TransactionDetail id={id} />, onClose: () => setOpen(false) } : null}
>
```

| Window class | Shown as |
| ------------ | -------- |
| Compact (phone), Medium (tablet) | `BottomSheet`: a modal over a scrim; on tablets centred and at most 640 px wide |
| Expanded, Wide (desktop) | `Inspector`: a 360 px pane on the right of the screen, beside the content |

Resizing a window with a detail open moves it between the two. Both share the header row in
`components/detail.tsx` (title, close button).

The bottom sheet closes on the close button, a tap on the scrim, a drag down of 80 px or more
from the header, Escape on the web and the back gesture on Android. On the web the modal keeps
keyboard focus inside it.

## Things that are easy to break

- **Do not give the sheet its own `role="dialog"`.** React Native Web's `Modal` already renders a
  dialog with `aria-modal`; a second role makes two nested dialogs. The sheet's label is passed to
  the `Modal` (`accessibilityLabel`), which the web build puts on that dialog.
- **Keep the sheet header `select-none`.** Without it, a mouse drag selects the title text, and
  the next press starts the browser's own text drag, which swallows the move events: the sheet
  then cannot be dragged again.
- **The header claims the press at the start** (`onStartShouldSetPanResponder`). Waiting for a
  move to claim it never worked on the web. The close button inside the header still gets its own
  presses, because the deepest responder wins.
- The drag offset is plain state on a plain `View`, not `Animated`, so the sheet keeps its
  Uniwind classes on native too (a native `Animated.View` does not take `className`).

## Checked

In Chromium against `wrangler dev`, through a temporary route deleted before the commit: all five
banner tones and the action; the sheet at 390 px with every way of closing, a short drag that
leaves it open, mouse and touch drags, and focus kept inside; offline and back online; the
centred sheet at 800 px; the inspector at 1280 px; resizing with a detail open; light and dark;
no console errors.

## Not done yet

No screen uses the sheet or the inspector yet: quick add and transaction detail (Phase 2) and
"how is this calculated" (Phase 3) will. Dialog, toast and the loading skeleton (§8.3) are still
to build. Native iOS and Android have not been tried.
