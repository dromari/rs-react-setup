# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router choice

- **Did:** Started Task 2 on branch `routing_dromari`; no code written yet.
- **Options considered:** React Router vs TanStack Router; criteria: API for nested layouts/params/search params, data-loading model, bundle/learning cost, pairing with later state/query choices; reading: `docs/router.md` → Getting Started / API Reference, TanStack Router official docs.
- **Decision & justification:** React Router (v7 unified `react-router` package) — familiar, lightweight setup for a client-side SPA that gives full control over nested `<Outlet />` layouts and pairs smoothly with custom hooks or TanStack Query later.
- **Concepts explained:** none yet.
- **TODO:** Install and configure React Router; build the routing shell.

## 2026-12-17 — Data vs declarative mode

- **Did:** Recorded routing mode decision as part of Step 1.
- **Options considered:** Data mode (loaders/actions + data router) vs declarative mode (component-driven fetching); criteria: app size, where loading/error is handled, testability; reading: `docs/router.md` → Getting Started and data-router links.
- **Decision & justification:** Declarative mode (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<Outlet />`) — keeps data fetching and loading/error states explicit inside components/hooks without extra loader boilerplate for a small catalog app.
- **Concepts explained:** none yet.
- **TODO:** Wrap the app in `<BrowserRouter>` and define routes declaratively.

## 2026-12-17 — URL schema

- **Did:** Recorded URL schema decision as part of Step 1.
- **Options considered:** search-param style (`?page=2&details=1`) vs path-param style (`/:page/:id`) vs mixed; criteria: shareable/bookmarkable links, back/forward behavior, visible state always matching the URL; reading: `docs/router.md` → Basic Routing (URL values) and Hooks (`useSearchParams`, `useParams`).
- **Decision & justification:** Mixed — `/characters?page=1&search=...` for the list and `/characters/:id?page=1&search=...` for the detail view, with `/` redirecting to `/characters?page=1` using `replace` — the `:id` path param maps cleanly to the nested `<Outlet />` detail route while query params keep pagination (`page=1` always present) and search bookmarkable and independent.
- **Concepts explained:** none yet.
- **TODO:** Implement the routes and index redirect; ensure `page` is always present in the URL.

## 2026-12-17 — Unit testing strategy

- **Did:** Recorded unit testing strategy decision as part of Step 1.
- **Options considered:** what goes in Vitest/RTL (route rendering, pagination sync, search reset, detail loading/error states) vs E2E; network mocking approach; criteria: what deserves a unit test, where mocking is easiest, coverage bar (≥80% statements); reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Vitest + RTL with `MemoryRouter` and MSW — MSW intercepts real `fetch` calls cleanly while `MemoryRouter` lets the student test route rendering, pagination sync, search reset, and detail loading/error states to reach ≥80% coverage.
- **Concepts explained:** none yet.
- **TODO:** Add MSW dependency and handlers when starting the unit tests.

## 2026-12-17 — E2E scope & structure

- **Did:** Recorded Playwright E2E scope and structure decision as part of Step 1.
- **Options considered:** scope (pagination, search resetting page to 1, open/close detail view, deep-link/reload, 404) and structure (page-object helper vs inline selectors vs hybrid); criteria: user-visible behavior only, runs against `pnpm build && pnpm preview`, maintainability; reading: `docs/README.md` → Playwright link.
- **Decision & justification:** Hybrid structure — small helper functions for navigation/setup plus inline role-based locators in specs; scope covers pagination, search (resetting page to 1), opening/closing the detail view, deep-link/reload, and the 404 page — avoids over-abstraction while keeping role-based tests readable and covering all required journeys against the built app.
- **Concepts explained:** none yet.
- **TODO:** Write Playwright specs in `e2e/` once routing and features are in place.

## 2026-12-17 — Routing shell (Step 2)

- **Did:** Installed `react-router`; created `AppLayout` and page stubs (`CharactersPage`, `CharacterDetailPage`, `AboutPage`, `NotFoundPage`); wrapped the app in `<BrowserRouter>` (`src/App.tsx`) and configured the route tree in `src/routing/AppRoutes.tsx` — layout route with `<Outlet />`, index redirect to `/characters?page=1` with `replace`, nested `:id` detail under `/characters`, `/about`, and `*` 404 inside the layout. `pnpm lint`, `pnpm format`, `pnpm build` pass.
- **Options considered:** Implementation step — follows the logged router, mode, and URL-schema decisions.
- **Decision & justification:** Detail `:id` route nested under `/characters` — keeps `CharactersPage` (the list) mounted and renders `CharacterDetailPage` inside its `<Outlet />` beside the list, whereas a sibling route would unmount the list and replace the whole page (student's explanation, confirmed correct in review).
- **Concepts explained:** Nested route mounting/unmounting via `<Outlet />`, `<Navigate replace>` for the index redirect, accessible names on links. Review notes: Characters `NavLink` is missing visible text; detail Close link hardcodes `?page=1` instead of preserving `page`/`search`; `src/App.test.tsx` still targets the old placeholder.
- **TODO:** Step 3 — URL state with `useSearchParams` (`?page=1` always present, search resets page to 1, preserve query params when opening/closing details); label the Characters nav link; update the stale app test.

## 2026-12-17 — URL state with `useSearchParams` (Step 3)

- **Did:** Fixed the `Characters` nav label; added pure URL helpers in `src/routing/urlState.ts` (`parsePageParam`, `createCharacterSearchParams`, `buildCharactersUrl`, `buildCharacterDetailUrl`); added `src/hooks/useCharacterListParams.ts` (normalizes missing/invalid `page` with `replace: true`, preserves `search` on page change, resets `page` to 1 on search change); wired it into `CharactersPage.tsx` (search input, pagination controls, detail links) and `CharacterDetailPage.tsx` (Close preserves `page` and `search`). Verified in `pnpm dev`; `pnpm lint`, `pnpm format`, `pnpm build` pass.
- **Options considered:** Implementation step following the logged URL-schema decision; approach chosen was pure helper functions + one shared hook rather than inline `URLSearchParams` logic per component.
- **Decision & justification:** Close link reads current `searchParams` — closing the detail panel only removes `:id` from the path while keeping the user on the same page number and search query they were browsing, instead of resetting them back to page 1 (student's explanation, confirmed correct in review). Review notes: search updates push a history entry per keystroke; whitespace-only search is dropped from the URL; `Next` is always enabled until real data supplies total pages; placeholder list item still hardcoded.
- **Concepts explained:** URL as single source of truth, normalizing params with `replace` vs pushing history, shared hook across nested routes, cloning params rather than mutating.
- **TODO:** Step 4 — typed API client + data-fetching hooks; decide data-fetching approach (plain `fetch` hooks vs TanStack Query) and log it; update stale `src/App.test.tsx`.

## 2026-12-19 — Data-fetching approach & API layer (Step 4)

- **Did:** Recorded the Step 4 approach; no code written yet. Planned layout: `src/api/types.ts` (`Character`, `ApiInfo`, `CharacterListResponse`, no `any`); `src/api/rickAndMorty.ts` (`RICK_AND_MORTY_API_BASE_URL`, `ApiError` with `status`, `fetchCharacters({ page, search, signal })`, `fetchCharacter(id, signal)`); `src/hooks/useCharacters.ts` (`{ data, isLoading, isEmpty, error }`, aborts the previous request on cleanup); `src/hooks/useCharacter.ts` (`{ data, isLoading, error }`, guards missing/invalid `id`, aborts on cleanup).
- **Options considered:** Data fetching — hand-rolled `fetch` hooks vs TanStack Query vs SWR; criteria: server vs UI state, list/detail cache sharing, number of loading/error/empty variants, testability with the logged MemoryRouter + MSW plan, dependency/concept cost, coherence with the logged declarative mode. API layer — typed client module vs inline `fetch` per hook vs class/repository; criteria: single place for base URL and status/error mapping, typing the `info`/`results` envelope, abort support, MSW handlers mirroring the same endpoints, ceremony justified by two endpoints. Reading: `docs/README.md` → data-mode and unit-testing rows; `docs/router.md`; TanStack Query / SWR / MSW docs.
- **Decision & justification:** Hand-rolled `fetch` hooks with `AbortController` — keeps dependencies minimal, fits declarative mode, gives explicit control over loading/error/empty states, and cancellation kills stale requests when typing or paging quickly. Typed client module with domain functions — centralizes the base URL, HTTP status → `ApiError` mapping (404 "no results" vs real network/server errors) and response types in one place that MSW handlers can mirror directly (student's reasons).
- **Concepts explained:** none new yet; review notes below.
- **TODO:** Write `src/api/types.ts` and `src/api/rickAndMorty.ts`, then the two hooks, then wire them into `CharactersPage` / `CharacterDetailPage`; add MSW and handlers; update stale `src/App.test.tsx`. Review notes to settle while coding: the API's 404 is ambiguous (no search matches, out-of-range page, unknown character id) — `useCharacters` must not turn every 404 into "empty", and `useCharacter` should treat 404 as an error; distinguish `AbortError` from real failures so cancelled requests don't set error state; decide whether `isEmpty` is stored or derived from `data.results.length === 0`.

## 2026-12-19 — API client & data-fetching hooks (Step 4 implementation)

- **Did:** Wrote `src/api/types.ts` (strict `Character`/`ApiInfo`/`CharacterListResponse` types plus runtime guards `isCharacter`/`isCharacterListResponse`, no `any`, no `as`); `src/api/rickAndMorty.ts` (`RICK_AND_MORTY_API_BASE_URL`, `ApiError` with `status`, safe JSON parsing, `fetchCharacters`, `fetchCharacter`); `src/hooks/useCharacters.ts` and `src/hooks/useCharacter.ts` (AbortController cleanup, `AbortError` suppression, numeric `id` validation, derived `isEmpty`, 404-on-non-empty-search mapped to an empty result set); wired real data and loading/error/empty states into `CharactersPage` / `CharacterDetailPage`, with Prev/Next driven by `info.pages`. `pnpm build` reported passing by the student; `pnpm lint` and `pnpm format` were re-checked by the coach and currently **fail** (details in review notes) — not yet done.
- **Options considered:** Implementation step following the logged Step 4 decisions (hand-rolled `fetch` hooks + typed client module); runtime type guards chosen over `as` assertions at the JSON boundary.
- **Decision & justification:** Student's reasons recorded in the Step 4 decision entry. Implementation choices: guards validate the payload at runtime so strict types are earned, not asserted; 404 on a non-empty search surfaces as an empty state rather than an error; `isEmpty` is derived from `data.results.length === 0`; abort rejections are kept out of the error state.
- **Concepts explained:** Why abort belongs in effect cleanup (it runs before the next effect/unmount, when the in-flight request becomes stale; `.then()` is after completion), runtime guards vs type assertions, the API's overloaded 404 (no search matches vs out-of-range page vs unknown id), deriving state instead of storing redundant state.
- **TODO:** Fix lint/format before calling Step 4 done; debounce search input (currently one request per keystroke); friendlier handling of an out-of-range `page` (raw "Failed to fetch characters: 404" reaches the UI); add MSW handlers + unit tests and update stale `src/App.test.tsx`; then Step 5 UI/CSS and About page.
- **Review notes:** `pnpm lint` fails on `react(set-state-in-effect)` in both hooks (synchronous `setState` at the top of the effect), `jsx-a11y(prefer-tag-over-role)` for `role="status"` (prefer `<output>`), plus warnings for the regexp `u` flag and `CharactersPage` exceeding 50 lines; `pnpm format --check` reports 4 files. Abort detection matches only `DOMException` — consider also checking `controller.signal.aborted` for robustness.

## 2026-12-19 — Step 4 verification (clean)

- **Did:** Fixed the lint/format issues: both hooks now key state by request (`page:search`, `id`) and derive `isLoading` during render so `setState` only happens in async callbacks; numeric ID validation moved to render with a `u`-flagged regex; `role="status"` replaced with semantic `<output>`; `PaginationControls` extracted from `CharactersPage`. Formatted and committed (`4347d53`). Coach re-checked: `pnpm lint`, `pnpm format --check`, and `tsc --noEmit` all pass; working tree clean.
- **Options considered:** Implementation fixes following the review notes; no new design decisions.
- **Decision & justification:** Derived state over stored state — the request key lets `isLoading` be computed during render, so the effect only synchronises with the external system (the API) and never triggers cascading renders.
- **Concepts explained:** Deriving state from a request key, semantic `<output>` vs `role="status"`, why synchronous `setState` in an effect causes an extra render pass.
- **TODO:** `pnpm test` still fails on the stale `src/App.test.tsx`; MSW handlers + unit tests; debounce the search input; friendlier out-of-range `page` error; Step 5 UI/CSS and About page.

## 2026-12-19 — UI layout, CSS & About page (Step 5)

- **Did:** Completed `AboutPage` (project description, author GitHub link `dromari`, visible link to the RS School React course); restyled `NotFoundPage` and the character cards (extracted `CharacterCard` with thumbnail, alt text, status/species); added the global stylesheet with CSS custom properties for colors/spacing/radius, `:focus-visible` outlines, active `NavLink` styling, and a responsive Master–Detail grid (single column below 768px, `1fr 340px` at ≥768px). Committed as `44d3365`. Note: the student reported the stylesheet as `src/index.css`; the actual file is `src/App.css`, imported from `App.tsx`. Coach re-checked `pnpm lint`, `pnpm format --check`, `tsc --noEmit`: all pass. `pnpm test` still fails on the stale `src/App.test.tsx` (expected until Step 6).
- **Options considered:** CSS organization — single global stylesheet vs CSS Modules vs colocated component styles; Master–Detail responsiveness — stacked vs drawer/overlay vs side-by-side with scroll. Criteria: amount of shared tokens/layout, file overhead for a 4-page app, narrow-viewport behavior.
- **Decision & justification:** Single global stylesheet with design tokens — keeps shared variables and layout rules in one place without extra file overhead for a 4-page app; Master–Detail stacks below 768px to avoid horizontal scrolling on narrow viewports (student's reasons).
- **Concepts explained:** CSS custom properties as design tokens, the `active` class React Router puts on `NavLink`, responsive grid with `minmax(0, 1fr)` to prevent overflow.
- **TODO:** Step 6 — install/configure MSW, replace the stale `src/App.test.tsx`, write Vitest/RTL tests and reach the coverage thresholds; then Playwright E2E; debounce search; friendlier out-of-range `page` error. Review notes: About link text says "React Course" (could name RS School explicitly); styles target element/`aria-label` selectors (`aside[aria-label='Character details']`), which are brittle if markup changes.

## 2026-12-20 — MSW & Vitest/RTL unit tests (Step 6)

- **Did:** Installed `msw` (v3); added `src/mocks/handlers.ts` (list/detail handlers mirroring the client endpoints, `page`/`name` handling, 404 for no matches or unknown id) and `src/mocks/server.ts` (`setupServer`); wired `listen` / `resetHandlers` / `close` in `vitest.setup.ts`; replaced the stale `src/App.test.tsx` with route-level tests (root redirect, About, 404) and added `src/pages/CharactersPage.test.tsx` (loading, pagination, search resetting page + empty state, error alert, master-detail open/close preserving page, invalid/unknown id), `src/api/rickAndMorty.test.ts` (client happy path + malformed JSON/payload), and `src/routing/urlState.test.ts` (page parsing + URL builders). Coach re-checked: 15/15 tests pass; coverage 95.62% statements / 91.72% branches / 97.67% functions / 95.52% lines (thresholds met); `pnpm lint` and `pnpm format --check` pass. Note: at verification time the Step 6 changes were still uncommitted in the working tree (HEAD `44d3365`).
- **Options considered:** Implementation step following the logged testing strategy (Vitest + RTL + `MemoryRouter` + MSW); split into pure-helper unit tests, API-client tests, and route-level integration tests; network mocked only through MSW handlers with per-test `server.use(...)` overrides.
- **Decision & justification:** Behavior-level assertions through accessible roles (`getByRole`, `findByText`, `userEvent`) checking observable outcomes — rendered cards, URL-driven pagination/search changes, error alerts, master-detail open/close — rather than internal hook state or private helpers, so refactoring internals won't break the suite as long as user behavior holds (student's explanation, confirmed correct).
- **Concepts explained:** Behavior vs implementation in tests, MSW per-test handler overrides and `resetHandlers` isolation, rendering the route tree inside `MemoryRouter` instead of `App` (which hardcodes `BrowserRouter`).
- **TODO:** Commit Step 6; optional: `server.listen({ onUnhandledRequest: 'error' })` and exclude `src/mocks/**` from coverage; Step 7 Playwright E2E; debounce search; friendlier out-of-range `page` error.

## 2026-12-20 — Playwright E2E tests (Step 7)

- **Did:** Replaced `e2e/example.spec.ts` with `e2e/catalog.spec.ts` using a hybrid structure (`mockCharacterApi` / `handleApiRoute` helpers + inline role-based locators); stubbed the API with `page.route('**/api/character*', ...)` (later corrected to `**/api/character**`); covered root redirect to `/characters?page=1`, pagination with URL sync, search updating the query and resetting page to 1 plus the empty state, master-detail open / reload survival / query-preserving Close, About navigation, and the 404 route. `playwright.config.ts` now uses the local `msedge` channel when not in CI; CI keeps bundled Chromium (workflow already installs it). Student reports 4/4 tests passing against `pnpm build && pnpm preview` in ~7.4s; coach re-checked `pnpm lint`, `pnpm format --check`, `tsc --noEmit` — all pass. At the original verification the changes were uncommitted; later formatted, committed, and pushed in `ae2b785`.
- **Options considered:** Live public API vs `page.route` fixtures for E2E; criteria: rate limits (429), latency, determinism, offline/CI reliability, integration fidelity. Reading: Playwright docs on network mocking / `page.route`; `docs/README.md` → Playwright.
- **Decision & justification:** `page.route` fixtures — the live Rick & Morty API enforces strict rate limits (HTTP 429) and adds latency, while route fixtures keep E2E deterministic, fast and reliable offline/in CI (student's reasons). Hybrid spec structure follows the logged E2E decision.
- **Concepts explained:** Web-first assertions (`toBeVisible` / `toHaveURL`), route setup in `beforeEach`, deep-link and reload testing, Playwright URL glob semantics.
- **Review notes:** The initial `**/api/character*` glob did not match the detail URL `/api/character/2` (a single `*` excludes `/`) — resolved in `ae2b785` by widening it to `**/api/character**`, so both list and detail requests hit the fixture. Local `msedge` channel requires Edge installed; CI's bundled Chromium path is already covered by the workflow.
- **TODO:** Commit Step 7; Step 8 — deployment with SPA fallback, final verification, push and PR to `routing`; debounce search; friendlier out-of-range `page` error.

## 2026-12-20 — Deployment target: Vercel (Step 8)

- **Did:** Fixed the E2E route glob to `**/api/character**` so both `/api/character` and `/api/character/:id` hit the fixture (verified the pattern matches both URLs); added `vercel.json` with the SPA rewrite `"/(.*)"` → `"/index.html"`. The format issue on `e2e/catalog.spec.ts` and the uncommitted state were resolved: formatted, committed, and pushed in `ae2b785`. Deployment: `https://rick-and-morty-dromari.vercel.app/` is publicly live with the SPA rewrite working (Vercel Authentication disabled — see the final verification entry below).
- **Options considered:** Vercel vs Netlify vs GitHub Pages; criteria: root vs subpath serving (Vite `base` / `BrowserRouter` `basename`), SPA fallback mechanism, preview deploys, HTTPS and stable URL, CI setup. Reading: Vite docs → _Deploying a Static Site_; platform rewrite/redirect docs; `docs/TASK.md` Technical Requirements #5.
- **Decision & justification:** Vercel with a `vercel.json` SPA rewrite `/(.*)` → `/index.html` — serves at root `/` (avoiding Vite `base` / `BrowserRouter` `basename` subpath mismatches), gives automatic HTTPS preview deploys per branch/PR, and handles client-side route reloads cleanly with a single rewrite rule (student's reasons).
- **Concepts explained:** SPA fallback vs a platform-level 404, static assets being served before rewrites, subpath deployment pitfalls.
- **TODO:** Run `pnpm format:fix`; final verification (`pnpm verify:harness`, lint, format, coverage, build, `CI=1 pnpm e2e`); commit Steps 7–8; push; deploy on Vercel; verify live deep links, reloads, and app-level 404; open the PR into `routing` with the live URL.

## 2026-12-20 — Step 8 final verification (complete)

- **Did:** Final verification at HEAD `ae2b785` (= `origin/routing_dromari`; ancestry from `origin/routing` OK). Local checks: `pnpm verify:harness`, `pnpm lint`, `pnpm format --check`, `tsc --noEmit`, `pnpm test` (15/15) all pass; coverage from the last verified run at `280c193` (95.62% statements / 91.72% branches / 97.67% functions / 95.52% lines; `src/` unchanged through `ae2b785`). GitHub Actions `CI` run for `ae2b785` completed with `success`. PR #2 is open: base `routing` ← head `routing_dromari` at `ae2b785`, description includes the live deployment link and the feature checklist. Vercel Authentication disabled: `https://rick-and-morty-dromari.vercel.app/` publicly serves the built app (HTTP 200, title "Character Catalog — RS React Task 2", `#root`, hashed JS asset 200) for `/`, `/characters/2?page=2`, `/about`, and `/does-not-exist` — direct visits and reloads hit the SPA rewrite correctly.
- **Options considered:** Final verification against `docs/TASK.md` Features 1–9, technical requirements, and penalties; optional polish (About link text "RS School React Course", friendlier "Character not found" 404 message, Windows-only Edge channel) considered and consciously left as-is.
- **Decision & justification:** Optional polish deferred by student — not required by the task; all required features, tests, CI, deployment, and PR checks pass (student's call). Deployment stays on Vercel with the public production URL at root `/` and the SPA rewrite in `vercel.json`.
- **Concepts explained:** Vercel Deployment Protection (Vercel Authentication) blocking the public URL vs a working SPA rewrite; verifying SPA fallback by fetching deep links and confirming the returned `index.html` and JS asset.
- **TODO:** Commit and push this final `CHANGELOG.md` update; PR #2 awaits review/merge into `routing`. Deferred optional polish: About link text, friendlier 404 detail message, Windows-only Edge channel in `playwright.config.ts`, out-of-range `page` UX, optional search debounce.
