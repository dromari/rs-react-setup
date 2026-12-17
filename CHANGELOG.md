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
