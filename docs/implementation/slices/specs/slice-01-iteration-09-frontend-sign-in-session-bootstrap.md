# Slice 01 Iteration 09. Frontend sign-in and session bootstrap

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to the frontend sign-in flow and authenticated session bootstrap needed before workspace-entry routing can be implemented.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `docs/architecture-decisions.md`
  - `docs/implementation/frontend-implementation-guidelines.md`

## Checklist item covered

- `Implement frontend sign-in flow and authenticated session bootstrap.`

## Status

- `accepted`

## Objective

Replace the web starter landing page with a client-rendered manager sign-in surface and session bootstrap path that can authenticate through the Slice 01 auth endpoints, retain the returned access token in frontend session state, and recover a session through refresh-token cookie transport on page load.

## In scope

- A manager-facing sign-in page implemented in the Next.js web app
- Client-side login submission to `POST /v1/auth/login`
- Credential validation feedback before or after API submission without redefining API-boundary validation
- Storage of the returned access token in frontend runtime session state for authenticated API calls
- Retention of the authenticated user summary and accessible store list returned by login
- Session bootstrap on app load using `POST /v1/auth/refresh` with cookie credentials included
- OpenAPI type generation from the NestJS backend contract for the auth response/request types consumed by this iteration
- Frontend auth API helper typed from generated OpenAPI artifacts rather than temporary local API contract types
- Web API base URL resolution through `NEXT_PUBLIC_API_BASE_URL`
- A small frontend API client/helper that applies `Accept: application/json`, JSON request headers where needed, bearer authorization when an access token exists, and cookie credentials for auth refresh/logout transport
- Signed-out, submitting, authenticated, and session-recovery-failed UI states
- Logout session cleanup from the frontend state if a logout affordance is introduced in this iteration

## Out of scope

- Initial workspace entry routing
- Fetching `GET /v1/stores/{storeId}`
- Store profile rendering beyond displaying the accessible store summaries already returned by auth responses
- Dashboard, settings, inventory, sales, returns, insights, or other later-slice workflows
- Introducing a second frontend component library
- Temporary local API contract types for auth requests or responses
- Persisting access tokens to local storage or cookies unless a separate architecture decision is requested
- Changing auth API routes, response shapes, cookie semantics, or error envelopes
- Backend auth changes
- End-to-end test implementation, except for leaving the frontend structure testable by the later coverage checklist item

## Implementation checklist

- [x] Mark the Iteration 09 spec as accepted once the current version is approved.
- [x] Add or wire OpenAPI generation from the NestJS backend so the web app can consume generated auth endpoint types.
- [x] Add `NEXT_PUBLIC_API_BASE_URL` handling in the web app API boundary.
- [x] Create `apps/web/lib/api/` with a typed auth API helper for login, refresh, and optionally logout.
- [x] Ensure the auth API helper uses generated OpenAPI types, `Accept: application/json`, JSON headers where needed, bearer auth where needed, and `credentials: "include"` for refresh-token cookie transport.
- [x] Add SWR as the frontend server/request-state utility for auth request transit state.
- [x] Create `apps/web/lib/auth/` with a client-side session boundary for access token, user summary, accessible stores, bootstrap state, sign-in, and sign-out, using SWR mutations for auth request transit state.
- [x] Keep the access token in runtime React state only, not `localStorage` or frontend cookies.
- [x] Scaffold reusable official `shadcn/ui` primitives needed by this iteration.
- [x] Replace the starter home page with a client-rendered sign-in surface.
- [x] Add React Hook Form, Zod, and resolver dependencies as the standard frontend form pattern.
- [x] Scaffold reusable official `shadcn/ui` form primitives needed by this iteration.
- [x] Add sign-in form UX with React Hook Form and Zod: labels, typed inputs, validation feedback, loading/disabled state, safe API error messaging, and keyboard-friendly submission.
- [x] Add selective `lucide-react` UI icons for form affordances, status, and actions where appropriate.
- [x] Replace class-based reveal motion with Motion-backed `Reveal` primitives for page entry, form feedback, error reveal, and authenticated-state reveal, with reduced-motion support.
- [x] On initial load, attempt `POST /v1/auth/refresh` using cookie credentials.
- [x] On refresh success, store the returned access token and show a minimal authenticated holding state without fetching `/me`.
- [x] On refresh failure, settle into signed-out state without an unhandled error.
- [x] On login success, store the returned access token, user summary, and accessible stores from the login response.
- [x] Show an authenticated holding state with manager identity and accessible stores, but do not implement workspace routing or `GET /v1/stores/{storeId}`.
- [x] Add logout cleanup if a logout affordance is included in this iteration.
- [x] Run web lint and typecheck.
- [x] Add or run targeted frontend tests if implementation introduces testable units/components in this iteration.
- [x] Perform implementation review against `docs/implementation/code-review-guardrails.md` and `docs/implementation/frontend-implementation-guidelines.md`.
- [x] If review passes, mark the frontend sign-in/session bootstrap checklist item as done in the Slice 01 detail doc.

