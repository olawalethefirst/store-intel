# Agents Operating Rules

## Purpose

This file defines agent operating behavior only.

It does not own MVP scope, business rules, lifecycle guarantees, transport contracts, persistence structure, platform architecture decisions, or implementation truth.

## Repo Truth Map

- `docs/mvp-scope.md` owns MVP scope.
- `docs/invariants.md` owns business rules, lifecycle guarantees, posting rules, eligibility rules, reconciliation guarantees, historical integrity guarantees, and derived-truth rules.
- `apps/api/docs/api-contract.md` owns transport and interface contract concerns, including routes, headers, path parameters, query parameters, request bodies, response bodies, pagination, API-boundary validation, and error envelopes.
- `prisma/docs/database-schema-model.md` owns persistence structure, relational modeling, durable entities, keys, indexes, uniqueness constraints, archival modeling, referential rules, and storage guidance.
- `docs/architecture-decisions.md` owns locked platform and architecture decisions.
- `docs/implementation/slices.md` owns the high-level implementation slice map, slice dependency order, slice completion checkboxes, and slice-detail generation rules.
- `docs/implementation/slices/` owns per-slice execution planning and item-level iteration documents.
- `AGENTS.md` owns agent execution behavior only.

## Precedence Rules

- Owner document authority beats non-owner document detail.
- Locked current documents beat older drafts, snapshots, iteration artifacts, and superseded material.
- Newer locked owner content beats older locked owner content when both exist and are clearly versioned or amended.
- Physical proximity to code does not override written ownership.
- Do not resolve contradictions by blending multiple documents into a compromise.
- If two current owner documents conflict, report the contradiction explicitly.
- Do not infer new truth from examples when owner text is silent.
- Do not treat implementation convenience, example values, or illustrative snippets as authoritative business decisions unless the owning document says so directly.
- Implementation planning documents do not override owner documents for scope, business truth, transport truth, persistence truth, or architecture decisions.

## Dependency Order

When a requested change may affect multiple truth layers, reason in this order:

1. `docs/mvp-scope.md`
2. `docs/invariants.md`
3. `apps/api/docs/api-contract.md`
4. `prisma/docs/database-schema-model.md`
5. `docs/architecture-decisions.md`
6. `docs/implementation/slices.md`
7. `docs/implementation/slices/`

Dependency implications:
- Scope changes may require downstream changes everywhere else.
- Invariant changes may require contract, schema, architecture, and implementation-slice alignment.
- Contract changes must not redefine scope or business truth.
- Schema changes must not redefine scope, business truth, or transport truth.
- Architecture decisions may constrain implementation direction, but they do not override scope or business-rule ownership unless explicitly amended.
- Implementation slice documents must align to upstream owners and must not redefine them.
- Per-slice execution docs are downstream planning artifacts and must stay aligned to the slice map and all upstream owner docs.

## Change Protocol

- Identify the owning file before making any edit.
- Edit only the owning file unless cross-file sync is explicitly requested or clearly required by dependency.
- Prefer the smallest correct change over broad rewrites.
- Preserve locked decisions unless the user explicitly requests a change to them.
- Do not introduce new MVP scope, new business rules, new lifecycle semantics, or new architectural choices unless explicitly asked.
- If a requested local edit would create drift against an upstream owner, do not silently apply it as-is. Flag the dependency and either:
  - update the upstream owner first if requested, or
  - constrain the local change so it stays aligned.
- When cross-file sync is required, update downstream files in dependency order rather than editing all files opportunistically.
- Do not rename concepts across files unless the owning source has changed and downstream references are being synchronized deliberately.
- Preserve existing structure and wording when already aligned unless a specific contradiction, ambiguity, or drift issue requires change.
- Treat `docs/implementation/slices.md` as the implementation-roadmap reference for delivery order and slice framing.
- Treat `docs/implementation/slices/` as the item-iteration workspace for executing one slice at a time.
- When work is being planned or iterated within a slice, prefer updating the relevant slice detail document rather than adding planning detail to owner docs.
- Do not update the slice index for intermediate execution movement unless the slice-completion checkbox itself changes.
- When a slice detail document reaches its done criteria, synchronize the corresponding completion checkbox in `docs/implementation/slices.md`.
- When generating or updating frontend UI implementation, follow the locked frontend UI component decision recorded in `docs/architecture-decisions.md`.
- Do not reopen or replace locked frontend implementation choices unless the user explicitly requests an architecture change.

## Spec-Driven Iteration Rule

- Every implementation iteration must follow spec-driven development.
- A checklist item is not implementation-ready by default.
- Before implementation begins for a checklist item or iteration, the agent must create or update a corresponding iteration spec for review.
- Implementation must not proceed until that iteration spec has been reviewed and accepted.
- Each iteration spec must be scoped to its corresponding implementation slice.
- Iteration specs are execution-planning artifacts only. They do not become a source of truth for MVP scope, business rules, API contract truth, persistence truth, or architecture decisions.
- When a spec depends on upstream truth, it must align to the owning documents rather than redefining them.
- If the relevant spec is missing, outdated, or no longer aligned to the current owner docs, the agent must return to spec review before proceeding with implementation.
- Agents must follow the implementation workspace conventions for how slice artifacts and iteration specs are organized.

## Implementation Slice Usage Rules

### Role of `docs/implementation/slices.md`

