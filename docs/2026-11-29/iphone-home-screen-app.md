# iPhone home-screen app (installable web app)

**Version:** 0.7.0 · **Date:** 2026-11-29 · **Scope:** decisions log "iOS launches as a home-screen
web app"; implementation plan Phase 1 ("works on all three platforms")

iOS ships as the web app added to the home screen, not as an App Store app. This note is for anyone
who touches the web build, the HTML head, the service worker or the session handling at the root of
the app. It explains what makes the web app installable and able to open offline, and what is
easy to break.

## What is in place

| Part | Where | What it does |
| ---- | ----- | ------------ |
| HTML template | `apps/mobile/public/index.html` | Expo's template for `web.output: "single"`, plus the manifest link, the apple-touch-icon, the home-screen meta tags, `theme-color` for light and dark, `viewport-fit=cover` and the page background colour |
| Web manifest | `apps/mobile/public/manifest.json` | Name, short name, standalone display, start URL and scope `/`, colours from design system §15, the 192, 512 and maskable 512 icons |
| Icons | `apps/mobile/public/apple-touch-icon.png`, `public/icons/` | Copies of `context/design/system/assets/app-icons/web/` |
| Service worker | `apps/mobile/web/service-worker.js` → `dist/sw.js` | Precaches the whole export; pages come from the network when online and from the cache when offline |
| Build step | `apps/mobile/scripts/build-sw.mjs` | Runs after `expo export` (`pnpm --filter @pluthos/mobile build`). Writes `dist/sw.js` with the file list and a content version, then adds the registration script to `dist/index.html` |
| Last session | `apps/mobile/src/lib/last-session.ts` | On the web, remembers the signed-in user's id and session expiry, so the app opens signed in when the API can't be reached |

Everything in `public/` is copied to the root of `dist/` by `expo export`. Expo does not make a
manifest from `app.json`, so `public/manifest.json` is the one that counts. The `web` keys in
`app.json` only set the page title and favicon.

## How the service worker behaves

- **Install:** it caches every exported file of this version (about 6 MB: the JavaScript, CSS, the
  seven font files the app uses, icons and the page). It fetches past the HTTP cache, so an old
  page can't pair with new scripts.
- **Pages:** a page request goes to the network first, so a new deploy shows up as soon as the app
  is online. Offline, it gets this version's cached page, which also serves deep links such as
  `/settings/profile`.
- **Files:** everything else comes from the cache. File names carry content hashes, so a cached copy
  is always the right one.
- **The API is never cached.** It lives on another origin, and offline data belongs to sync.
- **Updates:** a new version installs in the background and waits. It takes over on the next launch,
  after every window of the old one has closed, and then deletes the old cache. There is no
  `skipWaiting`, so a running page is never switched to new files halfway through.
- **Dev server:** the dev server never registers a service worker, because only the build step
  writes `sw.js` and the registration script.

## Opening offline while signed in

The web session is an HTTP-only cookie, so the app learns who is signed in by asking the API. When
the API can't be reached, BetterAuth's `useSession()` returns no data and an `error`. Before this
change, the root layout read that as "signed out". It showed the sign-in screen, and `SyncProvider`
cleared the device store, unsent changes included.

Now:

- `_layout.tsx` treats "no data and an error" as **unknown**, not as signed out. On the web, it falls
  back to the user remembered by `last-session.ts` (only the id and expiry, never the token). The app
  opens signed in, and the offline banner shows.
- `SyncProvider` takes `signedOut`, which is true only when the server has answered that nobody is
  signed in. While the session is unknown, it neither opens the store for anyone nor clears it.
- The memory is written when the server returns a session, and removed when the server says nobody
  is signed in. An expired session is ignored.

On iOS and Android, the BetterAuth Expo plugin keeps its own session cache in secure storage, so
`last-session.ts` does nothing there. The store guard in `SyncProvider` applies on every platform.

## Things that are easy to break

- **Keep `/` in the precache, not `/index.html`.** Cloudflare Pages (and `wrangler pages dev`)
  redirects `/index.html` to `/`, and a redirected response can't answer a page request.
- **Import font weights one by one** (`@expo-google-fonts/inter/400Regular`). The package index
  pulls in every weight. The export then grows from 6 MB to 14 MB, and the service worker
  precaches all of it.
- **Don't add `skipWaiting()`** without a reload prompt. Route chunks load lazily, and a page
  running old code would ask for files the new cache doesn't have.
- **Don't treat an `error` from `useSession()` as signed out.** Signing out clears the device store.
- **Don't put the session token in `localStorage`.** The cookie stays HTTP-only for a reason.
- **`public/assets/` is reserved by Expo.** Put new public files elsewhere, as the icons are in
  `public/icons/`.

## Checked

In Chromium at 390 px, against `wrangler pages dev dist` and `wrangler dev`:

- Chrome's manifest report has no errors, and its installability check has no errors.
- The service worker activates, controls the page and holds 54 files.
- The page head has `viewport-fit=cover`, both theme colours, the home-screen tags and the 180 px
  touch icon.
- After sign-up, the remembered session holds the user id and expiry and no token.
- With both servers stopped and the browser offline:
  - the app opens on the dashboard, signed in, and the offline banner shows;
  - all seven fonts load;
  - the device store still belongs to the same user;
  - `/settings/profile` opens.
- After sign-out, the memory and the store are both empty, and an offline launch shows sign-in.
- **Updates:** a new build installs and waits while a page is open, so two caches exist. After a
  relaunch, only the new cache is left.
- **Mutation check:** with the store guard removed, a launch with the API down and nobody
  remembered cleared the device store. With the guard, the store was kept.

## Not checked

- A real iPhone: Add to Home Screen, the status bar with `default` style in light and dark, the
  home-indicator inset, and IndexedDB and the service worker in a home-screen app.
- Android's install prompt on a phone.
- A deploy to Cloudflare Pages: the web app has no preview address yet.
- Signing out while offline. It needs the server, so it does nothing until the app is back online.
