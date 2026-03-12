# Live-Streaming Game Iframe Extraction Analysis

## 1. Current Architecture Summary

### What the Streaming Game Depends On Today

The Atomic Roulette live-streaming game is deeply integrated into the LiveChance platform. Here is every dependency it has:

#### Component Structure (Dual-Interface)
- **Streamer side:** `src/pages/AHOriginalsGames/AtomicRouletteGame/pages/StreamerGamePage/` — broadcasts video via Zego Cloud, places bets, selects casino games for bet-behind
- **Player side:** `src/pages/AHOriginalsGames/AtomicRouletteGame/pages/PlayersGamePage/` — watches stream, places roulette bets, opts into bet-behind
- **Supporting pages:** `LandingPage`, `LobbyListingForStreams`, `StartAStream` (setup flow)
- **Shared components:** `AtomicRouletteTable`, `HostBet`, `BetBehindPanel`, `BetBehindStreamerPanel`, `BetBehindEventFeed`, `GameSelectionGallery`

#### Redux State (3 Colocated Slices + 5 Central Slices)
Colocated in `src/pages/AHOriginalsGames/AtomicRouletteGame/redux/`:
- `atomicRouletteGame.slice` — round state, bet data, stream profile, creator mode, leaderboards
- `betBehind.slice` — opt-in session, casino game state, round results
- `chat.slice` — chat messages keyed by meetingId

Central slices the game reads from:
- `user` — `user.user` (id, userName, wallets), `user.selectedWallet` (id, amount, currencyId)
- `gameSetting` — `systemGameData` (payouts, limits), `clientSeed` (provable fairness)
- `games` — `setUpdateSystemMyBet` (system-wide bet log)
- `settings` — `setShowSideNav(false)` (hides sidebar on game pages)
- `casinoGame` — `casinoGameList` (Vegas provider games for bet-behind gallery)

#### Socket.IO Namespaces (4 Active During Gameplay)
1. `/atomic-roulette` — round lifecycle events (start, timer, result, stop, bets, stream-ended). Uses Manager pattern with `hostId` query param. No auth header.
2. `/bet-behind` — casino round events (roundStarted, roundResolved, roundRefunded, gameSelected, gameDeselected, insufficientFunds, viewer count). Uses Bearer auth header.
3. `/live-chat` — chat messages. Manager pattern with `hostId` query param. No auth.
4. `/wallet` — balance updates after bets/wins. Direct `io()` connection with Bearer auth.

#### Pixi.js Rendering (`src/GamePixiLogic/AtomicRoulette/`)
- `appPixi.js` — 300x300 PIXI.Application canvas instance
- `gameLogic.js` — roulette spin physics, ball rotation, easing
- `gameManager.js` — orchestrates start/stop/reset
- `bridge.js` — React integration: exports `pixiStartRoulette()`, `pixiStopRoulette(number)`, `pixiResetRoulette()`
- `gameUI.js` — wheel, numbers, ball graphics

#### Zego Cloud (Live Video Streaming)
- **Publisher (streamer):** `useLiveStreamingHook.js` — initializes `ZegoExpressEngine`, publishes camera + audio, handles screen share via `getDisplayMedia()`
- **Subscriber (player):** `useLiveStreamingWindowHook.js` — subscribes to streams, creates remote views, audio visualizer
- Token fetched via `GET /user-host/get-zego-token`, stored in sessionStorage

#### API Endpoints (All on USER microservice)
- Betting: `POST /atomic-roulette/place-bet`, `POST /atomic-roulette/host-place-bet`
- Streaming: `POST /user-host/publish-stream`, `POST /user-host/end-stream`, `GET /user-host/stream-state/{meetingId}`
- Casino games: `POST /user-host/select-game`, `POST /user-host/deselect-game`
- Bet-behind: `POST /bet-behind/opt-in`, `POST /bet-behind/opt-out`, `PUT /bet-behind/bet-amount`
- Leaderboards: `GET /atomic-roulette/top-wins`, `GET /atomic-roulette/top-bets`
- Settings: `GET /user/bet-setting`, `POST /user/default-bet-setting`

