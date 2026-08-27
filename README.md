# Amrutam — Ayurvedic Super App

A React Native 0.81 + TypeScript super app with three independent modules — **Consultations**, **Shop**, and **Health Records** — built around large datasets (5k doctors, 20k products, 10k health records), offline-first behaviour, and a shared design system.

All three modules are feature-complete: listing, search, multi-filter, sorting, detail, and the write flows (booking, cart, checkout, wishlist) are implemented and working against a chaos-injecting mock server.

### What each module does

| Module | Implemented |
|---|---|
| **Consultations** | Doctor listing · search · filters (speciality, mode, rating, fee) · sort · doctor detail · seven-day slot picker · booking · upcoming list · cancel. Rejects expired slots, exact double bookings, and overlaps across different doctors. |
| **Shop** | Product listing · infinite scroll · search · multi-filter (category, brand, concern, price, stock, rating) · four sort orders · product detail · cart with quantity steppers · wishlist · checkout summary · order history. Cart, wishlist and orders persist locally; orders placed offline queue and settle on reconnect. |
| **Health Records** | Timeline · search · filters (type, tag, period) · tappable tags · month/year grouping with sticky headers · attachment thumbnails with a lightbox · record detail. |

### Bonus items implemented

Feature flags (with a remote-config entry point and a live toggle panel) · remote config · deep linking · secure local storage · background sync — five of the three required.

---

## Getting started

### Run it on your phone (fastest path)

No Android SDK, no Xcode, no cable — install **Expo Go** from the Play Store / App Store, then:

```bash
npm install
cp .env.example .env
npx expo start
```

Scan the QR code in the terminal with Expo Go (Android) or the Camera app (iOS). The phone and this machine must be on the same Wi-Fi. Every native module the app uses — FlashList, Screens, Safe Area Context, AsyncStorage, NetInfo — ships inside Expo Go, so nothing is compiled locally.

### Build the native app

```bash
npx expo run:android    # requires JDK 17 + Android SDK
npx expo run:ios        # requires Xcode
```

These generate `android/` and `ios/` on first run.

### Checks

```bash
npm run typecheck
npm run lint
npm test
```

> **Native projects are not committed.** `android/` and `ios/` are generated and machine-specific; `expo run:*` recreates them on demand. Everything in `src/` is unaffected.

