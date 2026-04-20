# StoreIntel Implementation Slices

## Purpose

This document tracks the high-level implementation slices for StoreIntel MVP.

It organizes delivery into vertical product slices based on current MVP scope.

It owns the high-level slice list, slice-completion checkboxes, and slice workspace conventions only.

Detailed work items, execution tracking, blockers, iteration specs, and done validation for each slice are owned by the individual slice detail documents under `docs/implementation/slices/`.

## Slice Detail Generation Rules

### Purpose

Slice detail documents exist to plan and track execution for a single implementation slice.

They do not own MVP scope, business rules, transport contract, persistence truth, or architecture decisions.

### Ownership

- `docs/implementation/slices.md` owns the high-level slice list, slice-completion checkboxes, and slice workspace conventions only.
- Each slice detail document owns execution planning, implementation checklist tracking, iteration spec association, blockers, implementation review tracking, and done validation for its slice only.
- Iteration specs are execution-planning artifacts for a single checklist item or implementation iteration within a slice.
- Slice detail documents and iteration specs must not become new source-of-truth documents.
- `docs/implementation/code-review-guardrails.md` owns implementation code review guardrails only. Slice detail documents may reference it for review and done validation, but they must not restate or replace it.

### Spec-driven iteration rule

- All implementation work within a slice must follow spec-driven development.
- A checklist item is not implementation-ready by default.
- Before implementation begins for a checklist item or iteration, the slice detail document must create or update a corresponding iteration spec for review.
- Implementation must not proceed until that iteration spec has been reviewed and accepted.
- Each iteration spec must remain scoped to one slice and to the specific checklist item or iteration it supports.
- Iteration specs are execution-planning artifacts only. They must not become source-of-truth documents for MVP scope, business rules, API contract truth, persistence truth, or architecture decisions.
- If an iteration spec becomes stale or misaligned because an owner document changed, the work must return to spec review before implementation continues.

### Required inputs

Before generating or updating a slice detail document, the agent must review the relevant owner documents for that slice from the following set:

- `docs/mvp-scope.md`
- `docs/invariants.md`
- `apps/api/docs/api-contract.md`
- `prisma/docs/database-schema-model.md`
- `docs/architecture-decisions.md`

Only the documents relevant to the slice should be included as governing inputs in the slice detail document.

Before generating or updating an iteration spec, the agent must review the owner documents that govern the specific checklist item or iteration being planned.

Before reviewing implementation for a checklist item or iteration, the agent must review:
- the accepted iteration spec for that work
- the owner documents that govern the implemented behavior
- `docs/implementation/code-review-guardrails.md`
- the framework-specific guardrail section relevant to the implementation being reviewed

### Required output structure

Each slice detail document must use this section order:

1. Title
2. Purpose
3. User outcome
4. Scope alignment
5. Dependencies
6. UX flow
7. UI surfaces
8. Backend/API scope
9. Data and persistence touchpoints
10. Delivery checklist
11. Iteration specs
12. Done criteria
13. Blockers
14. Out of scope
15. Notes

### Progress tracking rules

- The checkbox in this document indicates slice completion only.
- `[ ]` means the slice is not yet complete.
- `[x]` means the slice is complete.
- Intermediate execution tracking is owned only by the slice detail document.
- Slice detail documents may use working states such as:
  - `not started`
  - `in progress`
  - `blocked`
  - `review`
  - `done`
- A checklist item may move into `in progress` only after its corresponding iteration spec has been reviewed and accepted.
- Checklist items awaiting spec review must remain outside implementation-ready execution.
- A checklist item may move into `review` only after the implementation for that item is complete enough for code review.
- `review` must include implementation review against `docs/implementation/code-review-guardrails.md` and the applicable framework-specific guardrails.
- A checklist item must not move to `done` until its implementation review passes.
- Slice detail checklist items must reflect actual work completion and must not be reset unless the underlying work is no longer valid.

### Checklist item granularity rule

- Each slice detail checklist item should cover one independently reviewable behavior change.
- When a slice detail checklist item is testable, add its corresponding test item as the next checklist item.
- Keep implementation and testing as separate checklist item iterations unless combining them is explicitly required by the slice workflow.

### Checklist item dependency-order rule