#### Authentication
- JWT stored in `sessionStorage` key `ah_authtoken`
- Request interceptor attaches `Authorization: Bearer <token>` to all Axios requests
- Socket auth: wallet and bet-behind sockets send Bearer token; AR and chat use query params only
- 401 responses trigger automatic sign-out

#### App Shell Dependencies
- `<Provider store={store}>` (Redux)
- `<CustomToastWrapper>` (notifications)
- `<BrowserRouter>` + `<Suspense>` (routing/lazy loading)
- Geofencing via `@retic/geofence-sdk` `trackOnce()` at mount
- `<WalletSubscription>` in Header (real-time balance sync)
- i18next for localization

---

## 2. Three Options for Extraction

### Option A: Separate Standalone React App

**Description:** Create a new CRA/Vite project that contains only the game components, its own Redux store (3 game slices + minimal user/wallet state), socket hooks, Pixi.js layer, and Zego integration. Deployed independently on its own domain (e.g., `embed.livechance.com`).

**Architecture:**
```
Third-party casino site
  └─ <iframe src="https://embed.livechance.com/play?walletId=...&token=...">
       └─ Standalone React app
            ├─ Redux store (game slices only)
            ├─ Socket connections (AR, bet-behind, chat, wallet)
            ├─ Pixi.js roulette canvas
            ├─ Zego Cloud video
            └─ PostMessage bridge to parent
```

**Pros:**
- Clean separation — no risk of breaking the main app
- Independent deploy cycles; third-party SLA independent of main site
- Smaller bundle size (~200-400KB vs 2MB+ main app) — faster iframe load
- Can use modern tooling (Vite, React 18+) without migrating main app
- Easier to audit security surface for third-party embedding
- Can enforce strict CSP headers specific to embed context

**Cons:**
- Significant upfront effort: must extract and duplicate ~71 game files, 6 socket hooks, Pixi.js layer, Zego integration
- Code duplication — changes to game logic must be synced across two repos
- Need separate CI/CD pipeline, hosting, monitoring
- Must re-implement auth flow for third-party token exchange
- Testing surface doubles

**Effort:** 4-6 weeks for one developer. ~2 weeks extracting code, ~1 week wallet bridge, ~1 week PostMessage protocol, ~1-2 weeks testing and hardening.

---

### Option B: Embedded Route in Existing App with Iframe-Mode Flag

**Description:** Add a new route (e.g., `/embed/play/:meetingId`) in the existing app that renders the game without the shell (no Header, no SideNavBar, no geofencing overlay). A query parameter `?iframe=true&token=...` triggers "embed mode" which strips the chrome and uses the third-party wallet bridge instead of native wallet.

**Architecture:**
```
Third-party casino site
  └─ <iframe src="https://app.livechance.com/embed/play/abc123?iframe=true&token=...&walletId=...">
       └─ Existing React app (iframe mode)
            ├─ Skip Header, SideNavBar, geofencing
            ├─ Existing Redux store + game slices
            ├─ Existing socket connections
            ├─ PostMessage bridge to parent (wallet sync)
            └─ Modified WalletSubscription (iframe-aware)
```

**Pros:**
- Fastest to implement — reuses all existing code paths
- Zero code duplication — game logic stays in one place
- Existing CI/CD, monitoring, and infrastructure
- Bug fixes automatically apply to both contexts
- Team already knows the codebase

**Cons:**
- Couples embed availability to main app deploys and uptime
- Main app bundle is large (~2MB+); iframe loads unnecessary code (all other games, casino, etc.)
- Harder to enforce different CSP/security policies for embed vs main
- Risk of regressions: changes to shared components could break embed mode
- Geofencing, auth interceptors, and error handlers need conditional logic (increases complexity)
- Must carefully gate features (no deposits, no navigation to other pages)

