# Slice 01 Iteration 01. Auth and session foundation

## Purpose

Define the first implementation-ready iteration for Slice 01.

This iteration establishes the authentication and session foundation required before the frontend can reliably enter the store workspace.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `prisma/docs/database-schema-model.md`
  - `docs/architecture-decisions.md`

## Checklist item covered

- `Implement backend auth foundation for login, refresh, and logout responses.`

## Status

- `done`

## Objective

Implement the backend foundation for contract-aligned sign-in and session recovery so the web app can authenticate a user, recover a session, and obtain the accessible-store summaries needed for workspace entry.

## In scope

- Prisma schema additions required for:
  - `users`
  - `refresh_tokens`
  - `stores`
  - `store_user_memberships`
- NestJS module structure for auth and current-user endpoints
- `POST /v1/auth/login`
- `POST /v1/auth/refresh`
- `POST /v1/auth/logout`
- Access-token issuance and validation
- Refresh-token issuance, persistence, rotation, revocation, and cookie transport
- Response payload shaping to match the current API contract for user and accessible-store summaries
- Minimal seed or fixture strategy sufficient for local testing of Slice 01
- Automated tests for the primary happy path and key failure paths

## Out of scope

- Frontend sign-in UI
- Frontend route protection
- `GET /v1/stores/{storeId}`
- Store profile editing
- RBAC expansion beyond basic authenticated store-access checks needed by these endpoints
- OpenAPI regeneration beyond what is required by this backend iteration

## Implementation approach

1. Extend `prisma/schema.prisma` with the Slice 01 auth and store-access tables aligned to `prisma/docs/database-schema-model.md`.
2. Add the supporting NestJS infrastructure for config, Prisma access, auth services, JWT signing and verification, password verification, and refresh-token lifecycle handling.
3. Implement DTOs and controllers for the auth endpoints aligned to `apps/api/docs/api-contract.md`.
4. Enforce refresh-token cookie transport for refresh and logout behavior.
5. Add automated tests covering:
   - valid login
   - invalid credentials
   - refresh with valid cookie
   - refresh failure without valid cookie
   - logout cookie clearing

## Contract notes

- `POST /v1/auth/login` returns `accessToken`, `tokenType`, `expiresIn`, `user`, and `stores`, and sets the refresh-token cookie.
- `POST /v1/auth/refresh` depends on the refresh-token cookie and returns a new access token payload.
- `POST /v1/auth/logout` requires bearer authentication and clears the refresh-token cookie.
- This spec does not change the API contract; implementation must conform to the current contract document.

## Persistence notes

- `refresh_tokens.token_hash` must be stored hashed, not in plaintext.
- `store_user_memberships` remains the durable source for accessible store membership.
- The schema implementation should preserve the document’s uniqueness and indexing guidance where practical in the first migration.

## Risks and checks

- Cookie configuration can drift between local development and the contract-defined secure transport expectations; centralize cookie configuration to avoid inconsistent behavior.
- JWT and refresh-token lifetime constants should live in explicit config rather than being hardcoded inside controllers.
- Response-shape drift is likely if controller DTOs are not mapped explicitly from domain results.

## Acceptance checks

- The backend exposes the three Slice 01 auth endpoints with contract-aligned response bodies.
- Login returns at least one accessible store for a seeded or fixture-backed test user.
- Refresh rotates or reissues refresh-token transport in a way consistent with the contract.
- Logout clears refresh-token transport and revokes or invalidates the active refresh token.
- Tests pass for the scoped auth/session paths introduced in this iteration.

## Open questions

- None from the current owner docs. If implementation discovers missing constraints such as exact token lifetimes or cookie names, those should be treated as implementation decisions unless an owner doc needs amendment.
