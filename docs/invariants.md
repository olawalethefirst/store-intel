# StoreIntel Invariants

## Purpose

This document owns StoreIntel business rules and lifecycle guarantees only.

It defines domain truth, posting rules, eligibility rules, idempotent business semantics, reconciliation guarantees, state transition guarantees, cross-entity consistency rules, historical integrity guarantees, and derived-truth rules.

Transport, route surface, parameter rules, request and response bodies, pagination semantics, and error envelopes are owned by `apps/api/docs/api-contract.md`.

Persistence structure, relational modeling, table design, and storage constraints are owned by `prisma/docs/database-schema-model.md`.

Current MVP product scope is owned by `docs/mvp-scope.md`.

## Core Domain Model

- StoreIntel is an event-driven retail operations system whose operational truth is derived from posted business facts rather than direct stock mutation.
- A store is the operational boundary for products, inventory activity, sales, returns, settings, and insights.
- Inventory truth is append-only and derived from posted facts.
- Product identity follows the locked two-layer model:
  - global SKU identity at the catalog level
  - store-specific operational identity at the store level
- Derived operational views may change as new facts are posted, but previously posted business facts remain part of the historical record.

## Posting Rules

### Inventory-affecting posted facts

- The canonical business fact names for inventory-affecting posted facts are exactly:
  - `sale_created`
  - `return_created`
  - `stock_added`
  - `stock_adjusted`
  - `sale_voided`
- These explicit posted fact names are the canonical business truth used for posting, reconciliation, derived-state computation, and lifecycle interpretation.
- Generic labels such as "sale", "return", "stock increase", "stock decrease", or "void" are descriptive language only and are not canonical posted fact names in StoreIntel business truth.
- Inventory state must always be derived from aggregation of posted facts, not from direct stock mutation.
- Corrections to inventory truth must be represented by new posted facts, not by mutating prior posted facts.

### Sales, returns, and void posting rules

- A sale is represented as posted sale facts grouped by `transactionId`.
- A return is represented as posted return facts grouped by `returnId`.
- Every return must reference the original sale transaction it is reversing in part or in whole.
- A void is represented as a posted `sale_voided` fact tied to the original sale transaction.
- Posted facts must preserve the business linkage required to reconstruct sale, return, and void relationships.

## Eligibility Rules

### Returns

- A return is eligible only when it references an existing original sale transaction.
- A return cannot be processed for a voided transaction.
- Each return line must use the original sale line price for that SKU.

### Voids

- A transaction can be voided only once.
- If any return exists for a transaction, that transaction is no longer eligible to be voided.
- Partial returns also block voiding of the original transaction.

### Product activity

- Store-scoped operational activity may only be posted against products that belong to the store.
- Sales and stock adjustments may only be posted against products that belong to the store and are active.
- Product identity must remain consistent with the locked two-layer product model and SKU identity rules.

## Idempotent Business Semantics

- Business acceptance is based on business identity, not on repeated transport attempts.
- A sale transaction identity may be accepted at most once per store.
- A return identity may be accepted at most once per store.
- A void outcome may be accepted at most once for a given transaction.
- Replays or duplicates must not create extra business facts for the same accepted business operation.

## Currency and Monetary Invariants

- Store-scoped posted transactional records must use the store's configured currency.
- Monetary comparisons, totals, and derived commercial values within a store boundary must remain currency-consistent with that store's configured currency.

## Settings

- Operational settings are business configuration, not advisory hints.
- Active settings participate in business interpretation of derived operational truth and insight behavior.
- Threshold interpretation must remain deterministic for the same posted facts and the same active settings.
- Timezone is presentation configuration, not a business-computation input.
- Aggregation windows, rollups, cooldown evaluation, and insight interpretation must use a single canonical time basis.
- Store timezone may affect display, reporting labels, and user-facing date rendering only.
- `reorderThresholdDefault` defines the default stock threshold used for low-stock evaluation when a more specific product-level threshold is not set.
- `reorderThresholdDefault` must be greater than or equal to `0`.
- `velocityDurationDays` defines the business comparison window used for velocity-based insight evaluation.
- `velocityDurationDays` must be greater than or equal to `1` and less than or equal to `90`.
- `velocityDeltaPercentTrigger` defines the minimum percentage change required for velocity-based insight eligibility.
- `velocityDeltaPercentTrigger` must be greater than or equal to `1`.
- `reHighlightDeltaPercent` defines the minimum material percentage change required before a previously dismissed insight is eligible to be highlighted again.
- `reHighlightDeltaPercent` must be greater than or equal to `1`.
- `insightCooldownHours` defines the minimum cooldown period that must elapse before a previously dismissed insight becomes eligible for resurfacing.
- `insightCooldownHours` must be greater than or equal to `1`.

## Insight Lifecycle Guarantees

- Insight statuses are:
  - `open`
  - `approved`
  - `dismissed`
  - `expired`
- Insight expiry reasons are:
  - `state_changed`
  - `action_executed`
  - `source_event_voided`
  - `manual_invalidation`
- A previously dismissed insight becomes eligible for resurfacing when either cooldown eligibility is satisfied or `reHighlightDeltaPercent` eligibility is satisfied.
- Either cooldown eligibility or `reHighlightDeltaPercent` eligibility is sufficient for resurfacing eligibility.
- Resurfacing creates a new insight record rather than mutating or reusing the old insight record.
- Insight lifecycle outcomes must remain explainable from the combination of posted facts, derived metrics, and active settings.

## State Transition Rules

- A newly generated insight begins in the `open` state.
- An `open` insight may transition to `approved`, `dismissed`, or `expired`.
- Approval and dismissal are moderation outcomes on the current open record only.
- Expiry does not rewrite prior moderation outcomes.
- Resurfacing after eligibility is satisfied creates a distinct new insight lifecycle instance.

## Reconciliation Guarantees

- Current stock, inventory status, and inventory-related derived values must be reproducible from posted facts.
- Sales and returns aggregates must be reproducible from posted sale, return, and void relationships.
- Insight inputs that depend on operational metrics must be reproducible from the same posted facts and active settings.
- Reconciliation must not require mutation of historical posted facts to achieve the correct present state.

## Cross-Entity Consistency Rules

- A return must remain consistent with its referenced sale.
- A void must remain consistent with the transaction it voids.
- Product identity must remain consistent across catalog-level SKU identity and store-level operational identity.
- Store-level operational truth must not cross store boundaries.
- Monetary records within a store must remain consistent with the store's configured currency.

## Historical Integrity Guarantees

- Posted business facts are append-only historical records.
- Historical sales, returns, voids, and insight outcomes must remain auditable through preserved linkage and timestamps.
- Later business outcomes may supersede operational relevance, but they do not erase the existence of previously posted facts.
- Historical reconstruction must preserve what happened, in what business order, and under which configuration context.

## Derived-Truth Rules

- Current stock is a derived truth, not a directly authored source-of-truth field.
- Inventory KPIs and operational alerts are derived truth computed from posted facts and active thresholds.
- Insight eligibility and resurfacing are derived truth based on business history plus active settings.
- Read models may be optimized for consumption, but they must remain semantically faithful to the underlying business facts.

## Business-Level Out-of-Scope Boundaries

- This document does not define routes, HTTP methods, headers, path parameters, query parameters, request bodies, response bodies, pagination contracts, or error envelope shapes.
- This document does not define table layouts, column definitions, relational schema structure, indexes, or migration design.
- This document does not define MVP feature scope beyond the business rules needed to preserve current domain truth.