**Effort:** 2-3 weeks. ~3 days new route + embed mode flag, ~3 days wallet bridge, ~3 days PostMessage protocol, ~1 week testing.

---

### Option C: Micro-Frontend via Webpack Module Federation

**Description:** Use Webpack 5 Module Federation to expose the Atomic Roulette game as a remote module. The main app and any third-party host can load the game module at runtime. Shared dependencies (React, Redux) are federated to avoid duplication.

**Architecture:**
```
Third-party casino site (host)
  └─ Loads remote module from https://embed.livechance.com/remoteEntry.js
       └─ AtomicRouletteGame federated module
            ├─ Shared React, Redux (resolved at runtime)
            ├─ Game components + slices
            ├─ Socket connections
            ├─ Pixi.js + Zego
            └─ Wallet adapter interface

OR via iframe wrapper:

Third-party casino site
  └─ <iframe src="https://embed.livechance.com/shell">
       └─ Thin shell app (host)
            └─ Loads AtomicRouletteGame remote module
```

**Pros:**
- Most architecturally sound — true module boundary with shared runtime deps
- No code duplication; single source of truth
- Can be consumed by multiple hosts (main app + embed shell + future hosts)
- Shared dependencies reduce total bundle size across consumers
- Clear contract/interface between game module and host

**Cons:**
- Highest complexity — requires migrating from CRA to custom Webpack 5 config (CRA doesn't support Module Federation natively)
- Significant learning curve for the team
- Runtime dependency resolution can cause subtle version mismatch bugs
- Third-party casinos likely won't adopt Module Federation — still need an iframe wrapper for them, reducing the benefit
- Debugging federated modules across remotes is harder
- CRA ejection or migration to Vite/custom config required

**Effort:** 6-10 weeks. ~2 weeks Webpack migration, ~2 weeks module federation setup, ~2 weeks game extraction and adapter, ~2-4 weeks testing and stabilization.

---

### Recommendation

**Option B (Embedded Route)** for the MVP — it's 2-3 weeks of work and lets you validate the business case with real third-party partners. If embedding gains traction and you need independent scaling/deploys, migrate to **Option A** (Standalone App) in a second phase using the PostMessage protocol and wallet bridge you already built for Option B.

Option C is over-engineered for this use case since third-party casinos will use iframes regardless.

---

## 3. Wallet Integration Strategy

### Current Wallet Architecture
- User has multiple wallets: `user.wallets[]` each with `{id, amount, currencyId, currency: {code}}`
- Active wallet tracked in `user.selectedWallet`
- Real-time updates via `/wallet` socket namespace → `WalletSubscription` component
- Balance deducted server-side on bet placement; socket pushes new balance
- Currency selection persisted in `sessionStorage` key `CURRENT_SELECTED_CURRENCY`

### Third-Party Wallet Bridge Design

The host casino manages the player's real balance. LiveChance manages a **session escrow wallet** on the backend.

#### Session Lifecycle

```
1. HOST CASINO → iframe postMessage: INIT_SESSION
   {
     walletId: "host-wallet-abc",
     balance: 5000,          // cents or smallest unit
     currencyCode: "USD",
     playerToken: "jwt...",   // host-signed player identity
     sessionId: "uuid"
   }

2. LIVECHANCE BACKEND: Creates temporary session wallet
   - Validates host's playerToken via pre-shared API key
   - Credits session wallet with declared balance
   - Returns LC auth token + session wallet ID

3. GAME PLAYS NORMALLY
   - Bets deduct from session wallet (existing flow)
   - Wins credit to session wallet (existing flow)
   - /wallet socket pushes balance updates
   - iframe postMessage: BALANCE_UPDATE → host casino can show running balance

4. SESSION END (player closes, navigates away, or explicit end)
   - iframe postMessage: SESSION_ENDING { finalBalance: 4200 }
   - Backend settles: calls host casino's webhook with final balance
   - Host casino credits player's real wallet with finalBalance
   - Session wallet zeroed out
```

#### Wallet Adapter (Frontend)

```javascript
// src/utils/iframe/walletAdapter.js

class IframeWalletAdapter {
  constructor () {
    this.isIframeMode = false
    this.hostOrigin = null
    this.sessionWalletId = null
  }

  initialize (config) {
    this.isIframeMode = true
    this.hostOrigin = config.origin
    // Use LC-issued session wallet as selectedWallet
    // Existing Redux flow works unchanged
  }

  notifyBalanceUpdate (newBalance) {
    window.parent.postMessage({
      type: 'BALANCE_UPDATE',
      balance: newBalance,
      sessionId: this.sessionId
    }, this.hostOrigin)
  }

  notifySessionEnd (finalBalance) {
    window.parent.postMessage({
      type: 'SESSION_ENDED',
      finalBalance,
      sessionId: this.sessionId
    }, this.hostOrigin)
  }
}
```

#### Why Session Escrow Works
- The existing game code doesn't need to change — it already bets against `selectedWallet`
- Socket balance updates work the same way (server pushes to `/wallet`)
- No direct wallet-to-wallet transfer during gameplay — settlement happens once at session end
- Host casino never directly calls LC's bet APIs — the game does it through its existing flow

---

## 4. PostMessage Communication Protocol

### Message Format

All messages use a consistent envelope:

```typescript
interface IframeMessage {
  type: string           // Event type (namespaced)
  version: '1.0'         // Protocol version for future compat
  sessionId: string      // Unique session identifier
  timestamp: number      // Unix ms
  payload: object        // Event-specific data
}
```

### Parent → Iframe (Host Casino → Game)

| Message Type | Payload | Description |
|---|---|---|
| `LC:INIT_SESSION` | `{ walletId, balance, currencyCode, playerToken, locale?, theme? }` | Initialize game session with player identity and balance |
| `LC:UPDATE_BALANCE` | `{ balance }` | Host-initiated balance update (e.g., mid-session top-up) |
| `LC:END_SESSION` | `{ reason: 'user_action' \| 'timeout' \| 'admin' }` | Request graceful session end |
| `LC:SET_LOCALE` | `{ locale: 'en' \| 'es' \| ... }` | Change language |
| `LC:PING` | `{}` | Health check |

### Iframe → Parent (Game → Host Casino)

| Message Type | Payload | Description |
|---|---|---|
| `LC:READY` | `{ version, supportedCurrencies }` | Iframe loaded, ready to receive INIT_SESSION |
| `LC:SESSION_STARTED` | `{ sessionId, walletId }` | Session successfully initialized |
| `LC:BALANCE_UPDATE` | `{ balance, delta, reason: 'bet' \| 'win' \| 'tip' }` | Real-time balance change notification |
| `LC:BET_PLACED` | `{ betId, amount, betType, roundId }` | Player placed a bet |
| `LC:BET_RESULT` | `{ betId, amount, winAmount, netResult, roundId }` | Bet resolved |
| `LC:SESSION_ENDED` | `{ finalBalance, totalBets, totalWins, duration }` | Session complete, final settlement data |
| `LC:ERROR` | `{ code, message }` | Error occurred |
| `LC:PONG` | `{}` | Response to PING |

### Implementation

```javascript
// src/utils/iframe/postMessageBridge.js

const LC_PREFIX = 'LC:'

class PostMessageBridge {
  constructor () {
    this.handlers = new Map()
    this.allowedOrigins = new Set()
    this.listener = null
  }

  start (allowedOrigins) {
    this.allowedOrigins = new Set(allowedOrigins)
    this.listener = (event) => {
      if (!this.allowedOrigins.has(event.origin)) return
      if (!event.data?.type?.startsWith(LC_PREFIX)) return
      const handler = this.handlers.get(event.data.type)
      if (handler) handler(event.data, event.origin)
    }
    window.addEventListener('message', this.listener)
  }

  stop () {
    window.removeEventListener('message', this.listener)
  }

  on (type, handler) {
    this.handlers.set(type, handler)
  }

  send (type, payload) {
    if (window.parent === window) return // Not in iframe
    window.parent.postMessage({
      type,
      version: '1.0',
      sessionId: this.sessionId,
      timestamp: Date.now(),
      payload
    }, this.targetOrigin)
  }
}
```

### Handshake Sequence

```
1. Host loads iframe
2. Iframe app mounts → sends LC:READY
3. Host receives READY → sends LC:INIT_SESSION with playerToken + balance
4. Iframe validates token with backend → creates session wallet
5. Iframe sends LC:SESSION_STARTED
6. Normal gameplay begins (LC:BET_PLACED, LC:BALANCE_UPDATE, LC:BET_RESULT flow)
7. On exit: LC:SESSION_ENDED with final balance
```

---

## 5. Backend Changes Required

### New API Endpoints

#### Partner Management
- `POST /partner/register` — Register a third-party casino partner (admin). Stores: name, domain whitelist, API key, webhook URL, allowed currencies, fee structure
- `GET /partner/:id` — Get partner config
- `PUT /partner/:id` — Update partner settings

#### Session Management
- `POST /embed/session/create` — Create embedded game session
  - Input: `{ partnerApiKey, playerToken, walletId, balance, currencyCode }`
  - Validates partner API key, verifies playerToken signature, creates session wallet, issues short-lived LC auth token
  - Returns: `{ sessionId, authToken, walletId }`
- `POST /embed/session/end` — End session and trigger settlement
  - Input: `{ sessionId }`
  - Freezes session wallet, calculates final balance, calls partner webhook
  - Returns: `{ finalBalance, settled: true }`
- `GET /embed/session/:id/status` — Check session state

#### Settlement Webhook (Outbound)
- Calls partner's configured webhook URL: `POST <partner_webhook_url>/settlement`
  - Payload: `{ sessionId, playerToken, finalBalance, totalBets, totalWins, currency, signature }`
  - Partner responds with `200 OK` to confirm receipt
  - Retry with exponential backoff on failure (3 attempts)

### Modifications to Existing Endpoints

#### Authentication
- `/atomic-roulette/place-bet` — Must accept embed session tokens (short-lived, scoped to session wallet only)
- `/bet-behind/opt-in` — Same token modification
- All game endpoints: Add middleware to validate embed session tokens alongside regular auth tokens

#### Wallet
- `/wallet` socket namespace — Must emit balance updates for session wallets to the correct embed socket connection
- Session wallet must behave identically to regular wallets from the game's perspective

### Database Schema Additions

```sql
-- Partner registry
CREATE TABLE embed_partners (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  api_key VARCHAR(255) UNIQUE,
  api_secret VARCHAR(255),          -- For webhook signature verification
  allowed_origins TEXT[],           -- CORS/postMessage whitelist
  webhook_url VARCHAR(512),
  allowed_currencies TEXT[],
  fee_percentage DECIMAL(5,4),      -- Revenue share
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Embed sessions
CREATE TABLE embed_sessions (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES embed_partners(id),
  player_external_id VARCHAR(255),  -- Partner's player identifier
  session_wallet_id UUID,           -- LC wallet created for session
  initial_balance DECIMAL(18,8),
  final_balance DECIMAL(18,8),
  currency_code VARCHAR(10),
  status VARCHAR(20),               -- 'active', 'ending', 'settled', 'expired'
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  settled_at TIMESTAMP,
  settlement_attempts INT DEFAULT 0,
  metadata JSONB                    -- Partner-specific data
);
```

### Infrastructure
- Rate limiting per partner API key
- Separate logging/monitoring for embed sessions
- Session timeout mechanism (auto-settle after X minutes of inactivity)
- Webhook delivery queue (Redis/Bull for reliable delivery)

---

## 6. Security Considerations

### Origin Validation
- **PostMessage origin check:** Every `message` event listener MUST verify `event.origin` against the partner's registered `allowed_origins`. Never use `*` as target origin when sending messages.
- **CORS headers:** The embed endpoint should only allow `Access-Control-Allow-Origin` for registered partner domains, not `*`.
- **X-Frame-Options:** Replace with `Content-Security-Policy: frame-ancestors <partner-domain>` for the embed routes. Main app should keep `X-Frame-Options: DENY`.

### Token Security
- **Partner API key:** Used only server-to-server for session creation. Never exposed to the frontend.
- **Player token:** Signed by partner using a shared secret. LC backend verifies the signature. Short-lived (e.g., 5 minutes). One-time use for session creation.
- **Session auth token:** Issued by LC backend after session creation. Scoped to the specific session wallet only — cannot access other wallets, user profile, or admin endpoints. Expires when session ends or after a maximum TTL (e.g., 4 hours).
- **Never store partner secrets in frontend code or iframe URL parameters.**

### Financial Security
- **Double-spend prevention:** Session wallet is isolated — balance set at creation, cannot exceed initial deposit + wins.
- **Settlement atomicity:** Use database transactions for session end. Session wallet balance must be frozen before settlement webhook fires.
- **Balance reconciliation:** Log every bet and win with session ID. Allow partner to query `/embed/session/:id/audit` for full transaction history.
- **Maximum session balance:** Cap the initial balance a partner can declare to prevent abuse.
- **Rate limiting:** Per-partner rate limits on session creation (e.g., 100/minute) and bet placement.

### Fraud Prevention
- **Geofencing for embeds:** The embed should still run geofencing checks. The existing `checkGeofence()` flow can run in iframe mode — Retic SDK works regardless of embedding context since it checks IP and browser geolocation.
- **Session hijacking:** Session tokens should be bound to IP and user-agent. Rotating tokens within a session adds defense-in-depth.
- **Replay attacks:** Include a nonce in the PostMessage handshake. Backend should reject duplicate session creation requests.
- **Clickjacking:** The iframe itself is the game — the host controls the surrounding page. Ensure the iframe doesn't allow overlaying transparent elements via `pointer-events` or z-index manipulation. Use `sandbox` attribute on iframe where possible.

### Content Security Policy (Embed App)
```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  connect-src 'self' wss://<backend-ws> https://<backend-http> https://*.zegocloud.com;
  frame-ancestors <registered-partner-domains>;
  media-src 'self' blob:;
  img-src 'self' data: blob:;
```

### Data Privacy
- Embed sessions should not expose LiveChance user data to partners beyond what's necessary (session ID, balance, bet outcomes).
- Partners should not be able to enumerate other players or sessions.
- GDPR: Session data retention policy — auto-delete after N days per regulation.

---

## 6.5 Iframe Media Permissions (Permissions Policy)

When the Atomic Roulette game runs inside a cross-origin iframe, the browser blocks access to `getUserMedia()` and `getDisplayMedia()` by default. This is **not a CORS issue** — it is governed by the [Permissions Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Permissions-Policy) (formerly Feature Policy), which controls which browser features an embedded document may use.

### How It Works

The parent page (partner casino) must set the `allow` attribute on the `<iframe>` tag to delegate specific permissions to the embedded origin:

```html
<iframe
  src="https://embed.livechance.com/embed/play/abc123?iframe=true&token=..."
  allow="camera; microphone; display-capture; autoplay; fullscreen"
  sandbox="allow-scripts allow-same-origin allow-popups"
  width="100%"
  height="100%"
></iframe>
```

Each directive in the `allow` attribute grants the iframe access to the corresponding browser API:

| Directive | API Unlocked | Who Needs It |
|---|---|---|
| `camera` | `getUserMedia({ video: true })` | Streamer only |
| `microphone` | `getUserMedia({ audio: true })` | Streamer only |
| `display-capture` | `getDisplayMedia()` | Streamer only (screen share) |
| `autoplay` | `<video>.play()` without user gesture | Player (stream playback) |
| `fullscreen` | `requestFullscreen()` | Both (optional UX) |

### Streamer vs Player Requirements

- **Streamer** (`useLiveStreamingHook.js`): Calls `zg.createZegoStream()` which internally invokes `getUserMedia()` for camera/mic and `getDisplayMedia()` for screen share. Requires `camera`, `microphone`, and `display-capture` permissions delegated from the parent frame.
- **Player** (`useLiveStreamingWindowHook.js`): Only calls `startPlayingStream()` and `remoteView.play()` to render the incoming WebRTC stream. **Does not request any device access.** Only needs `autoplay` to ensure the video plays without a user gesture.

This means most embedded users (players) will work with just `allow="autoplay"`, but the full attribute set is recommended so streamers can also use the embedded version.

### Why This Is Not CORS

CORS governs HTTP request/response access between origins. Permissions Policy governs browser API access (camera, mic, geolocation, etc.) within iframes. These are independent mechanisms:

- A cross-origin iframe can make `fetch()` requests to its own origin without any Permissions Policy (CORS handles that).
- A same-origin iframe still cannot use `getUserMedia()` unless the parent explicitly delegates the permission via the `allow` attribute.

### Browser Support

The `allow` attribute for Permissions Policy is supported in all modern browsers:
- Chrome 60+
- Firefox 74+
- Safari 11.1+
- Edge 79+

### Partner Integration Guide Requirement

The `allow` attribute **must be set by the parent page** — the iframe cannot grant itself permissions. This means the partner integration documentation must specify the required `allow` attribute. Example snippet for partner docs:

```html
<!-- LiveChance Game Embed — Required Attributes -->
<iframe
  id="livechance-game"
  src="https://embed.livechance.com/embed/play/{meetingId}?iframe=true&token={sessionToken}"
  allow="camera; microphone; display-capture; autoplay; fullscreen"
  sandbox="allow-scripts allow-same-origin allow-popups"
  style="width: 100%; height: 100%; border: none;"
></iframe>
```

If the partner omits the `allow` attribute, streamers will see a `NotAllowedError: Permission denied` when attempting to start their camera/mic. Players will be unaffected (they don't request device access).

---

## 7. Potential Pitfalls & Issues

### Technical Risks

1. **Zego Cloud in iframes:** **Solved — see Section 6.5.** The parent iframe must include `allow="camera; microphone; display-capture; autoplay; fullscreen"` to delegate media permissions via Permissions Policy. Only the streamer needs camera/mic/display-capture (`useLiveStreamingHook.js` calls `getUserMedia()`/`getDisplayMedia()`); players only need `autoplay` since they call `startPlayingStream()`/`remoteView.play()` without requesting device access. If the partner omits the `allow` attribute, streamers get `NotAllowedError` — players are unaffected. This must be documented in the partner integration guide.

2. **Socket.IO cross-origin:** Socket.IO connections from an iframe to `REACT_APP_BACKEND_URL_WS` will be cross-origin. The backend must set appropriate CORS headers for the socket server, not just the REST API. `socket.io` server needs `cors: { origin: [partner-domains] }` configuration.

3. **SessionStorage isolation:** Iframes from a different origin get their own `sessionStorage` — this is actually beneficial (clean isolation). But if the embed app is same-origin as the main app, they'd share `sessionStorage`, causing token collisions. **The embed must be served from a different subdomain** (e.g., `embed.livechance.com` vs `app.livechance.com`).

4. **Bundle size for Option B:** The full app bundle is ~2MB+. Loading the entire app just for the game page is wasteful. React.lazy already code-splits pages, but shared chunks (Redux, socket.io, React) still load. Consider aggressive code-splitting with dynamic imports for embed mode.

5. **Pixi.js canvas in iframes:** Pixi.js should work fine in iframes — it uses `<canvas>` which has no iframe restrictions. However, the current implementation uses `globalThis.__PIXI_APP__` as a global singleton. If the main app and embed ever share a window context (unlikely but worth noting), this would conflict.

6. **Third-party cookie deprecation:** If the embed relies on cookies for auth, third-party cookie blocking (Safari already, Chrome planned) will break it. Using `sessionStorage` + PostMessage token passing avoids this entirely.

### Business & Operational Risks

7. **Settlement failures:** If the partner's webhook is down when a session ends, the player's balance is in limbo. Need a robust retry queue with alerting. Consider allowing partners to poll for settlement status as a fallback.

8. **Balance disputes:** Player bets 100, wins 500 according to LC, but partner's webhook receives 400 due to a race condition. Every transaction must be logged with sequence numbers. Provide an audit endpoint partners can reconcile against.

9. **Latency perception:** The PostMessage handshake adds perceived load time on top of the iframe load. The iframe loads a full React app + Pixi.js assets + Zego SDK + establishes 4 socket connections. Target: iframe ready to play in < 3 seconds on broadband. Pre-warm connections where possible.

10. **Regulatory complexity:** Each partner casino may operate under different jurisdictions. Geofencing rules may differ per partner. The embed may need partner-specific rule sets configured in the Retic dashboard or passed during session creation.

11. **Version compatibility:** When LiveChance deploys a new version, all active embed sessions get the new code on next page load. Breaking changes to the PostMessage protocol would break partner integrations. Version the protocol and maintain backwards compatibility.

12. **Partner sandbox testing:** Partners need a staging/sandbox environment to test integration without real money. Provide a sandbox mode with test credentials and fake wallets.

### UX Risks

13. **Responsive sizing:** The game UI was designed for a full browser viewport. Inside an iframe, the available space depends on the partner's page layout. The game must be responsive from ~320px to full width. Current SCSS may not handle extreme sizes gracefully.

14. **Mobile iframe behavior:** Mobile browsers handle iframes inconsistently — scrolling, pinch-zoom, viewport sizing, keyboard popping up (for chat input). Consider a `viewport-fit=contain` meta tag and test on iOS Safari and Android Chrome.

15. **Sound policy:** Browsers block autoplay audio in iframes unless the user has interacted with the iframe. The roulette spin sounds and win sounds may not play until first user click. Add a user interaction prompt or gate.

16. **Navigation traps:** If any code in the game calls `window.location.href = ...` or uses `react-router` navigation that would navigate the iframe away from the game, it breaks the embed. All navigation must be audited and prevented in embed mode.

17. **Error UX:** Currently, 401 errors trigger `signOut()` which clears session data and redirects to login. In embed mode, there's no login page. Errors should send an `LC:ERROR` PostMessage and display an in-iframe error state, not attempt navigation.

---

## Appendix: Key File Reference

| Area | Path | File Count |
|---|---|---|
| Game core | `src/pages/AHOriginalsGames/AtomicRouletteGame/` | ~71 files |
| Game Redux | `src/pages/AHOriginalsGames/AtomicRouletteGame/redux/` | 6 files |
| Game services | `src/pages/AHOriginalsGames/AtomicRouletteGame/services/` | 1 file |
| Pixi.js rendering | `src/GamePixiLogic/AtomicRoulette/` | 7 files |
| Socket hooks | `src/socket-resources/hooks/` | 6 hooks |
| Socket namespaces | `src/socket-resources/namespaces/index.js` | 8 namespaces |
| Auth/tokens | `src/utils/common-services/cookie.services.js` | 1 file |
| API interceptors | `src/network/interceptors/index.js` | 1 file |
| Wallet subscription | `src/components/WalletSubscription/index.jsx` | 1 file |
| Geofencing | `src/utils/geofence/reticGeofence.js` | 1 file |
| App shell | `src/App.js` | 1 file |
| Routes | `src/routes/routesList.js` | 73 routes |
| Redux store | `src/redux-store/store.js` | 22 combined slices |
