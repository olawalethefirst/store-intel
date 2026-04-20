# Slice 01 Iteration 08. API env bootstrap

## Purpose

Define the next implementation-ready iteration for Slice 01.

This iteration is limited to making API runtime environment loading explicit so repository-backed auth persistence can reliably read `DATABASE_URL` when the API runs from the `apps/api` workspace.

## Slice alignment

- Parent slice: `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`
- Governing owner docs reviewed:
  - `docs/mvp-scope.md`
  - `apps/api/docs/api-contract.md`
  - `prisma/docs/database-schema-model.md`
  - `docs/architecture-decisions.md`
  - `docs/implementation/code-review-guardrails.md`

## Checklist item covered

- `Replace the interim in-memory auth repository with repository-backed auth persistence for login, refresh, and logout flows.`

## Status

- `proposed`

## Objective

Load the repo-root `.env` during API bootstrap so `PrismaService` can read `DATABASE_URL` consistently without requiring each developer to create an `apps/api/.env` symlink.

## In scope

- Add a small API env bootstrap module, such as `apps/api/src/load-env.ts`
- Load the repo-root `.env` with `dotenv.config`
- Import the env bootstrap module before Nest creates `AppModule`
- Remove env-file loading responsibility from `PrismaService`
- Remove any debug logging that prints the database connection string
- Keep `PrismaService` responsible only for reading an already-loaded `process.env.DATABASE_URL` and creating the Prisma adapter
- Verify API commands can see `DATABASE_URL` when run through the `api` workspace

## Out of scope

- Changing the name or meaning of `DATABASE_URL`
- Moving the canonical `.env` file location
- Adding `apps/api/.env` or committing a symlink
- Introducing Nest config modules or a broader configuration framework
- Changing Prisma schema, migrations, seed behavior, or repository logic
- Changing auth route behavior, response envelopes, token behavior, or cookie transport
- Changing production deployment environment-variable behavior

## Implementation approach

1. Add an API-local env bootstrap file that calls `dotenv.config`.
2. Resolve the env file path from the API workspace current working directory to the repo-root `.env`.
3. Import the env bootstrap file as the first import in `apps/api/src/main.ts`.
4. Remove `import 'dotenv/config'` from `apps/api/src/shared/prisma/prisma.service.ts`.
5. Remove the temporary `console.log({ connectionString })` from `PrismaService`.
6. Keep the existing `DATABASE_URL is required for PrismaService` failure if the variable is still missing.
7. Run API lint, typecheck, and tests after the change.

## Contract notes

- This iteration does not change the API contract.
- `apps/api/docs/api-contract.md` remains the owner for auth transport and response behavior.
- Environment loading is an implementation concern needed to support the existing repository-backed persistence path.

## Persistence notes

- `prisma/docs/database-schema-model.md` owns persistence structure.
- This iteration does not change database schema or relational modeling.
- The change only ensures the API process can read the existing `DATABASE_URL` needed by Prisma-backed persistence.

## Risks and checks

- Env loading must happen before any provider constructs `PrismaService`.
- The implementation should not log `DATABASE_URL` or connection strings because they contain credentials.
- The path should be explicit enough for local workspace commands run through `pnpm --filter api`.
- Tests should not require a real database connection unless they already did before this iteration.
- Production should continue to work from real environment variables even if no `.env` file is present.

## Acceptance checks

- API bootstrap loads the repo-root `.env` before Nest app creation.
- `PrismaService` no longer imports `dotenv/config`.
- `PrismaService` no longer logs the connection string.
- `DATABASE_URL` is visible when running an API workspace command that imports the API env bootstrap.
- Existing API lint, typecheck, and test commands pass.

## Open questions

- Whether the env bootstrap path should remain hardcoded to the current monorepo layout or support an override such as `DOTENV_CONFIG_PATH` later. This iteration should prefer the simple repo-local path unless a broader configuration decision is requested.
