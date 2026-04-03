# StoreIntel Database Schema Model

This document owns StoreIntel persistence and data modeling concerns only.

It defines durable entities, relational structure, keys, indexes, uniqueness constraints, archival modeling, audit persistence, idempotency persistence, and recommended referential rules.

Transport, route surface, envelope shapes, headers, and request or response contracts are owned by `apps/api/docs/api-contract.md`.

Business rules, lifecycle guarantees, posting eligibility, reconciliation truth, and state transition semantics are owned by `docs/invariants.md`.

## Modeling Principles

- Persistence structure should separate transport-facing shape from durable storage shape.
- Store scope is the primary relational boundary for operational data.
- Historical business facts should be preserved through append-only event records and child line-item records rather than mutable summary-only storage.
- Product identity should remain split between:
  - a global catalog product record
  - a store-scoped operational product record
- Inventory derivation should be supported from durable posted business records rather than direct stock-only mutation fields.
- Soft deletion or archival should be preferred over destructive deletion for entities that can be referenced by historical facts.
- Parent-child business groupings should be modeled explicitly:
  - sales and sale line items
  - returns and return line items
  - inventory adjustments and inventory adjustment line items
- Auditability should be supported with durable actor, entity, and event references.
- Idempotency should be supported with persistent request-deduplication records scoped to the relevant business boundary.
- Cached or denormalized totals may be stored for performance, but authoritative truth must remain reproducible from durable source records as defined in `docs/invariants.md`.
- The `/v1/stores/{storeId}/products/{storeProductId}/stock-events` interface defined in `apps/api/docs/api-contract.md` is supported by a derived read model rather than an authoritative source table.
- This read model should be assembled from durable posted source rows, including:
  - `sale_line_items` together with their parent `sales`
  - `return_line_items` together with their parent `returns`
  - `inventory_adjustment_line_items` together with their parent `inventory_adjustments`
- The derived stock-events read model may be implemented as a database view, materialized view, or application-layer projection.
- Event typing in that derived read model must remain semantically aligned to the canonical posted fact names owned by `docs/invariants.md`.
- The derived stock-events read model is non-authoritative and must remain reproducible from the underlying durable source records.
- Fields such as stock-event `id` and `sourceId` in the derived read model should be deterministically projected from the underlying durable source records, using the source business identifiers exposed by the API contract where applicable.

## Core Tables

### `stores`

- Purpose
  - Root operational scope for all store-bound data.
- Recommended fields
  - `id`
  - `name`
  - `default_currency_code`
  - `timezone`
  - `is_active`
  - `archived_at`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
- Relationships
  - one-to-one with `store_settings`
  - one-to-many with `store_products`
  - one-to-many with `sales`
  - one-to-many with `returns`
  - one-to-many with `inventory_adjustments`
  - one-to-many with `insights`
  - one-to-many with `audit_logs`
  - one-to-many with `idempotency_keys`
- Indexes
  - index on `is_active`
  - index on `archived_at`

### `users`

- Purpose
  - Durable identity for authenticated actors.
- Recommended fields
  - `id`
  - `email`
  - `password_hash`
  - `first_name`
  - `last_name`
  - `is_active`
  - `archived_at`
  - `last_login_at`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `email`
- Relationships
  - one-to-many with `refresh_tokens`
  - one-to-many with `audit_logs`
  - one-to-many with `insight_decisions`
  - one-to-many with `sales` through `created_by_user_id`
  - one-to-many with `sales` through `voided_by_user_id`
  - one-to-many with `returns` through `created_by_user_id`
  - one-to-many with `inventory_adjustments` through `created_by_user_id`
- Indexes
  - unique index on `email`
  - index on `is_active`

### `store_user_memberships`

- Purpose
  - Durable mapping of which users can access which stores.
- Recommended fields
  - `id`
  - `store_id`
  - `user_id`
  - `created_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id, user_id`
- Relationships
  - many-to-one to `stores`
  - many-to-one to `users`
- Indexes
  - unique index on `store_id, user_id`
  - index on `user_id, store_id`

