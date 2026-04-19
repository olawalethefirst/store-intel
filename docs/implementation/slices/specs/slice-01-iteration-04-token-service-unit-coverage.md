# Slice 01 Iteration 04. Token service unit coverage

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to adding focused unit coverage for the auth token service before expanding auth-module tests to guards, controllers, or service orchestration.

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

Add direct unit coverage for `TokenService` so auth-token creation and verification behavior is checked independently from guard and controller tests.

## In scope

- Unit tests for `apps/api/src/auth/token.service.ts`
- Access-token creation response shape:
  - `accessToken`
  - `tokenType`
  - `expiresIn`
- Verification of a token created by `TokenService`
- Rejection of malformed tokens
- Rejection of tokens with tampered signatures
- Rejection of expired tokens
- Rejection of tokens whose payload type is not `access`
- Use of deterministic time control where token expiry or issued-at values are asserted

## Out of scope

- Unit tests for `AccessTokenGuard`
- Unit tests for `AuthController`
- Unit tests for `AuthService`
- Standalone tests for `cookie.utils.ts`
- Standalone tests for `auth.utils.ts`
- Prisma-backed repository integration coverage
- Any change to token contract shape, token TTL, cookie transport, or auth route behavior

## Implementation approach

1. Add a focused Jest spec next to the auth token service using the existing API test conventions.
2. Use fake timers or fixed system time only for cases that need deterministic token timestamps or expiry checks.
3. Treat `TokenService` as the unit under test rather than mocking it.
4. Decode token segments only where needed to create a precise malformed or non-`access` payload scenario.
5. Keep assertions behavior-oriented and avoid coupling tests to private helper names.

## Contract notes

- `apps/api/docs/api-contract.md` owns the public auth response fields and expects auth responses to include:
  - `accessToken`
  - `tokenType`
  - `expiresIn`
- The contract treats access-token internals as opaque to API clients, so tests should not introduce public assumptions beyond the service behavior needed by backend auth.

## Risks and checks

- Tests should not depend on unstable wall-clock time.
- Tests should not expose or require real secrets.
- Tests should not require network or database access.
- Tests should avoid over-specifying JWT implementation details that are not needed by the auth module.

## Acceptance checks

- A `TokenService` unit spec exists and is runnable with the existing API test command.
- Created access tokens verify successfully.
- Malformed, tampered, expired, and wrong-payload-type tokens verify as `null`.
- Token creation returns the expected token type and expiry duration.
- Existing API tests continue to pass.

## Open questions

- None.
