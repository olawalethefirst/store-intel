# Slice 01 Iteration 02. Auth request-validation alignment

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to aligning login request validation with the NestJS DTO and validation-pipe pattern while preserving the current auth slice scope and contract-defined error behavior.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `prisma/docs/database-schema-model.md`
  - `docs/architecture-decisions.md`

## Checklist item covered

- `Align auth login request validation to NestJS DTO and global validation-pipe patterns without changing the contract-defined error envelope.`

## Status

- `done`

## Objective

Replace the current manual login body validator with reviewed NestJS request-validation wiring that uses DTO decorators and a validation pipe, while keeping Slice 01 limited to `POST /v1/auth/login`, `POST /v1/auth/refresh`, and `POST /v1/auth/logout`.

## In scope

- Login request DTO for `POST /v1/auth/login`
- Validation-pipe wiring for request-body validation
- Mapping of validation failures into the API contract’s `VALIDATION_ERROR` envelope
- Explicit decision for how unknown request-body fields are handled at the API boundary
- Module/dependency updates required for DTO-based validation
- Refactoring validation-specific helpers into a more appropriate home if needed
- Test updates required to preserve existing auth request-validation coverage

## Out of scope

- `GET /v1/me`
- Changes to auth session semantics, token behavior, cookie transport, or authorization checks
- Persistence rewiring from in-memory auth to Prisma-backed auth
- Frontend sign-in implementation
- Broad validation-pipe rollout across unrelated API modules

## Current issues to resolve

1. `class-validator` and related DTO-validation dependencies are referenced but not currently installed in the workspace.
2. The validation-pipe configuration currently enables both `whitelist: true` and `forbidNonWhitelisted: true` without documenting the intended API-boundary behavior.
3. Validation-error flattening currently lives in bootstrap wiring even though it is a validation/error-shaping concern rather than an app-bootstrap concern.

## Implementation approach

1. Add the minimum DTO-validation dependencies needed for NestJS request-body validation.
2. Introduce a `LoginDto` with contract-aligned field rules for `email` and `password`.
3. Enable validation-pipe behavior in a way that explicitly matches the API contract.
4. Centralize validation-error-to-envelope mapping so bootstrap wiring stays focused on app configuration.
5. Remove the manual `validateLoginBody` path once DTO-based validation is verified.
6. Update tests to assert the same `VALIDATION_ERROR` envelope behavior for invalid login requests and unknown request fields.

## Contract notes

- `POST /v1/auth/login` requires `email` and `password`.
- `email` must be a valid email address.
- `password` must be a non-empty string.
- Unknown top-level body fields are rejected with `VALIDATION_ERROR`.
- This iteration must preserve the existing contract surface and response-envelope semantics.

## Decision notes

- The contract language requires rejecting unknown top-level body fields, so the planned validation behavior should reject non-whitelisted properties rather than silently dropping them.
- If `whitelist` remains enabled, it should be treated as a supporting implementation detail, not as the API-boundary policy itself.
- Validation-error flattening should be owned by a validation/error-shaping module rather than by `setup-app.ts` unless a strong reason for bootstrap ownership is documented.

## Risks and checks

- DTO-validator defaults can produce message text that differs from the existing contract examples; tests should verify the envelope shape and field targeting without depending on unstable framework wording where possible.
- Global validation-pipe wiring can affect future controllers, so the iteration should keep the policy explicit and minimal.
- Dependency installation and lockfile changes are part of this iteration and should be reviewed as implementation impact, not treated as incidental.

## Acceptance checks

- The backend resolves DTO-validation dependencies successfully.
- `POST /v1/auth/login` uses a DTO-based request body type.
- Invalid login requests return the contract-aligned `VALIDATION_ERROR` envelope.
- Unknown top-level login body fields are rejected, consistent with the API contract.
- Validation helper ownership is clearer than the current bootstrap-local helper placement.
- Existing auth tests continue to pass, with added or updated coverage for the validation path where needed.

## Open questions

- Whether the validation-error helper should live under a shared validation module or alongside the API exception-mapping layer.
- Whether this iteration should normalize `email` inside the DTO transformation layer or continue to normalize it inside the auth service after validation.
