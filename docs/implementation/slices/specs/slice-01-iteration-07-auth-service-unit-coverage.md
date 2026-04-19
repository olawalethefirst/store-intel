# Slice 01 Iteration 07. Auth service unit coverage

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to adding focused unit coverage for auth service orchestration after token service, access-token guard, and cookie parsing coverage have been added.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `prisma/docs/database-schema-model.md`
  - `docs/architecture-decisions.md`
  - `docs/implementation/code-review-guardrails.md`

## Checklist item covered

- `Add automated coverage for critical Slice 01 auth and workspace-entry paths.`

## Status

- `proposed`

## Objective

Add direct unit coverage for `AuthService` so login, refresh, and logout orchestration are checked independently from controllers, guards, token cryptography, and repository persistence.

## In scope

- Unit tests for `apps/api/src/auth/auth.service.ts`
- Mocking `AuthRepository`
- Mocking `TokenService`
- Mocking the Express `Response` cookie and clear-cookie methods
- Login success path:
  - normalizes email before repository lookup
  - rejects invalid credentials without exposing which credential failed
  - updates last login
  - creates a refresh token
  - sets the refresh-token cookie
  - returns access token fields, user summary, and store summaries
- Login failure paths:
  - missing user
  - inactive user
  - archived user
  - invalid password
- Refresh success path:
  - validates refresh-token record
  - loads active user
  - marks the old refresh token used
  - revokes the old refresh token
  - creates and sets a replacement refresh token
  - links the old token to the replacement token
  - returns access token fields only
- Refresh failure paths:
  - missing raw refresh token
  - missing token record
  - revoked token record
  - expired token record
  - missing, inactive, or archived user
- Logout success path:
  - validates current user
  - revokes the active refresh token when present
  - clears the refresh-token cookie
  - returns `loggedOut: true`
- Logout edge paths:
  - missing raw refresh token still clears the cookie
  - missing refresh-token record still clears the cookie
  - already revoked refresh token is not revoked again
- Logout failure paths:
  - missing, inactive, or archived user

## Out of scope

- Unit tests for `AuthController`
- Additional `AccessTokenGuard` coverage
- Additional `TokenService` coverage
- Additional `cookie.utils.ts` coverage
- Standalone tests for `auth.utils.ts`
- Prisma-backed repository integration coverage
- Route-level or e2e validation of auth endpoints
- Any change to auth contract shape, token TTL, cookie options, password hashing semantics, or repository persistence behavior

## Implementation approach

1. Add a focused Jest spec next to `auth.service.ts`.
2. Use explicit fixture builders for user, store, and refresh-token records to keep setup readable.
3. Use a stored password hash created by existing auth utilities only where required to exercise the service password-verification path.
4. Mock repository methods at the `AuthRepository` boundary and avoid Prisma or fixture repository dependencies.
5. Mock `TokenService.createAccessToken` so service tests assert orchestration and response shaping, not token signing internals.
6. Assert `ApiException` status and envelope code/message for auth failures.
7. Keep time-sensitive assertions tolerant by checking `Date` instances and relative expiry behavior where exact timestamps are unnecessary.

## Contract notes

- `apps/api/docs/api-contract.md` owns auth response fields, auth error envelope shape, and refresh-token cookie transport.
- This iteration verifies service response shaping and error behavior aligned to the auth contract without changing the contract.

## Risks and checks

- Service tests can become overly coupled to implementation call order; assertions should focus on required side effects and response behavior.
- Refresh-token rotation has multiple writes, so tests should verify the intended repository calls without moving persistence logic into the service tests.
- Password verification should use existing utilities for fixture setup only, not duplicate password-hash implementation in tests.

## Acceptance checks

- An `AuthService` unit spec exists and is runnable with the existing API test command.
- Login, refresh, and logout happy paths are covered.
- Primary login, refresh, and logout auth failure paths are covered.
- Refresh-token rotation and logout revocation side effects are covered through repository mocks.
- Existing API tests continue to pass.

## Open questions

- Whether to split service tests into separate `login`, `refresh`, and `logout` describe blocks for readability. The expected implementation should do so unless the final test setup is clearer with a different structure.