### `refresh_tokens`

- Purpose
  - Persistent record of refresh-token issuance, rotation, expiry, and revocation.
- Recommended fields
  - `id`
  - `user_id`
  - `token_hash`
  - `expires_at`
  - `revoked_at`
  - `replaced_by_token_id`
  - `last_used_at`
  - `created_at`
- Constraints
  - primary key on `id`
  - unique constraint on `token_hash`
- Relationships
  - many-to-one to `users`
  - optional self-reference through `replaced_by_token_id`
- Indexes
  - unique index on `token_hash`
  - index on `user_id, expires_at`
  - index on `revoked_at`

### `store_settings`

- Purpose
  - One-to-one operational settings record per store.
- Recommended fields
  - `id`
  - `store_id`
  - `reorder_threshold_default`
  - `velocity_duration_days`
  - `velocity_delta_percent_trigger`
  - `re_highlight_delta_percent`
  - `insight_cooldown_hours`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id`
- Relationships
  - one-to-one to `stores`
- Indexes
  - unique index on `store_id`

### `products`

- Purpose
  - Global catalog product identity layer.
- Recommended fields
  - `id`
  - `global_sku`
  - `name`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `global_sku`
- Relationships
  - one-to-many from `store_products`
- Indexes
  - unique index on `global_sku`
  - index on `name`

### `store_products`

- Purpose
  - Store-scoped operational product record linked to a global catalog product.
- Recommended fields
  - `id`
  - `store_id`
  - `product_id`
  - `unit_price_minor`
  - `currency_code`
  - `reorder_threshold_override`
  - `is_active`
  - `archived_at`
  - `current_stock_cached`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id, product_id`
- Relationships
  - many-to-one to `stores`
  - many-to-one to `products`
  - one-to-many from `sale_line_items`
  - one-to-many from `return_line_items`
  - one-to-many from `inventory_adjustment_line_items`
  - optional one-to-many from `insights`
- Indexes
  - unique index on `store_id, product_id`
  - index on `store_id, is_active`
  - index on `store_id, current_stock_cached`
- Storage notes
  - `current_stock_cached` is optional and non-authoritative.
  - Pricing snapshots required for historical truth should remain on posting tables rather than depending on this row alone.

### `sales`

- Purpose
  - Header table for sale transactions.
- Recommended fields
  - `id`
  - `store_id`
  - `transaction_id`
  - `occurred_at`
  - `is_voided`
  - `voided_at`
  - `voided_by_user_id`
  - `item_count_cached`
  - `units_sold_total_cached`
  - `amount_total_minor_cached`
  - `currency_code`
  - `has_return_cached`
  - `created_by_user_id`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id, transaction_id`
- Relationships
  - many-to-one to `stores`
  - optional many-to-one to `users` through `created_by_user_id`
  - optional many-to-one to `users` through `voided_by_user_id`
  - one-to-many from `sale_line_items`
  - one-to-many from `returns`
- Indexes
  - unique index on `store_id, transaction_id`
  - index on `store_id, occurred_at`
  - index on `store_id, is_voided`
  - index on `store_id, has_return_cached`

### `sale_line_items`

- Purpose
  - Item rows for sale transactions.
- Recommended fields
  - `id`
  - `sale_row_id`
  - `store_id`
  - `store_product_id`
  - `quantity`
  - `unit_price_minor`
  - `currency_code`
  - `line_amount_minor_cached`
  - `created_at`
- Constraints
  - primary key on `id`
  - unique constraint on `sale_row_id, store_product_id`
- Relationships
  - many-to-one to `sales`
  - many-to-one to `stores`
  - many-to-one to `store_products`
  - one-to-many from `return_line_items`
- Indexes
  - unique index on `sale_row_id, store_product_id`
  - index on `store_product_id`
  - index on `store_id, created_at`
- Storage notes
  - `unit_price_minor` is the posted price snapshot for the sale line.
  - `line_amount_minor_cached` is derived from stored quantity and unit price.
  - Sales are authoritative source records for `sale_created` and `sale_voided` derivation as defined in `docs/invariants.md`.

### `returns`

- Purpose
  - Header table for return transactions linked to original sales.
- Recommended fields
  - `id`
  - `store_id`
  - `return_id`
  - `sale_row_id`
  - `occurred_at`
  - `item_count_cached`
  - `units_returned_total_cached`
  - `amount_total_minor_cached`
  - `currency_code`
  - `created_by_user_id`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id, return_id`
