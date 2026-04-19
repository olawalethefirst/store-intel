# Slice 01 Iteration 05. Access token guard unit coverage

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to adding focused unit coverage for the access-token guard after the token service unit coverage has been added.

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

Add direct unit coverage for `AccessTokenGuard` so bearer-token enforcement and authenticated request population are checked independently from controller tests.

## In scope

- Unit tests for `apps/api/src/auth/access-token.guard.ts`
- Missing `Authorization` header rejection
- Non-`Bearer` authorization header rejection
- Invalid or expired token rejection when `TokenService.verifyAccessToken` returns `null`
- Successful guard activation when `TokenService.verifyAccessToken` returns a valid payload
- Population of `request.auth` with:
  - `userId`
  - `email`
- Verification that the bearer token value is trimmed before being passed to `TokenService.verifyAccessToken`
- Mocking `TokenService` rather than using real token signing or verification

## Out of scope

- Unit tests for `AuthController`
- Unit tests for `AuthService`
- Additional `TokenService` coverage
- Standalone tests for `cookie.utils.ts`
- Standalone tests for `auth.utils.ts`
- Route-level or e2e validation that Nest applies the guard decorator
- Any change to authorization transport, token contract, or auth route behavior

## Implementation approach

1. Add a focused Jest spec next to `access-token.guard.ts`.
2. Use a small mocked `ExecutionContext` shape that supplies a request with a controllable `header` method.
3. Mock `TokenService.verifyAccessToken` to return either `null` or a valid access-token payload.
4. Assert thrown `ApiException` responses at the behavior level rather than depending on Nest pipeline execution.
5. Keep the tests focused on guard orchestration; token cryptography remains covered by `TokenService` tests.

## Contract notes

- `apps/api/docs/api-contract.md` owns the authenticated endpoint transport rule requiring `Authorization: Bearer <accessToken>`.
- This iteration verifies backend guard behavior aligned to that transport rule without changing the contract.

## Risks and checks

- Direct controller unit tests do not execute Nest guards, so this coverage must instantiate and call the guard directly.
- The guard test should not use real tokens; doing so would duplicate `TokenService` coverage and make failures harder to localize.
- Tests should avoid broad `ExecutionContext` mocks that obscure the request behavior under test.

## Acceptance checks

- An `AccessTokenGuard` unit spec exists and is runnable with the existing API test command.
- Missing, malformed, and invalid authorization inputs are rejected with `UNAUTHORIZED`.
- Valid bearer tokens populate `request.auth` and return `true`.
- Existing API tests continue to pass.

## Open questions

- None.
