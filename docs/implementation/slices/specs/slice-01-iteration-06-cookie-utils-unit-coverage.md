# Slice 01 Iteration 06. Cookie utils unit coverage

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to adding focused unit coverage for auth cookie parsing after token service and access-token guard unit coverage have been added.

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

Add direct unit coverage for `getCookieValue` so refresh-token cookie extraction behavior is checked independently from thin controller delegation tests.

## In scope

- Unit tests for `apps/api/src/auth/cookie.utils.ts`
- Returning `undefined` when the raw cookie header is missing
- Returning `undefined` when the requested cookie name is not present
- Extracting a named cookie from a single-cookie header
- Extracting a named cookie from a multi-cookie header
- Handling optional spaces around semicolon-separated cookie entries
- Preserving cookie values that contain `=` characters

## Out of scope

- Unit tests for `AuthController`
- Unit tests for `AuthService`
- Additional `AccessTokenGuard` coverage
- Additional `TokenService` coverage
- Standalone tests for `auth.utils.ts`
- Route-level or e2e validation of cookie transport
- Any change to refresh-token cookie name, cookie options, auth route behavior, or auth service orchestration

## Implementation approach

1. Add a focused Jest spec next to `cookie.utils.ts`.
2. Test `getCookieValue` as a pure function with representative raw `Cookie` header strings.
3. Keep assertions limited to parsing behavior and avoid introducing HTTP or controller concerns.
4. Preserve the existing implementation unless a test reveals a real parsing defect.

## Contract notes

- `apps/api/docs/api-contract.md` owns refresh-token cookie transport for auth refresh and logout.
- This iteration verifies the local parsing helper used by that transport path without changing the contract.

## Risks and checks

- Cookie utility tests should not become a replacement for later route-level auth cookie coverage.
- Tests should avoid over-specifying cookie behavior the helper does not claim to support.
- Any discovered parsing gap should be fixed locally in the helper rather than shifting parsing behavior into controllers.

## Acceptance checks

- A `getCookieValue` unit spec exists and is runnable with the existing API test command.
- Missing headers, missing cookie names, single-cookie headers, multi-cookie headers, spacing, and `=`-containing values are covered.
- Existing API tests continue to pass.

## Open questions

- None.