- Delivery checklist items in each slice detail document must be ordered by implementation dependency where dependency exists.
- Prerequisite items must appear before items that depend on them.
- Items that can execute independently may appear in the same stage or group, but dependent items must not be listed ahead of their prerequisites.
- If checklist items are grouped by stage rather than listed as one flat sequence, each stage must still preserve dependency-safe ordering.
- Do not enumerate checklist items in a way that implies parallel readiness when upstream prerequisites are still incomplete.
- When dependency order is uncertain, make the dependency explicit in the checklist item wording or in the `Dependencies` section rather than leaving the execution order implicit.

### Done rule

- A slice may be marked complete in this document only when its slice detail document satisfies all of its done criteria.
- Checklist items counted toward slice completion must have been implemented against reviewed iteration specs where required.
- Checklist items counted toward slice completion must have passed implementation code review against `docs/implementation/code-review-guardrails.md` and the applicable framework-specific guardrails.
- A checklist item under review, or with unresolved blocking review findings, does not count as done.

### Anti-drift rules

- Do not restate invariant-owned business rules as if the slice detail document or iteration specs own them.
- Do not redefine API shapes that belong to `apps/api/docs/api-contract.md`.
- Do not redefine persistence structure that belongs to `prisma/docs/database-schema-model.md`.
- Do not expand MVP scope beyond `docs/mvp-scope.md`.
- Do not reopen locked architecture decisions unless explicitly requested.
- Prefer references to owner docs over copied rule text when a reference is sufficient.
- Iteration specs must align to owner docs and must not become shadow source-of-truth artifacts.
- Do not restate implementation code review guardrails inside slice detail documents when a reference to `docs/implementation/code-review-guardrails.md` is sufficient.

### Change rules

- Preserve section order across slice detail documents.
- Prefer updating the existing slice detail document over rewriting it broadly.
- Add new checklist items only when they are required by the owning docs or by implementation dependency.
- If owner documents conflict, flag the contradiction explicitly instead of blending them.
- Prefer updating the relevant iteration spec over replacing it broadly when a scoped change is sufficient.

## Slice Index

- [ ] Slice 01. Sign in and enter the store workspace
  - Depends on: none
  - Governing docs:
    - `docs/mvp-scope.md`
    - `apps/api/docs/api-contract.md`
    - `docs/architecture-decisions.md`
    - `prisma/docs/database-schema-model.md`
  - Detail:
    - `docs/implementation/slices/slice-01-sign-in-and-enter-store-workspace.md`

- [ ] Slice 02. View and update store profile and operational settings
  - Depends on: Slice 01
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-02-store-profile-and-settings.md`

- [ ] Slice 03. Create or link products and manage the active catalog for a store
  - Depends on: Slice 02
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-03-product-setup.md`

- [ ] Slice 04. Add stock and adjust stock through inventory workflows
  - Depends on: Slice 03
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-04-inventory-stock-actions.md`

- [ ] Slice 05. Record a sale and review sale history
  - Depends on: Slice 04
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-05-record-sale-and-review-history.md`

- [ ] Slice 06. Process returns and void eligible sales safely
  - Depends on: Slice 05
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-06-returns-and-voids.md`

- [ ] Slice 07. Browse inventory status and inspect product event history
  - Depends on: Slice 04
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-07-inventory-status-and-history.md`

- [ ] Slice 08. Open the dashboard, review KPIs, preview insights, and launch key actions
  - Depends on:
    - Slice 04
    - Slice 05
    - Slice 07
    - Slice 10
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-08-dashboard-kpis-and-actions.md`

- [ ] Slice 09. Generate and persist AI insights from structured store metrics
  - Depends on:
    - Slice 02
    - Slice 04
    - Slice 05
    - Slice 06
    - Slice 07
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-09-insight-generation-pipeline.md`

- [ ] Slice 10. Review insight feed, inspect evidence, and moderate insights
  - Depends on: Slice 09
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-10-insight-review-and-moderation.md`

- [ ] Slice 11. Stabilize shared UX states, validation, pagination, and auditability
  - Depends on:
    - Slice 01
    - Slice 02
    - Slice 03
    - Slice 04
    - Slice 05
    - Slice 06
    - Slice 07
    - Slice 08
    - Slice 09
    - Slice 10
  - Governing docs:
    - `docs/mvp-scope.md`
    - `docs/invariants.md`
    - `apps/api/docs/api-contract.md`
    - `prisma/docs/database-schema-model.md`
    - `docs/architecture-decisions.md`
  - Detail:
    - `docs/implementation/slices/slice-11-hardening-and-shared-states.md`