- Relationships
  - many-to-one to `stores`
  - many-to-one to `sales`
  - optional many-to-one to `users` through `created_by_user_id`
  - one-to-many from `return_line_items`
- Indexes
  - unique index on `store_id, return_id`
  - index on `store_id, occurred_at`
  - index on `sale_row_id`

### `return_line_items`

- Purpose
  - Item rows for return transactions.
- Recommended fields
  - `id`
  - `return_row_id`
  - `store_id`
  - `sale_line_item_id`
  - `store_product_id`
  - `quantity`
  - `unit_price_minor`
  - `currency_code`
  - `line_amount_minor_cached`
  - `created_at`
- Constraints
  - primary key on `id`
  - unique constraint on `return_row_id, sale_line_item_id`
- Relationships
  - many-to-one to `returns`
  - many-to-one to `stores`
  - many-to-one to `sale_line_items`
  - many-to-one to `store_products`
- Indexes
  - unique index on `return_row_id, sale_line_item_id`
  - index on `sale_line_item_id`
  - index on `store_product_id`
  - index on `store_id, created_at`
- Storage notes
  - `unit_price_minor` stores the posted return price snapshot used for historical reconciliation.
  - Returns are authoritative source records for `return_created` derivation as defined in `docs/invariants.md`.

### `inventory_adjustments`

- Purpose
  - Header table for manual or operational stock correction events not modeled as sale or return.
- Recommended fields
  - `id`
  - `store_id`
  - `event_type`
  - `note`
  - `occurred_at`
  - `created_by_user_id`
  - `created_at`
- Constraints
  - primary key on `id`
- Relationships
  - many-to-one to `stores`
  - optional many-to-one to `users`
  - one-to-many from `inventory_adjustment_line_items`
- Indexes
  - index on `store_id, occurred_at`
  - index on `event_type`
- Storage notes
  - `event_type` stores canonical posted fact names owned by `docs/invariants.md`.
  - For current MVP adjustment routes, persisted values are expected to be `stock_added` or `stock_adjusted`.

### `inventory_adjustment_line_items`

- Purpose
  - Item rows for inventory adjustment events.
- Recommended fields
  - `id`
  - `inventory_adjustment_row_id`
  - `store_id`
  - `store_product_id`
  - `quantity_delta`
  - `unit_amount_minor`
  - `currency_code`
  - `created_at`
- Constraints
  - primary key on `id`
  - unique constraint on `inventory_adjustment_row_id, store_product_id`
- Relationships
  - many-to-one to `inventory_adjustments`
  - many-to-one to `stores`
  - many-to-one to `store_products`
- Indexes
  - unique index on `inventory_adjustment_row_id, store_product_id`
  - index on `store_product_id`
  - index on `store_id, created_at`
- Storage notes
  - `quantity_delta` should preserve signed direction at the durable row level.
  - Inventory adjustments plus their line items are authoritative source records for stock change derivation outside sale, return, and void posting flows.

### `insights`

- Purpose
  - Store-scoped insight record for AI-generated operational findings.
- Recommended fields
  - `id`
  - `store_id`
  - `store_product_id`
  - `type`
  - `status`
  - `title`
  - `summary`
  - `confidence`
  - `impact_score`
  - `action_kind`
  - `action_payload`
  - `source_fingerprint`
  - `expired_at`
  - `expiry_reason`
  - `created_at`
  - `updated_at`
- Constraints
  - primary key on `id`
- Relationships
  - many-to-one to `stores`
  - optional many-to-one to `store_products`
  - one-to-many from `insight_evidence`
  - one-to-many from `insight_decisions`
