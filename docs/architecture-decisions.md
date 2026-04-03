# StoreIntel Architecture Decisions

Status: Current locked baseline  
Last updated: 2026-03-22

## Purpose
This file records the architectural decisions that are currently treated as locked so implementation can proceed without repeatedly reopening foundational choices. These decisions should remain stable unless a major project constraint forces an explicit revisit.

## ADR-001: Backend framework
Status: Accepted

Decision:
Use NestJS for the backend.

Why:
- Clear modular backend structure
- Strong fit for guarded APIs, DTO validation, and business-rule enforcement
- Better separation of concerns than keeping backend logic inside the frontend application 

## ADR-002: Frontend framework
Status: Accepted

Decision:
Use Next.js for the frontend.

Why:
- Structured React application framework
- Makes selective SSR easier later if needed
- Still fits the current likely posture of a client-rendered authenticated application
- Works well with a separated frontend and backend architecture 

Implementation note:
SSR is not currently a core MVP requirement. Prefer client-rendered authenticated flows by default and only introduce selective SSR when there is a concrete need. 

## ADR-003: Repository strategy
Status: Accepted

Decision:
Use a monorepo.

Why:
- Reduces drift between frontend and backend during active MVP iteration
- Supports shared contracts, shared enums, and shared tooling more cleanly
- Better fit for one product with one backend and one frontend evolving together 

## ADR-004: API contract strategy
Status: Accepted

Decision:
Use backend-first contract generation.

Source of truth:
NestJS backend.

Implementation direction:
- NestJS owns request and response contracts
- OpenAPI should be generated from backend DTOs and response models
- Frontend should consume generated API types or client artifacts 

Why:
- Prevents contract drift
- Keeps backend validation and runtime behavior aligned with documented contracts
- Fits a contract-driven product architecture 

## ADR-005: ORM
Status: Accepted

Decision:
Use Prisma.

Why:
- Strong TypeScript ergonomics
- Clear schema and migration workflow
- Good fit for Neon PostgreSQL and NestJS
- Best balance of speed and maintainability for MVP development 

## ADR-006: Database
Status: Accepted

Decision:
Use Neon PostgreSQL.

Why:
- Low-cost entry point for MVP deployment
- Good fit for PostgreSQL-backed transactional data
- Aligns with cost-sensitive deployment goals 

## ADR-007: Backend hosting
Status: Accepted

Decision:
Use Render for backend hosting.

Why:
- Practical low-cost deployment option for a NestJS service
- Simple enough for MVP hosting needs
- Keeps backend deployment separated and explicit 

## ADR-008: Frontend hosting
Status: Deferred choice within locked option set

Decision:
Frontend hosting remains between Vercel and Cloudflare.

Why:
- Both fit the Next.js frontend direction well
- Final selection should be made later based on actual frontend implementation and deployment needs 

Constraint:
Do not introduce a third default hosting direction unless the architecture is explicitly revisited.

## ADR-009: Authentication strategy
Status: Accepted

Decision:
Use hybrid JWT plus refresh token authentication.

Implementation direction:
- NestJS-managed authentication
- Short-lived access token
- Refresh token for session continuity
- Refresh token stored in a secure HttpOnly cookie
- Authorization enforced through RBAC and store-scoped guards 

Why:
- Fits separated frontend and backend architecture
- Provides more flexibility than pure session-only auth
- Better long-term path than access-token-only auth 

## ADR-010: Inventory architecture
Status: Accepted

Decision:
Use append-only posted source records with derived inventory truth, without requiring a separate authoritative inventory ledger table.

Implementation direction:
- Inventory-affecting operations persist durable source records in their domain tables:
  - sales and sale line items
  - returns and return line items
  - inventory adjustments and inventory adjustment line items
- Stock balances are derived from those posted source records rather than from direct stock mutation.
- Cached stock fields may exist for performance, but they remain non-authoritative and must be reproducible from durable source records.
- The `/stock-events` interface may be supported by a derived read model, such as a view, materialized view, or application-layer projection, rather than by a separate authoritative ledger table.

Why:
- Preserves auditability and append-only business history
- Keeps inventory truth deterministic and reproducible from posted facts
- Reduces persistence complexity compared with maintaining both source tables and a separate mandatory ledger table
- Still supports a unified stock-events read surface through derived projection when needed

## ADR-011: Product identity model
Status: Accepted

Decision:
Use a two-layer product model.

Implementation direction:
- `products` represents global SKU identity
- `store_products` represents store-specific operational identity
- Store-scoped APIs use `storeProductId`
- Catalog flows use `catalogProductId`

## ADR-012: Frontend UI component foundation
Status: Accepted

Decision:
Use `shadcn/ui` as the default frontend UI component foundation for the StoreIntel web app.

Why:
- Strong fit for the locked Next.js frontend direction
- Supports rapid MVP delivery for dashboard, form, table, dialog, and sheet-heavy interfaces
- Keeps component code local to the repo and easier to customize
- Reduces dependency on rigid black-box component abstractions

Constraint:
- `shadcn/ui` is a component foundation, not the StoreIntel product design system
- Product-specific UI patterns should still be implemented as local app components
- Do not introduce a second default component library unless this decision is explicitly revisited

## ADR-013: Frontend testing strategy
Status: Accepted

Decision:
Use `Vitest` as the default unit and component test runner for the StoreIntel web app.

Use `Playwright` as the default end-to-end test runner for the StoreIntel web app.

Why:
- Keeps frontend test tooling aligned with the locked Next.js direction
- Gives fast local feedback for component and unit-level behavior
- Provides browser-level coverage for critical authenticated flows and cross-surface integration behavior
- Separates fast isolated test execution from full user-journey validation

Constraint:
- `Vitest` is the default for frontend unit and component tests; do not introduce `Jest` as a parallel default runner unless this decision is explicitly revisited
- `Playwright` is the default for frontend end-to-end coverage; do not introduce a second default E2E runner unless this decision is explicitly revisited
- Test setup and command wiring remain implementation concerns and must follow the implementation slice and iteration-spec workflow before code changes begin

## Deferred decisions
These remain intentionally deferred:
- final frontend hosting choice: Vercel vs Cloudflare
- object storage strategy
- background job and queue strategy
- caching layer
- observability stack beyond MVP basics
- production scaling topology 

## Change control rule
Any future deviation from the decisions above should be recorded explicitly as a new decision or amendment so the project context remains stable over time. 
