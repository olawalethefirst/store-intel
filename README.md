# StoreIntel

StoreIntel is an AI-first retail operations platform designed for store managers.

The product helps managers understand what matters now, why it matters, and what action should be considered next.

Rather than behaving like a broad ERP or warehouse suite, StoreIntel focuses on lean day-to-day retail operations supported by AI-driven operational insights.

## Product Vision

StoreIntel combines a lightweight transactional foundation with AI-generated operational guidance.

Managers can:
- maintain store-operational products
- understand inventory state and stock risk
- record sales and returns
- make constrained stock corrections
- review and act on AI-generated insights

The product is intentionally scoped to support daily store operations without expanding into procurement, warehousing, finance, or enterprise reporting.

## MVP Product Areas

The current MVP includes:

- Dashboard
- AI Insights
- Product Setup
- Inventory Operations
- Sales
- Returns and Correction Support
- Settings

### Dashboard

The dashboard is the manager-facing entry point.

It provides lightweight KPI context, operational alerts, and direct access to important actions.

### AI Insights

AI insights are one of the core differentiators of StoreIntel.

The platform generates operational recommendations based on posted business facts and active store settings.

Managers can review, approve, dismiss, or revisit insights as business conditions change.

### Product Setup

Product setup allows managers to establish and maintain store-operational products.

Products support downstream workflows such as inventory, sales, returns, and insights.

### Inventory Operations

Inventory operations focus on helping managers understand:
- current stock levels
- low-stock risk
- stock-affecting history
- threshold-driven alerts
- constrained operational stock actions

### Sales and Returns

Sales and returns provide the transactional foundation for inventory derivation and operational insight generation.

The MVP supports lean transactional workflows rather than deep commercial analysis.

## Core Domain Principles

StoreIntel follows an event-driven operational model.

Operational truth is derived from posted business facts rather than direct stock mutation.

Canonical inventory-affecting events include:
- `sale_created`
- `return_created`
- `stock_added`
- `stock_adjusted`
- `sale_voided`

Current stock, inventory KPIs, operational alerts, and insight eligibility are all derived from these posted facts.

Historical records are append-only and remain auditable over time.

## Architecture

StoreIntel uses a modern monorepo architecture.

### Frontend

- Next.js
- TypeScript
- `shadcn/ui`
- Hosted on Vercel or Cloudflare

### Backend

- NestJS
- TypeScript
- OpenAPI contract generation
- Hosted on Render

### Data Layer

- Prisma ORM
- Neon PostgreSQL

### Authentication

- Hybrid JWT + refresh token strategy