- Indexes
  - index on `store_id, status, created_at`
  - index on `store_product_id`
  - index on `source_fingerprint`
- Storage notes
  - `action_payload` is appropriate for `jsonb`.
  - API-facing lifecycle fields are reflected in `apps/api/docs/api-contract.md`.
  - Lifecycle business semantics and state guarantees are owned by `docs/invariants.md`.

### `insight_evidence`

- Purpose
  - Structured evidence rows attached to an insight.
- Recommended fields
  - `id`
  - `insight_id`
  - `store_id`
  - `store_product_id`
  - `kind`
  - `payload`
  - `created_at`
- Constraints
  - primary key on `id`
- Relationships
  - many-to-one to `insights`
  - many-to-one to `stores`
  - optional many-to-one to `store_products`
- Indexes
  - index on `insight_id`
  - index on `store_product_id`
- Storage notes
  - `payload` is appropriate for `jsonb`.

### `insight_decisions`

- Purpose
  - Durable moderation history for insight approval and dismissal actions.
- Recommended fields
  - `id`
  - `insight_id`
  - `decision`
  - `reason`
  - `decided_by_user_id`
  - `created_at`
- Constraints
  - primary key on `id`
- Relationships
  - many-to-one to `insights`
  - many-to-one to `users`
- Indexes
  - index on `insight_id, created_at`
  - index on `decided_by_user_id`
- Storage notes
  - Human decision history belongs here; lifecycle policy remains owned by `docs/invariants.md`.

### `audit_logs`

- Purpose
  - Durable audit and traceability support structure for system-relevant and user-attributable actions.
- Recommended fields
  - `id`
  - `store_id`
  - `actor_user_id`
  - `action`
  - `entity_type`
  - `entity_id`
  - `summary`
  - `metadata`
  - `occurred_at`
  - `created_at`
- Constraints
  - primary key on `id`
- Relationships
  - many-to-one to `stores`
  - optional many-to-one to `users`
- Indexes
  - index on `store_id, occurred_at`
  - index on `entity_type, entity_id`
  - index on `actor_user_id`
- Storage notes
  - `metadata` is appropriate for `jsonb`.
  - Inclusion of this table supports durable storage-layer auditability and traceability only.
  - Inclusion of this table alone does not define a public audit-log API surface or a distinct user-facing MVP audit-log feature; public interface ownership belongs to `apps/api/docs/api-contract.md`, and product or business behavior ownership belongs to `docs/invariants.md` and `docs/mvp-scope.md` where applicable.

### `idempotency_keys`

- Purpose
  - Persistent deduplication record for idempotent write operations.
- Recommended fields
  - `id`
  - `store_id`
  - `route_group`
  - `idempotency_key`
  - `request_hash`
  - `status`
  - `resource_type`
  - `resource_id`
  - `response_snapshot`
  - `created_at`
  - `completed_at`
  - `expires_at`
- Constraints
  - primary key on `id`
  - unique constraint on `store_id, route_group, idempotency_key`
- Relationships
  - many-to-one to `stores`
- Indexes
  - unique index on `store_id, route_group, idempotency_key`
  - index on `expires_at`
  - index on `resource_type, resource_id`
- Storage notes
  - `response_snapshot` is appropriate for `jsonb`.
  - Interface semantics for idempotency are owned by `apps/api/docs/api-contract.md`.

## Recommended Type Guidance

- Identifier columns
  - Prefer `uuid` primary keys for internal row identity.
  - Preserve API-facing opaque identifiers as stable durable columns when the business flow already relies on them, such as `transaction_id`, `return_id`, and durable insight or audit identifiers when applicable.
- Monetary values
  - Prefer `bigint` minor-unit columns such as `unit_price_minor` and `amount_total_minor_cached`.
  - Store `currency_code` separately as fixed-length text.
- Quantities
  - Use `integer` for counts and quantities.
- Signed quantities
  - Use `integer` signed quantity columns such as `quantity_delta` where directional change is persisted directly.
