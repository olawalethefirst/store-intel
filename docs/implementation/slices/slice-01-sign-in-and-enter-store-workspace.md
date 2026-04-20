# Slice 01. Sign in and enter the store workspace

## Purpose

This document plans and tracks execution for Slice 01 only.

It covers the initial authenticated entry flow that allows a manager to sign in, recover an authenticated session, learn which stores they can access, and enter the store workspace through the first store-scoped surface.

It does not own MVP scope, business rules, transport contract, persistence truth, or architecture decisions.

## User outcome

A manager can submit credentials, receive an authenticated session, recover that session with refresh-token transport, view their accessible stores, and enter the store workspace through the first store-scoped application surface.

## Scope alignment

- Aligned to `docs/mvp-scope.md` by establishing the manager-facing entry point into the MVP workspace without expanding into dashboard breadth or operational workflows owned by later slices.
- Aligned to `apps/api/docs/api-contract.md` for `POST /v1/auth/login`, `POST /v1/auth/refresh`, `POST /v1/auth/logout`, and the first store-scoped read surface needed after authentication.
- Aligned to `prisma/docs/database-schema-model.md` for `users`, `refresh_tokens`, `store_user_memberships`, and `stores`.
- Aligned to `docs/architecture-decisions.md` for NestJS backend ownership, Next.js frontend ownership, hybrid JWT plus refresh-token authentication, and `shadcn/ui` as the frontend component foundation.
- `docs/invariants.md` is not currently listed as a governing input for this slice in `docs/implementation/slices.md`; this slice should avoid introducing business-rule ownership that belongs there.

## Dependencies

- None at the slice level.
- Runtime dependencies expected for implementation:
  - backend auth module and token issuance
  - persistence models for users, refresh tokens, stores, and memberships
  - frontend authenticated session handling
  - frontend route structure for sign-in and first workspace entry

## UX flow

1. The manager lands on the sign-in surface.
2. The manager submits email and password.
3. The system authenticates the user, sets the refresh-token cookie, and returns the access token, user summary, and accessible stores.
4. The web app stores access-token session state for authenticated API calls.
5. The manager is routed into the workspace using an accessible store.
6. On reload or access-token expiry, the web app attempts session recovery through refresh-token transport.
7. If recovery fails, the web app returns the manager to sign-in.

## UI surfaces

- Sign-in page
- Auth/session loading and failure states
- Initial workspace entry surface after sign-in
- Logout affordance from the authenticated shell once it exists in this slice

## Backend/API scope

- `POST /v1/auth/login`
- `POST /v1/auth/refresh`
- `POST /v1/auth/logout`
- `GET /v1/stores/{storeId}` as the first store-scoped entry surface for workspace bootstrapping

## Data and persistence touchpoints

- `users`
- `refresh_tokens`
- `stores`
- `store_user_memberships`

## Delivery checklist

- [x] Create reviewed iteration spec for auth and session foundation.
- [x] Implement initial backend auth transport and session behavior for login, refresh, and logout responses.
- [x] Create reviewed iteration spec for auth request-validation alignment.
- [x] Align auth login request validation to NestJS DTO and global validation-pipe patterns without changing the contract-defined error envelope.
- [x] Implement persistence support for users, refresh tokens, stores, and store-user memberships required by Slice 01.
- [x] Create reviewed iteration spec for repository-backed auth persistence replacement.
- [x] Replace the interim in-memory auth repository with repository-backed auth persistence for login, refresh, and logout flows.
- [x] Create reviewed iteration spec for frontend sign-in flow and authenticated session bootstrap.
- [x] Implement frontend sign-in flow and authenticated session bootstrap.
- [ ] Implement initial workspace entry routing using the authenticated store access list and first store profile fetch.
- [ ] Add automated coverage for critical Slice 01 auth and workspace-entry paths.

## Iteration specs

- `done`: `docs/implementation/slices/specs/slice-01-iteration-01-auth-session-foundation.md`
- `done`: `docs/implementation/slices/specs/slice-01-iteration-02-auth-request-validation-alignment.md`
- `done`: `docs/implementation/slices/specs/slice-01-iteration-03-repository-backed-auth-persistence.md`
- `done`: `docs/implementation/slices/specs/slice-01-iteration-09-frontend-sign-in-session-bootstrap.md`

## Done criteria

- A reviewed iteration spec exists for each implemented checklist item.
- A manager can sign in through the web app and receive an authenticated session backed by the contract-defined auth endpoints and repository-backed persistence.
- Refresh-token transport can recover an expired or missing access token without forcing immediate re-authentication when the persisted refresh token remains valid.
- The authenticated web app can determine the accessible stores needed for workspace entry from the auth response.
- The manager can enter the store workspace through an accessible store and load the first store-scoped surface successfully.
- Logout clears the authenticated session and returns the manager to the signed-out state.
- Auth session behavior is no longer dependent on seeded in-memory repository state.
- Automated tests cover the critical happy path and at least the primary auth/session failure cases.

## Blockers

- Frontend application work for sign-in and workspace entry has not started yet.

## Out of scope

- Store settings management
- Product setup flows
- Inventory operations
- Dashboard KPI implementation beyond the first store workspace entry point
- Insight feed and moderation workflows
- Authorization policy expansion beyond what is required to authenticate and access an assigned store

## Notes

- Treat this slice as the authenticated foundation for all later slices rather than as a place to expand business workflows prematurely.
- The first iteration spec intentionally focuses on auth and session foundation so later checklist items can build on reviewed transport, persistence, and route structure.