## Contract notes

- `apps/api/docs/api-contract.md` owns auth routes, headers, response bodies, cookie transport, and error envelopes.
- `POST /v1/auth/login` returns `accessToken`, `tokenType`, `expiresIn`, `user`, and `stores`.
- `POST /v1/auth/refresh` relies on the refresh-token cookie and returns a fresh access token.
- `POST /v1/auth/logout` requires bearer authorization and clears the refresh-token cookie.
- This iteration consumes the existing contract and must not add frontend-only meanings to auth response fields.
- Frontend request and response typing must come from generated OpenAPI artifacts rather than hand-authored local API contract types.

## Architecture notes

- The frontend remains Next.js.
- Authenticated flows should be client-rendered by default.
- The auth strategy remains hybrid JWT plus HttpOnly refresh-token cookie.
- `shadcn/ui` remains the accepted frontend component foundation, but this iteration may use local app components if the component foundation has not yet been scaffolded.
- Frontend tests, if added, should use Vitest for unit or component coverage in alignment with the locked frontend testing strategy.
- Frontend implementation must follow `docs/implementation/frontend-implementation-guidelines.md`.

## Risks and checks

- Browser fetch calls must include credentials for refresh-token cookie transport where required.
- Access-token state should not be written to durable browser storage in this iteration.
- Refresh bootstrap in this iteration should consume only the currently implemented auth refresh behavior and must not introduce a dependency on unimplemented current-user endpoints.
- The frontend should not assume there is exactly one accessible store.
- UI copy should not imply dashboard, settings, or operational workflow availability before later slices implement those surfaces.
- API base URL handling should use `NEXT_PUBLIC_API_BASE_URL` and should not hardcode a production URL.
- OpenAPI generation must not silently drift from the NestJS backend contract.

## Acceptance checks

- The web app presents a manager sign-in UI instead of the starter landing page.
- Submitting valid credentials calls `POST /v1/auth/login` with JSON and cookie credentials included.
- A successful login stores the returned access token in frontend runtime session state and displays an authenticated state with the returned user and accessible stores.
- Initial app load attempts `POST /v1/auth/refresh` using cookie credentials before settling into signed-out state.
- Refresh failure returns the UI to a signed-out state without an unhandled error.
- Auth request and response types used by the web app are generated from OpenAPI artifacts.
- The frontend API helper resolves its base URL from `NEXT_PUBLIC_API_BASE_URL`.
- Auth API helper behavior keeps headers and cookie credentials aligned to the API contract.
- UI implementation follows `docs/implementation/frontend-implementation-guidelines.md` for component boundaries, icon usage, motion, forms, state UX, accessibility, and frontend test expectations.
- The iteration does not implement workspace routing or `GET /v1/stores/{storeId}`.
- Web lint and typecheck pass after implementation.

## Open questions

- None currently.
