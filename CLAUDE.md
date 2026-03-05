# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm start              # Start dev server (CRA)
npm run build          # Production build
npm run build:staging  # Staging build (same as build)
npm test               # Run tests (Jest via react-scripts)
npm run lint           # Lint with StandardJS: standard src/**/*.{js,jsx}
npm run lint:fix       # Auto-fix lint issues
```

**Pre-commit hook:** Husky runs `lint-staged` on commit, which auto-fixes and lints all staged `.js`/`.jsx` files with StandardJS. Code must pass `standard` linting to commit.

**Node requirement:** `>=16.13.1`

**Environment setup:** Copy `.env.sample` to `.env` and fill in values. Key vars: `REACT_APP_BACKEND_URL_HTTP` (API), `REACT_APP_BACKEND_URL_WS` (WebSocket), `REACT_APP_RETIC_PUBLISHABLE_KEY` (geofencing — replacing Radar), `REACT_APP_ZEGO_CLOUD_APP_ID` (live streaming).

## Architecture Overview

This is a **React 17 + Redux Toolkit** gaming platform frontend built with Create React App.

### Entry Flow
- `src/index.js` renders `<App>` in StrictMode
- `src/App.js` wraps the app in Redux `<Provider>`, runs geofencing check, and blocks rendering with `<RegionBlockOverlay>` if the user is in a restricted region
- `src/routes/index.jsx` wraps with `<BrowserRouter>` and `<Suspense>` for lazy loading
- `src/routes/routes.jsx` renders the main layout (Header, SideNavBar) and maps routes from `src/routes/routesList.js`

### Geofencing / Region Blocking (Retic Geofence SDK)

Uses `@retic/geofence-sdk` with a single `trackOnce()` call at app mount that handles IP geolocation, browser geolocation (with IP fallback), fraud detection (VPN/proxy/tor/GPS spoofing), geofence evaluation, and server-side location rules — all in one request.

**Files involved:**
- `src/utils/geofence/reticGeofence.js` — single `checkGeofence()` function (initializes Retic, calls `trackOnce()`, returns `rules.allowed && fraud.passed`)
- `src/App.js` — calls `checkGeofence()` on mount, dispatches `setRegionRestricted`
- `src/redux-store/redux-slices/Users/user.js` — Redux state (`isRegionRestricted`)
- `src/components/RegionBlockOverlay/RegionBlockOverlay.jsx` — blocked UI with US state lists

**Single check at app mount** (`src/App.js`):
1. Checks for a **bypass key** — if `?access=<key>` is in the URL matching `REACT_APP_GEO_BYPASS_KEY`, saves to `localStorage` key `geo_bypass`. If match found, sets `isRegionRestricted = false` and skips all checks.
2. Calls `checkGeofence()` → `retic.trackOnce()` → returns `result.rules.allowed && result.user.fraud.passed`
3. Dispatches `setRegionRestricted(!isAllowed)`. On error → `setRegionRestricted(true)` (fail-closed).

**Rendering behavior:**
- `isRegionRestricted === null` (pending) → `<Loader />`
- `isRegionRestricted === true` → `<RegionBlockOverlay />` (full-screen block)
- `isRegionRestricted === false` → normal app

**Redux state** (`user.js`): `isRegionRestricted` starts `null`, set to `true`/`false` by `setRegionRestricted`. Preserved across `resetUserStates` (survives logout).

**RegionBlockOverlay** (`RegionBlockOverlay.jsx`): Full-screen fixed overlay (z-index 10000) showing logo, US map, hardcoded included/excluded US state lists, Terms link, and support email.

**Env vars:**
- `REACT_APP_RETIC_PUBLISHABLE_KEY` — Retic SDK publishable key
- `REACT_APP_GEO_BYPASS_KEY` — bypass key for `?access=` URL param

**No secondary checks:** Login and email verification no longer perform separate geofence/fraud checks. If the user can see the app, they passed the mount check. Country/state allow-lists and fraud rules are configured server-side in the Retic dashboard.

### State Management (Redux Toolkit)
- **Store:** `src/redux-store/store.js`
- **Root reducer:** `src/redux-store/redux/index.js` combines all slices
- **Central slices:** `src/redux-store/redux-slices/` — organized by domain (Auth, Users, Games, Wallet, etc.)
- **Central thunks:** `src/redux-store/redux/thunk/` — async actions calling API services
- **Colocated game Redux:** Some games have their own slices/thunks colocated under `src/pages/AHOriginalsGames/<GameName>/redux/` (e.g., AtomicRouletteGame has its own slices and thunks)
- Components use `useSelector` and `useDispatch` hooks throughout

### API Layer
- **Axios setup:** `src/network/apis/index.js` — single `USER_URL` microservice instance, injects bearer tokens
- **Interceptors:** `src/network/interceptors/index.js` — auto-attaches auth token, handles 401 (auto-logout) and 500 errors
- **Services:** `src/network/services/` — one file per domain (auth, users, casino, games, bonus, etc.)
- Request pattern: `axiosInstanceService(method, uri, data, { server, loader, successMessage, ... })`

### Real-Time (Socket.IO)
- **Hooks:** `src/socket-resources/hooks/` — each socket namespace has a dedicated hook (wallet, live-chat, crash-game, atomic-roulette, leaderboard, live-wins)
- **Namespaces:** `src/socket-resources/namespaces/index.js`
- **Events:** `src/socket-resources/event-constants/`
- Pattern: hooks create `io()` connections with bearer auth, listen for events, dispatch to Redux, return cleanup functions

### Routing
- **Route definitions:** `src/routes/routesList.js` (~510 lines)
- **Route protection HOCs:** `PrivateRoute` (requires auth token) and `PublicRoutes` in `src/routes/HOC/`
- Most pages are lazy-loaded via `React.lazy()`

### Authentication
- Token stored in `sessionStorage` (key: `ah_authtoken`) — see `src/utils/common-services/cookie.services.js`
- `getAuthToken()` / `setAuthToken()` for token access
- `signOut()` clears all session data (token, Zego token, streaming details, bonus flags)
- Interceptor auto-attaches `Bearer` token to all requests
- 401 responses trigger automatic sign-out

### Toast / Notifications
- Custom toast system: `src/components/CustomAddToast` — `<CustomToastWrapper>` wraps the app, `useToast()` hook provides `addToast()`
- Not using the default react-toast-notifications API directly; uses a custom wrapper

### Styling
- **SCSS** throughout — global styles in `src/sass/`, component-scoped `.scss` files alongside components
- Entry: `src/sass/main.scss` with `@use` imports
- No CSS-in-JS or Tailwind — pure SCSS with variables, mixins, nesting

### Game Rendering
- `src/GamePixiLogic/` — Pixi.js canvas rendering for AtomicRoulette, Blackjack, Crash, Roulette
- `react-unity-webgl` for Unity-based casino games
- Zego Cloud (`zego-express-engine-webrtc`) for live video streaming in Atomic Roulette

### Localization
- i18next + react-i18next — config in `src/config/i18n.js`
- Translations: `src/config/locales/{en,de,es,fr,pt,ru}/`
- Usage: `const { t } = useTranslation('namespace')`

### Key Directories
- `src/components/` — reusable UI components
- `src/pages/` — page-level components and containers
- `src/Hooks/` — custom React hooks (useAsyncState, useComponentVisible, etc.)
- `src/utils/` — utilities and constants
- `src/helpers/` — helper functions and message definitions

## Related Repositories

- **User Backend:** https://gitlab.com/grepruby/projects/client/after-hours/live-chance-sweep/user/backend

## Code Conventions

- **StandardJS** style — no semicolons, single quotes, 2-space indentation
- **Functional components** with hooks as the primary pattern
- **Forms:** react-hook-form + yup for validation
- **react-router-dom v5** — uses `useHistory()`, `useLocation()`, `useParams()`
- Environment variables prefixed with `REACT_APP_` (CRA convention)
