# Code Review Guardrails

## Purpose

This document defines implementation code review standards only.

It does not own MVP scope, business rules, lifecycle guarantees, transport contracts, persistence structure, platform architecture decisions, implementation planning, or slice sequencing.

Its role is to provide a safe, consistent, and reviewable standard for evaluating implementation quality across all code changes.

## Scope

This document applies to:

- all implementation code changes
- all NestJS backend implementation work
- all Next.js frontend implementation work
- all shared libraries, utilities, helpers, and infrastructure code
- all code review performed before an implementation item is considered done

This document does not replace:

- `docs/mvp-scope.md`
- `docs/invariants.md`
- `apps/api/docs/api-contract.md`
- `prisma/docs/database-schema-model.md`
- `docs/architecture-decisions.md`
- `docs/implementation/slices.md`
- `docs/implementation/frontend-implementation-guidelines.md`

When conflicts exist, upstream owner documents take precedence.

## General Code Review Guardrails

### Ownership and Boundary Discipline

- Code must align to the owning upstream documents.
- Code must not introduce new scope, business rules, transport behavior, persistence rules, or architecture decisions unless explicitly approved.
- Code must not silently redefine concepts already owned by another document.
- Code must not bypass existing architectural boundaries for convenience.
- Shared utilities must not absorb feature-specific business logic.
- Feature-specific logic must stay within the relevant module, feature area, or slice.
- Code must not duplicate existing logic when a reusable abstraction already exists.
- Reuse must not create leaky abstractions or force unrelated features into shared code.

### Simplicity and Maintainability

- Prefer the simplest implementation that satisfies the requirement.
- Avoid speculative abstractions for future use cases that do not yet exist.
- Avoid premature optimization unless a performance issue is already known.
- Avoid deeply nested conditionals, overly large functions, and large files with mixed responsibilities.
- Functions, classes, hooks, services, and utilities should have a clear single responsibility.
- Naming should be explicit, stable, and consistent with existing terminology.
- Avoid ambiguous names such as `data`, `item`, `handler`, `temp`, `misc`, or `util` when more specific names are possible.
- Comments should explain why when necessary, not restate what the code already makes obvious.
- Dead code, commented-out code, temporary logs, and debugging leftovers should not remain after review.

### File and Module Organization

- Files should live close to the feature or module they support.
- Avoid creating generic folders with unclear ownership.
- Avoid large multi-purpose files that contain unrelated logic.
- Shared code should only move into common locations when it is reused by multiple features.
- Module boundaries should remain clear and predictable.
- Circular dependencies between modules, files, or packages should not be introduced.

### Error Handling and Resilience

- Error handling must be explicit.
- Code must not silently swallow errors.
- User-facing failures should return meaningful and safe messages.
- Internal failures should provide enough information for debugging without exposing sensitive details.
- Null, undefined, empty-state, and edge-case handling should be reviewed explicitly.
- Code should fail safely when required data is missing or invalid.
- Retry logic, fallback logic, and timeout behavior should be deliberate rather than accidental.

### Type Safety and Contracts

- Avoid `any`, unsafe casting, and overly broad types unless explicitly justified.
- Prefer explicit interfaces, DTOs, schemas, and type-safe boundaries.
- Types should reflect the actual behavior of the code.
- Avoid optional properties unless they are truly optional.
- Avoid exposing internal persistence structures directly through public interfaces.
- Validation should happen at boundaries, not deep inside downstream logic.

### Security and Sensitive Data

- Sensitive values must not be hardcoded.
- Secrets, tokens, credentials, and private keys must not be committed.
- Logs must not expose sensitive information.
- Input validation and sanitization should be present where required.
- Authorization and authentication checks must not be bypassed.
- Unsafe HTML rendering, dynamic code execution, and unsanitized user input should be treated as review blockers.

### Performance and Efficiency

- Avoid unnecessary queries, loops, renders, network requests, and recomputation.
- Avoid loading more data than is required.
- Expensive work should be memoized, cached, paginated, or deferred where appropriate.
- Performance improvements should not reduce clarity unless necessary.
- Avoid introducing hidden N+1 query patterns or redundant fetch chains.

### Testing and Verification

- New logic should have appropriate test coverage.
- Critical business flows should not rely entirely on manual testing.
- Tests should validate behavior, not internal implementation details.
- Tests should cover happy paths, failure paths, and edge cases when relevant.
- Existing tests should not be weakened to make failing implementations pass.
- Snapshot tests should not be used as a substitute for meaningful assertions.

## NestJS Code Review Guardrails

### NestJS Module Boundaries

- Controllers should remain thin.
- Business logic should live in services.
- Persistence logic should not live in controllers.
- Controllers should not call Prisma directly.
- Services should not contain HTTP-specific response shaping unless explicitly required.
- DTO validation should happen at the controller boundary.
- Modules should expose only the providers that other modules truly need.
- Avoid cross-module imports that create tight coupling.
- Avoid circular module dependencies.

### NestJS API Layer

- Controller routes must align with `apps/api/docs/api-contract.md`.
- Request DTOs, response DTOs, query DTOs, and param DTOs should remain explicit.
- Route handlers should not accept overly broad request shapes.
- Validation pipes should be used consistently.
- Controllers should not expose raw persistence entities directly.
- Public API responses should use stable response shapes.
- Error responses should remain consistent with the contract.

