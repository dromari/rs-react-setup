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