- Timestamps
  - Use `timestamptz` for all durable timestamps.
- Status or kind fields
  - Prefer constrained text columns or database enums only where the value set is operationally stable.
  - The persistence layer should not become the ownership source for transport enums defined in `apps/api/docs/api-contract.md`.
- Flexible metadata
  - Use `jsonb` for evidence payloads, audit metadata, action payloads, and idempotency response snapshots where structure is intentionally semi-flexible.
- Text normalization
  - Use normalized comparison or dedicated derived columns only where uniqueness or lookup performance requires it.

## Recommended Referential Rules

- Prefer `ON DELETE RESTRICT` for historical master records referenced by posted facts, including:
  - `stores`
  - `users`
  - `products`
  - `store_products`
  - `sales`
  - `returns`
  - `inventory_adjustments`
  - `insights`
- Prefer archival fields such as `is_active` and `archived_at` instead of hard deletes for historical entities.
- Allow `ON DELETE SET NULL` only for optional contextual relationships where historical fact rows remain valid without the optional association.
- Use `ON DELETE CASCADE` only for tightly dependent child tables whose parent is never expected to be deleted in normal business operation, such as:
  - `sale_line_items` from `sales`
  - `return_line_items` from `returns`
  - `inventory_adjustment_line_items` from `inventory_adjustments`
  - `insight_evidence` from `insights`
  - `insight_decisions` from `insights`
- Keep durable posted source rows independently queryable; do not rely on cascading deletion from parent facts as a business cleanup mechanism.
- Keep `refresh_tokens` and `idempotency_keys` eligible for cleanup by expiry-based maintenance policies rather than business-driven deletion.

## Derived and Cached Fields

- The following cached fields are appropriate where performance requires them, but they remain non-authoritative:
  - `store_products.current_stock_cached`
  - `sales.item_count_cached`
  - `sales.units_sold_total_cached`
  - `sales.amount_total_minor_cached`
  - `sales.has_return_cached`
  - `sale_line_items.line_amount_minor_cached`
  - `returns.item_count_cached`
  - `returns.units_returned_total_cached`
  - `returns.amount_total_minor_cached`
  - `return_line_items.line_amount_minor_cached`
- Cached fields must be reproducible from durable source rows.
- Reconciliation policy and business meaning of derived truth are owned by `docs/invariants.md`.
- If cached fields are used, they should be updated transactionally with their source postings or rebuildable from authoritative records.

## Minimal Relational Map

- `stores` -> `store_settings`
  - one-to-one
- `stores` -> `store_user_memberships` -> `users`
  - many-to-many through membership table
- `products` -> `store_products`
  - one-to-many
- `stores` -> `sales` -> `sale_line_items`
  - one-to-many -> one-to-many
- `sales` -> `returns` -> `return_line_items`
  - one-to-many -> one-to-many
- `sale_line_items` -> `return_line_items`
  - one-to-many
- `stores` -> `inventory_adjustments` -> `inventory_adjustment_line_items`
  - one-to-many -> one-to-many
- `stores` -> `insights` -> `insight_evidence`
  - one-to-many -> one-to-many
- `insights` -> `insight_decisions`
  - one-to-many
- `stores` -> `audit_logs`
  - one-to-many
- `stores` -> `idempotency_keys`
  - one-to-many
- `users` -> `refresh_tokens`
  - one-to-many

## Explicit Non-Ownership

- This document does not define endpoint URLs, HTTP methods, request or response bodies, header requirements, path parameters, query parameters, pagination shapes, or error envelopes.
- This document does not define authentication transport or bearer-token interface behavior.
- This document does not define business truth, eligibility rules, posting rules, lifecycle guarantees, or state transition semantics.
- This document does not define reconciliation policy as business logic; it only defines persistence structures that can support reconciliation.
- lifecycle values exposed at the API boundary are reflected in `apps/api/docs/api-contract.md`.
- lifecycle business meaning and state semantics are owned by `docs/invariants.md`.