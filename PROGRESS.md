# Iframe Embed Mode - Implementation Progress

## Status: MVP Complete

## Files Created (12)

| # | File | Status | Description |
|---|------|--------|-------------|
| 1 | `src/embed/utils/EmbedContext.js` | Done | React context + useEmbed() hook, URL param parsing |
| 2 | `src/embed/utils/postMessageBridge.js` | Done | PostMessage communication bridge (LC: prefix, origin validation) |
| 3 | `src/embed/utils/themeProvider.js` | Done | CSS custom property theme overrides from URL params |
| 4 | `src/embed/utils/embedAuth.js` | Done | Token injection from URL params into sessionStorage |
| 5 | `src/embed/utils/walletAdapter.js` | Done | Wallet bridge placeholder (balance update notifications) |
| 6 | `src/embed/redux/embed.slice.js` | Done | Redux slice for embed state management |
| 7 | `src/embed/EmbedShell.scss` | Done | Embed layout styles (full viewport, no chrome) |
| 8 | `src/embed/hooks/useEmbedNavigationGuard.js` | Done | Catches non-embed navigations, redirects to embed routes |
| 9 | `src/embed/EmbedShell.jsx` | Done | Chrome-less app shell (no Header/SideNavBar/Footer) |
| 10 | `src/embed/pages/EmbedLobbyPage.jsx` | Done | Live stream lobby with StreamCard grid |
| 11 | `src/embed/pages/EmbedPlayerPage.jsx` | Done | Stripped-down game + live stream view |
| 12 | `frontend/PROGRESS.md` | Done | This file |

## Files Modified (5)

| # | File | Status | Change |
|---|------|--------|--------|
| 13 | `src/utils/constants/index.js` | Done | Added EMBED_STREAMS and EMBED_PLAY to ROUTE_PATHS |
| 14 | `src/routes/index.jsx` | Done | Added `/embed` route before CustomRoutes in Switch |
| 15 | `src/redux-store/redux/index.js` | Done | Added embed slice to combineReducers |
| 16 | `src/App.js` | Done | Skip geofence check for /embed/ routes |
| 17 | `src/network/interceptors/index.js` | Done | Guard signOut in embed mode on 401 |

## Verification Checklist

- [ ] `/embed/streams` — lobby grid with NO header/sidebar/footer
- [ ] Click stream card — navigates to `/embed/play/:username`
- [ ] Player game page renders with video + betting table, no chrome
- [ ] `?primaryColor=%23FF0000` — background turns red
- [ ] Browser console shows `LC:READY` postMessage sent
- [ ] Navigate to non-embed path from embed — guard redirects back
- [ ] Normal app routes completely unaffected
- [ ] `?token=<valid-jwt>` — API calls authenticate

## Architecture

```
/embed/streams        → EmbedShell → EmbedLobbyPage (StreamCard grid)
/embed/play/:username → EmbedShell → EmbedPlayerPage (PlayersGamePage)
```

- EmbedShell bypasses entire app shell (Header, SideNavBar, Footer, geofencing)
- Theme colors configurable via URL params (primaryColor, accentColor, backgroundColor)
- PostMessage bridge sends LC:READY, LC:BALANCE_UPDATE, LC:SESSION_END to parent
- Navigation guard catches any non-embed navigations from reused components