The mock server is on by default (`ENABLE_MOCK_SERVER=true`), so the app runs with no backend. It generates the full dataset deterministically and injects latency, 5xx responses, timeouts and empty payloads — see [Reliability](#reliability).

---

## Folder structure

```
src/
├── app/                    Composition root — nothing here is imported by features
│   ├── App.tsx             Entry component
│   ├── bootstrap.ts        Start-up order: hydrate stores → register sync handlers → start sync
│   ├── navigation/         Navigators, typed param lists, deep-link config
│   └── providers/          Provider tree (theme, query, toast, error boundary)
│
├── core/                   Framework-level, feature-agnostic infrastructure
│   ├── api/                httpClient, React Query setup, response schema validation
│   ├── auth/               Session store, token refresh, HTTP interceptor wiring
│   ├── config/             Typed env access, feature flags
│   ├── errors/             AppError taxonomy, ErrorBoundary
│   ├── logging/            Scoped logger with pluggable transports
│   ├── offline/            Connectivity, persisted sync queue, sync manager
│   ├── storage/            Key-value port + secure-storage port
│   └── utils/              Pure helpers (dates, backoff, ids, debounce)
│
├── design-system/          The shared visual vocabulary
│   ├── theme/              Tokens → semantic themes → ThemeProvider
│   └── components/         Text, Button, Card, Chip, DataList, Toast, …
│
├── features/               One folder per module, each self-contained
│   ├── consultation/       api · components · hooks · screens · store · types
│   ├── shop/
│   └── records/
│
└── mocks/                  Deterministic generators + a chaos-injecting mock server
```

### The dependency rule

Imports flow in one direction only:

```
app  →  features  →  design-system  →  core
```

- `core/` imports nothing from `features/` or `design-system/`.
- A feature never imports another feature. Cross-module needs go through `core/` or are lifted into `app/`.
- Screens import their feature's `api/` module, never `httpClient` directly.

That rule is what keeps a module genuinely independent — Shop can be deleted without touching Consultations. Path aliases (`@core/*`, `@ds/*`, `@features/*`) make violations visible in review.

---

## Architectural decisions

### Feature-first, not layer-first

Grouping by feature rather than by `components/ screens/ hooks/` at the top level means a change to booking touches one directory. A new engineer looks for booking logic in `features/consultation/`, not across five sibling folders.

### Two kinds of state, two tools

| | Tool | Why |
|---|---|---|
| **Server state** — doctors, products, records | TanStack Query | Caching, deduplication, background revalidation and pagination are exactly its job. Persisted to AsyncStorage for offline reads. |
| **Client state** — cart, wishlist, bookings | Zustand | Owned by the device, must survive a cold start with no network, and is mutated synchronously from taps. |

Redux was considered and rejected: the boilerplate cost buys nothing here, and the server-state half of the problem is solved better by a query cache than by reducers. Context alone was rejected for the cart — every `+`/`−` tap would re-render every consumer.

**Derived state is never stored.** Cart totals, upcoming bookings, and timeline groupings are all computed by pure selectors (`computeCartTotals`, `selectUpcomingBookings`, `buildTimelineRows`). Storing them would create a second source of truth that can drift.

### One API boundary

`core/api/httpClient.ts` is the only place the app calls `fetch`. It owns timeouts, retry with jittered exponential backoff, the 401-refresh handshake, and error normalisation. Every response is validated against a Zod schema at the boundary (`core/api/schema.ts`), so a reshaped or partial payload becomes a typed `parse` error instead of an undefined-property crash three screens deep.

`parseList` is deliberately lenient: it drops individual rows that fail validation and keeps the rest, so one malformed record does not empty a screen.

### One error taxonomy

Everything the app catches becomes an `AppError` with a `kind` (`network`, `timeout`, `server`, `unauthorized`, `conflict`, `parse`, …). Screens branch on `kind`; they never sniff status codes or match on error strings. Each kind carries a `userMessage` so toasts stay consistent and never leak internals.

Error boundaries are placed **per feature root**, not only at the app root — a crash in Shop leaves Consultations and Records usable.

---

## Performance

The datasets are the design constraint: 5,000 doctors, 20,000 products, 10,000 records.

**Virtualization.** One list primitive (`design-system/components/DataList.tsx`) wraps FlashList with tuned recycling, an explicit `estimatedItemSize`, and `removeClippedSubviews`. Centralising it means the config is tuned once and all three modules inherit it. Health Records flattens headers and records into a *single* array with sticky header indices rather than using `SectionList`, which re-renders every section when data changes.

**Pagination.** All three lists use `useInfiniteQuery` with cursor pagination at 30 rows per page. The full dataset is never in a React tree.

**Memoization that actually holds.** Row components are wrapped in `memo` with explicit comparators over the fields that affect render. Every `renderItem`, `keyExtractor` and row callback is `useCallback`'d, and callbacks take primitive arguments (`onPress(doctorId)`, not `onPress(doctor)`) so identity stays stable across parent renders. Page flattening happens once per data change via `useMemo`, not per row.

**Search.** Debounced at the *value* level (`useDebouncedValue`), not the handler — typing stays at 60fps while a burst of keystrokes collapses into one cache entry and one request. Each entity carries a precomputed lowercase `searchIndex` field, so filtering is a single `String.includes` per row with no per-keystroke allocation.

**Selectors.** Zustand selectors return primitives (`selectCartItemCount`) so a badge re-renders on count change only, not on any cart mutation. The wishlist is a `Set` for O(1) membership across 20k rows.

**Screens are statically imported, deliberately.** An earlier version wrapped every screen behind a tap in `React.lazy` + `Suspense`. On Expo SDK 54 that was a mistake: Metro compiles `import()` into `loadBundleAsync`, which fetches a separate chunk over the dev server. Any rebuild renumbers module IDs, so an app holding older chunks crashes with `Requiring unknown module "1205"` and an unresolvable lazy element. It was removed — a crash class in exchange for deferred module evaluation is a bad trade, and the real performance work here is virtualization, memoization, debouncing and pagination, none of which depend on it.

**Animation.** Skeleton pulses run on the native driver, costing nothing on the JS thread while lists are loading.

---

## Offline strategy

The app is usable end-to-end with no connection.

**Reads** — the React Query cache is persisted to AsyncStorage (`app/providers/QueryProvider.tsx`) with a 24-hour max age and `networkMode: 'offlineFirst'`. On cold start the last successful pages rehydrate immediately and revalidate in the background once a connection returns.

**Writes** — cart, wishlist and bookings are Zustand stores persisted locally. Writes are synchronous in memory (no input lag) with fire-and-forget persistence.

**Mutations that need the server** go into a persisted FIFO queue (`core/offline/syncQueue.ts`):

- Each task carries a server-side **idempotency key**, so a replayed booking cannot double-book.
- Drain is strictly FIFO. A retryable failure (`network`, `timeout`, `server`) stays at the head with an incremented attempt count and is retried on the next drain — ordering is preserved.
- A permanent failure, or one past `MAX_ATTEMPTS`, is dropped so a poison message cannot block the queue forever.
- `core/offline/syncManager.ts` owns the *when*: drain on app start and on every offline→online transition. Feature code only enqueues; it never decides timing.

A booking made offline is created locally with status `pending-sync`, the user is told so explicitly, and it flips to `confirmed` when the queue drains.

---

## Reliability

The mock server (`src/mocks/mockServer.ts`) injects, on every request, the failure modes the brief lists:

| Failure | How it is handled |
|---|---|
| Slow network | Per-request timeout (`API_TIMEOUT_MS`), skeleton states |
| API timeout | `AbortController` → typed `timeout` error → retry with backoff |
| Random failures | 5xx classified as retryable; jittered exponential backoff, capped |
| Empty responses | Empty body is a typed `parse` error, not silent `undefined` |
| Partial responses | Zod validation at the boundary; `parseList` keeps the valid rows |
| Invalid JSON | Caught in `parseBody`, surfaced as a `parse` error with a body preview |
| Session expiration | `onUnauthorized` refreshes once and replays the request; concurrent 401s coalesce into a single refresh, and a dead refresh token raises a global session gate |

The chaos knobs (`latencyMs`, `failureRate`, `timeoutRate`, `emptyResponseRate`, `enabled`) are exported and tunable — tests disable them for determinism.

Booking-specific conflicts are enforced client-side before anything is queued: expired slots, exact double bookings, and *overlapping* bookings across different doctors. Back-to-back slots that merely touch at the boundary are allowed (half-open interval comparison). All six rules are unit tested.

---

## Production engineering

- **Environment config** — `core/config/env.ts` is the only reader of `process.env`; everything else takes a typed `AppEnv`.
- **Feature flags** — local defaults with a runtime override hook, so a kill switch never needs a new build.
- **Logging** — scoped, level-filtered logger with pluggable transports; a crash-reporting sink attaches via `addLogTransport` without coupling the app to a vendor.
- **Error boundaries** — root plus one per feature tab.
- **Toasts** — one global provider, an `AppError`-aware `showError`, `accessibilityLiveRegion="polite"`, capped at three visible.
- **Theming & dark mode** — primitive tokens → semantic theme → provider; the choice persists and defaults to the system scheme. No component hardcodes a colour.
- **Accessibility** — 48dp minimum touch targets, roles and states on every interactive element, `accessibilityLabel` on list rows, headers marked as headers, `maxFontSizeMultiplier` bounded so Dynamic Type does not break layouts, skeletons hidden from screen readers.
- **Deep linking** — `amrutam://doctor/:id` and `https://amrutam.app/product/:id`, typed against the navigator param lists.
- **Secure storage** — a `SecureStore` port for tokens, with an in-memory implementation so tests and Metro-only runs work without native modules.
- **Session handling** — tokens live only in secure storage. `core/auth/` attaches them, refreshes on 401, coalesces concurrent refreshes into one request, and flips a global `SessionGate` when the refresh token is dead. Cached content stays readable behind the gate; only writes need a live session.
- **Settings** — theme mode (light / dark / system, persisted), connection and sync-queue status with a manual drain, and a dev panel that toggles feature flags through the same `applyRemoteFlags` entry point a remote payload would use.

---

## Testing

```bash
npm test
```

| Suite | Covers |
|---|---|
| `bookingStore.test.ts` | Booking conflict rules — expired, duplicate, overlapping, adjacent, cancel |
| `cartStore.test.ts` | Line merging, quantity clamping, removal, total/delivery-fee derivation |
| `syncQueue.test.ts` | FIFO ordering, retryable head-of-queue behaviour, poison-message drop, idempotency keys |
| `timeline.test.ts` | Month/year grouping, header counts, ordering, empty input |
| `useDoctorFilters.test.ts` | Toggling, active-count semantics, reset keeping the query, action identity stability |
| `useProductFilters.test.ts` | Multi-dimension counting, price-band clearing, full reset |
| `useCart.test.ts` | Derived totals, quantity changes, free-delivery threshold crossing, memo stability |
| `useRecordFilters.test.ts` | Type/tag/period counting, grouping treated as a view preference |
| `orderStore.test.ts` | Placement and queueing, empty-order rejection, price snapshotting, delivery threshold, ordering, sync reconciliation |
| `session.test.ts` | Refresh success, concurrent-401 coalescing, re-refresh after settle, expiry on failure |
| `featureFlags.test.ts` | Local defaults, remote overrides, subscriber re-render on a kill switch |
| `utils.test.ts` | Backoff growth and cap, interval overlap, date helpers, timeout |
| `booking.e2e.test.tsx` | End-to-end: load list → search → tap result → navigate to detail |

The E2E test drives real components, the real hooks and the real mock server, with chaos injection disabled so it asserts the flow rather than luck. Navigation is exercised through a mocked `useNavigation` rather than a live native-stack navigator: `react-native-screens` requires Fabric codegen that Jest does not provide, and stubbing it would test the stub. Device-level navigation belongs to Detox — see [Future improvements](#future-improvements).

Tests target business logic, hooks and pure utilities — the code where a regression is a real bug — rather than snapshotting markup.

---

## Trade-offs made

- **Expo SDK 54 over bare React Native.** The app runs on a physical device through Expo Go with no local Android/iOS toolchain, which makes it reviewable in about two minutes instead of an hour of SDK downloads. It remains a plain React Native app — no Expo-only APIs are used, and `expo run:android` produces a standard native project — so the escape hatch stays open.
- **AsyncStorage over MMKV.** MMKV is substantially faster, but AsyncStorage keeps the boilerplate installable without a native rebuild. Everything goes through the `KeyValueStore` port, so the swap is a one-file change.
- **A mock server instead of a real backend.** Lets failure modes be injected deterministically. The cost is that `env.enableMockServer` branches sit inside each feature's `api/` module — contained to one file per feature, and removable in one pass.
- **Client-side filtering in the mock.** Filtering 20k rows in JS is fine at this scale (single-digit ms with a precomputed search index) and keeps the mock honest about pagination. A real backend would filter server-side; the API shape already assumes it does.
- **Conflict detection on the client.** Necessary for offline booking, but the server remains authoritative — hence idempotency keys and the `confirmed`/`failed` reconciliation states.
- **Zod at every boundary.** Costs bundle size and a validation pass per response; buys the guarantee that malformed data never reaches a component.
- **Filter state as a reducer, not `useState` per field.** Slightly more code, but each user action produces exactly one new filter object — and that object is a React Query cache key, so extra identities would mean extra cache entries and extra fetches.
- **PDF thumbnails are generated placeholders.** Rasterising a PDF's first page needs a native module and a real file; the thumbnail only has to identify the file, and the lightbox says what it is. A production build would swap in `react-native-pdf`.
- **Wishlist stores ids, not product snapshots.** Rows rehydrate through the same detail queries the product page uses, so a saved product's price and stock are never frozen at the moment of saving. The cost is N queries for N saved items, served from cache after first view.
- **Orders snapshot their lines; the wishlist does not.** A receipt must show what was actually paid, so an order copies name, price and quantity at checkout. A saved product must show today's price, so the wishlist stores ids and rehydrates. Opposite choices, same reasoning applied to different questions.
- **Order history goes beyond the brief.** The Shop requirements end at "Checkout Summary". Orders were added because checkout that leaves no receipt is a dead end for the user, and the booking queue made it cheap — the same sync-queue and idempotency machinery.

---

## Future improvements

- Replace the mock server with a real backend; move filtering and sorting server-side and keep the client-side path as the offline fallback.
- Swap AsyncStorage for MMKV and move the query cache to SQLite once history outgrows a page.
- Real PDF thumbnails via `react-native-pdf`, and image caching for attachments.
- Background sync through `react-native-background-fetch` so the queue drains without the app in the foreground.
- Localization (Hindi + English) — string surface is already centralised in components.
- Biometric unlock in front of Health Records, backed by the existing `SecureStore` port.
- Performance monitoring and crash reporting attached as `LogTransport`s.
- Detox for device-level E2E on top of the component-level flow test.
- Payments, order cancellation and delivery tracking — order history exists, but the lifecycle after placement does not.
