# Slice 01 Iteration 03. Repository-backed auth persistence

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration replaces the interim in-memory auth repository with repository-backed persistence so Slice 01 auth behavior is backed by durable store, membership, user, and refresh-token data.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `prisma/docs/database-schema-model.md`
  - `docs/architecture-decisions.md`

## Checklist item covered

- `Replace the interim in-memory auth repository with repository-backed auth persistence for login, refresh, and logout flows.`

## Status

- `done`

## Objective

Replace the current seeded in-memory auth repository with real repository-backed persistence so the Slice 01 auth endpoints operate on durable user, store, membership, and refresh-token records rather than process-local state.

## In scope

- Repository-backed auth data access for:
  - `users`
  - `refresh_tokens`
  - `stores`
  - `store_user_memberships`
- Replacing the current in-memory repository dependency in login, refresh, and logout flows
- Reading accessible store memberships from persisted store-user membership records
- Persisting refresh-token issuance, lookup, use, replacement, expiry checks, and revocation through durable storage
- Seed or fixture support sufficient for local development and test execution against repository-backed auth
- Updating tests to validate repository-backed auth behavior where the current tests assume in-memory seeded state

## Out of scope

- `GET /v1/me`
- Frontend sign-in implementation
- Store profile loading and workspace routing
- Broader persistence work for later product slices
- Changing auth contract shapes, token semantics, or cookie transport behavior

## Current issues to resolve

1. Auth runtime behavior currently depends on `in-memory-auth.repository.ts`, which is not durable and does not satisfy the expected persistence model for Slice 01.
2. Refresh-token lifecycle behavior is currently process-local and resets on application restart.
3. Accessible store membership is currently derived from seeded in-memory state rather than repository-backed records.

## Implementation approach

1. Confirm the Prisma schema and repository needs for `users`, `refresh_tokens`, `stores`, and `store_user_memberships`.
2. Introduce a repository-backed auth data-access layer that supports the existing auth service operations.
3. Replace the in-memory auth repository dependency in the auth service with the persistence-backed implementation.
4. Preserve the current contract-aligned login, refresh, and logout response behavior while changing only the backing storage mechanism.
5. Add or update seed/fixture support required for local auth testing.
6. Update verification coverage so auth tests no longer depend on process-local seeded repository state.

## Contract notes

- This iteration must not change the `POST /v1/auth/login`, `POST /v1/auth/refresh`, or `POST /v1/auth/logout` contract surface.
- Auth response envelopes, validation behavior, and cookie transport remain owned by `apps/api/docs/api-contract.md`.
- This iteration changes storage backing only; it does not introduce new auth routes or new auth response fields.

## Persistence notes

- `refresh_tokens.token_hash` must remain hashed rather than stored in plaintext.
- `store_user_memberships` remains the durable source of accessible store membership.
- Refresh-token rotation, revocation, and expiry checks must operate on persisted records.
- Repository behavior must stay aligned to the relational guidance in `prisma/docs/database-schema-model.md`.

## Risks and checks

- Replacing seeded in-memory state can break existing tests if fixtures are not explicit and stable.
- Auth service behavior should not absorb persistence concerns that belong in repository methods.
- Refresh-token replacement and revocation logic should remain auditable and deterministic after repository migration.

## Acceptance checks

- Auth runtime no longer depends on the interim in-memory repository.
- Login reads the user and accessible stores from repository-backed persistence.
- Refresh-token issuance, lookup, replacement, revocation, and expiry checks operate on persisted records.
- Logout revokes the active persisted refresh token and clears cookie transport.
- Existing auth contract behavior remains unchanged at the API boundary.
- Verification coverage passes against the repository-backed auth implementation.

## Open questions

- Whether local development and test setup should use Prisma seed data, dedicated test fixtures, or a repository abstraction with a separate test adapter.