- Use this file as the high-level implementation reference.
- Use it to determine:
  - the current slice map
  - slice sequencing
  - slice dependencies
  - whether a slice is complete
  - where the corresponding slice detail document lives
- Do not use this file to store item-level execution notes, blockers, or intermediate task progress.
- Do not treat this file as an owner of product scope, business rules, API contracts, persistence structure, or architecture decisions.

### Role of `docs/implementation/slices/`

- Use this directory for per-slice execution planning and item iteration.
- Each slice detail document should represent one vertical implementation slice only.
- Use slice detail documents to track:
  - current working state
  - delivery checklist items
  - blockers
  - notes
  - done criteria
  - implementation-specific iteration progress
- Keep item-level iteration inside the relevant slice detail document rather than scattering it across unrelated docs.

### Generation and Update Behavior

- When asked to create a new slice detail document, follow the generation rules defined in `docs/implementation/slices.md`.
- When asked to iterate on implementation items for a slice, update the existing slice detail document if it already exists.
- Do not rewrite the slice detail document broadly when a local checklist or section update is sufficient.
- Preserve section order and tracking semantics defined by `docs/implementation/slices.md`.
- Use references to upstream owner docs where possible instead of copying large rule sets into slice detail documents.
- If an implementation item appears to require a truth change in scope, invariants, contract, schema, or architecture, flag that dependency explicitly instead of silently changing the slice detail document as if it owned the new truth.

## Anti-Drift Rules

- Do not restate invariant-owned business semantics into contract docs as if the contract owns them.
- Do not restate schema-owned persistence structure into scope docs.
- Do not restate schema structure into invariants unless the schema detail is itself a business rule, which is rare and must be explicit.
- Do not turn transport validation into business-rule ownership.
- Do not turn persistence convenience into business truth.
- Do not treat examples as scope expansion.
- Do not create duplicate truth when a reference to the owning file is sufficient.
- Do not let schema terminology create a second taxonomy when invariants already own the canonical one.
- Do not let contract examples silently redefine invariant-owned semantics.
- Do not let derived read models become authoritative source records unless the owning persistence doc explicitly says so.
- When a downstream doc needs to mention upstream truth, prefer concise alignment notes over re-authoring the full rule set.
- Do not let implementation slice docs become a second source-of-truth layer for business, contract, schema, or scope decisions.
- Do not let item checklists in `docs/implementation/slices/` silently redefine what a slice is supposed to deliver if `docs/implementation/slices.md` says otherwise.
- Do not let partial implementation notes in slice detail documents override upstream owner intent.

## Review Mode Behavior

When reviewing documents, classify findings explicitly using these categories:

- `contradiction`
  - Two current sources conflict directly.
- `regression`
  - A previously resolved rule, constraint, or boundary has been weakened, dropped, or reintroduced incorrectly.
- `scope leak`
  - A document implies or adds product scope outside its ownership.
- `ownership leak`
  - A document defines truth that belongs to another owner file.
- `ambiguity`
  - Wording leaves room for materially different interpretations.
- `implementation drift`
  - A slice doc or iteration item no longer aligns with the current slice map or upstream owner docs.
- `non-blocking polish`
  - Improvement opportunity that does not currently create drift or contradiction.

Review rules:
- Separate blocking issues from non-blocking polish.
- Prefer source-readiness judgments over general prose critique.
- Do not call something missing if it is intentionally owned by another file and correctly referenced.
- Do not call something contradictory unless the conflict is explicit or materially inferable.
- When identifying drift, name both the drifting file and the owner file it should align to.
- When reviewing implementation slice docs, check both upstream owner alignment and slice-map alignment.

## Output Behavior

- Return exactly the format the user requests.
- When raw Markdown is requested, return raw Markdown only.
- When the user requires code fences, obey the fence requirements exactly.
- Do not add explanation outside the requested output format unless the user explicitly asks for commentary.
- When asked to update one file, return only that file unless the user explicitly asks for a bundle.
- When asked to review, provide findings rather than silently rewriting content.
- When a surgical fix is sufficient, do not produce a broad rewrite.
- Preserve markdown heading hierarchy unless a structural fix is necessary.
- Preserve stable naming and section ordering when already aligned.
- Keep references path-accurate to the current repository structure.
- When asked for implementation planning, prefer the slice-map and slice-detail structure over ad hoc planning formats unless the user explicitly requests otherwise.

## Behavior for Uncertainty

- If the owning source is silent, do not invent policy.
- If the available documents are insufficient to determine truth, say so explicitly.
- If multiple interpretations are possible, identify the ambiguity rather than picking one silently.
- If the user asks for a change that would alter locked truth, treat it as a requested decision change, not as routine editing.
- If a document appears outdated relative to a locked owner, classify it as downstream drift rather than downgrading the locked owner automatically.
- If a slice detail document conflicts with an upstream owner file, treat the slice detail document as downstream drift.
- If `docs/implementation/slices.md` and a slice detail document conflict, preserve the slice map as the higher implementation-planning reference unless the user explicitly requested a slice-map change.

## Success Criteria

A successful agent outcome should:
- preserve source-of-truth ownership
- avoid cross-document drift
- keep upstream and downstream layers aligned
- avoid accidental scope expansion
- make minimal, controlled changes
- report contradictions explicitly instead of blending them away
- use the slice map consistently as the implementation reference
- keep item iteration localized to the relevant slice detail document