### NestJS Service Layer

- Services should own business orchestration only.
- Services should not absorb unrelated responsibilities.
- Avoid large service classes that handle unrelated workflows.
- Shared service logic should move into dedicated helpers only when reused.
- Services should not directly depend on unrelated modules without a clear boundary.
- Side effects should be explicit and reviewable.
- Transactions should be used deliberately when multiple writes must succeed together.

### NestJS Persistence Layer

- Prisma access should stay inside repositories, data services, or dedicated persistence utilities if that pattern is already established.
- Avoid scattering raw Prisma queries across unrelated services.
- Queries should select only the required fields.
- Avoid overly broad includes when smaller selections are sufficient.
- Persistence writes should align with `prisma/docs/database-schema-model.md`.
- Persistence logic must not redefine invariant-owned business behavior.
- Soft-delete, archival, and historical-preservation rules must be preserved.

### NestJS Infrastructure and Observability

- Logs should be structured and meaningful.
- Avoid excessive logging in hot paths.
- Avoid console logs in committed backend code.
- Environment configuration should remain centralized.
- Feature flags, environment variables, and external service configuration should not be hardcoded.
- External integrations should handle failure safely.
- Timeouts, retries, and circuit-breaker behavior should be considered for unstable dependencies.

## Next.js Code Review Guardrails

### Next.js Routing and Data Boundaries

- Routing structure should remain predictable and aligned with the app directory conventions already in use.
- Server-only code must not leak into client bundles.
- Client-only code must not be imported into server components unintentionally.
- Data fetching should happen at the appropriate layer.
- Avoid duplicate fetches across layouts, pages, and child components.
- Avoid passing excessive data through props when smaller shapes are sufficient.
- Route params, search params, and page state should remain explicit.

### Next.js Component Structure

- Components should have a single responsibility.
- Avoid overly large page files with mixed concerns.
- Shared UI should move into reusable components only when reuse is real.
- Reusable components should remain generic and not absorb feature-specific business logic.
- Presentation components should remain separate from data-fetching or orchestration concerns when possible.
- Avoid deeply nested component trees when flatter structures are sufficient.
- Component naming should remain stable and descriptive.

### Next.js State Management

- Local state should stay local unless broader sharing is required.
- Avoid introducing global state for narrowly scoped problems.
- Shared state should live in the agreed state-management solution already defined by architecture decisions.
- Derived state should not be duplicated unnecessarily.
- Avoid unnecessary prop drilling when composition or context is more appropriate.
- Avoid storing server-derived data in multiple competing state sources.

### Next.js Performance and Rendering

- Client components should only be used when interactivity is required.
- Prefer server components when interactivity is not needed.
- Avoid unnecessary client-side rendering.
- Expensive computations should be memoized when needed.
- Avoid unnecessary re-renders caused by unstable props, inline object creation, or unstable callbacks.
- Images, fonts, and large assets should use the framework-supported optimization patterns.
- Lazy loading and code splitting should be considered for heavy UI sections.

### Next.js Styling and UI

- Styling should align with the locked frontend UI decisions in `docs/architecture-decisions.md`.
- Frontend implementation should align with `docs/implementation/frontend-implementation-guidelines.md` for API typing, component organization, UI patterns, icons, motion, forms, state UX, accessibility, and frontend testing expectations.
- Avoid mixing multiple styling systems without approval.
- Avoid inline styles except for truly dynamic values.
- Design tokens, theme variables, and shared styling primitives should be reused consistently.
- UI states should cover loading, empty, error, and success cases.
- Accessibility should be reviewed for keyboard access, semantic structure, labels, and contrast.

### Next.js Forms and User Input

- Forms should validate both client-side and server-side where appropriate.
- Validation rules should remain aligned with the API contract.
- Form state should remain explicit and predictable.
- Error states should be visible and understandable.
- User input should not be trusted without validation or sanitization.
- Submission flows should handle loading, success, and failure states safely.

## Review Findings Classification

When reviewing code, classify findings using these categories:

- `blocking`
  - The issue creates correctness, security, architecture, ownership, or maintainability risk and should be fixed before merge.
- `major`
  - The issue is important and should be fixed soon, but it may not fully block the change.
- `minor`
  - The issue is a smaller improvement opportunity that does not currently create meaningful risk.
- `non-blocking polish`
  - The issue is optional cleanup or readability improvement.

## Review Output Rules

- Review findings should be specific.
- Review findings should identify both the issue and the reason it matters.
- Review findings should reference the violated guardrail category when possible.
- Avoid vague review comments such as "clean this up" or "improve this".
- Prefer concrete guidance over subjective preference.
- Separate blocking issues from polish suggestions.
- Do not invent new scope, business rules, or architecture changes during code review.
- When code conflicts with an upstream owner document, identify both the code issue and the upstream source it violates.

## Success Criteria

A successful implementation review should:

- preserve ownership boundaries
- preserve architecture boundaries
- preserve maintainability
- preserve code clarity
- preserve performance and resilience
- preserve security and validation
- prevent scope creep through implementation
- prevent drift against upstream owner documents
- keep implementation changes safe, focused, and reviewable
