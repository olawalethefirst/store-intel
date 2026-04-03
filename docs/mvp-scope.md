# StoreIntel MVP Scope

## Purpose

This document defines the StoreIntel MVP product scope only.

It describes the intended manager-facing product areas, the lean operational workflows included in MVP, and the boundaries that keep the first release focused.

Business rules, lifecycle guarantees, and derived-truth rules are owned by `docs/invariants.md`.

Routes, payloads, validation, transport semantics, and error shapes are owned by `apps/api/docs/api-contract.md`.

Persistence structure and relational modeling are owned by `prisma/docs/database-schema-model.md`.

## Product Positioning

StoreIntel MVP is an AI-first retail operations product for store managers.

The MVP is intentionally scoped as an operational analyst layered on top of a lean transactional foundation.

The core product promise is that when a manager opens StoreIntel, the system helps them understand what matters now, why it matters, and what action should be considered next.

The MVP prioritizes:
- AI-driven operational guidance
- lean manager workflows
- structured operational visibility
- constrained transactional actions that keep the system usable and trustworthy

The MVP does not position itself as a full retail ERP, a procurement platform, or an analytics-heavy reporting suite.

## Manager Workflow Focus

The MVP supports a focused manager workflow centered on:
- understanding current operational risk
- maintaining store-operational products
- reading inventory state and stock risk
- recording core transactional activity
- handling constrained corrective actions
- reviewing and acting on AI-generated operational insights

This workflow remains intentionally lean. The MVP is designed to help a manager operate the store day to day, not to provide every back-office capability.

## In-Scope MVP Product Areas

### Dashboard

The dashboard is the AI-first entry point for manager attention.

It provides a concise operational view anchored around what needs review now, with lightweight KPI context and direct paths into the most relevant operational actions.

The dashboard is not intended to become a broad analytics destination.

### AI Insights

AI insights are a primary MVP product area.

The MVP includes an insight feed and detail experience that helps managers review operational risks, anomalies, and opportunities with enough supporting context to understand why an item matters and what action is being recommended.

Human review remains central to the experience.

### Product Setup

Product setup is a distinct MVP area focused on establishing and maintaining store-operational products.

Its role in MVP is to ensure the store has usable operational product records that can participate in inventory, sales, returns, and insight workflows.

Product setup is about product establishment and maintenance. It is not the inventory operating surface.

### Inventory Operations

Inventory is a distinct manager-facing operational product area in MVP.

It is not included only as a thin extension of product setup, and it is not limited to product maintenance concerns.

Its purpose is to help a manager understand present stock state and stock risk well enough to make operational decisions inside the lean MVP workflow.

MVP inventory operations include:
- current stock understanding
- low-stock and threshold understanding
- traceable stock-affecting history
- lightweight supporting context needed to understand stock risk
- constrained stock actions that support day-to-day store operation

Inventory detail in MVP is intentionally lean but operationally meaningful. It is sufficient for manager decision-making without expanding into a forecasting workbench, procurement system, warehouse suite, or broad reporting product.

### Sales

Sales are in scope as a lean transactional workflow.

The MVP includes recording sales and reviewing sales history as part of the operational foundation that supports inventory state and AI-driven operational understanding.

Sales scope remains focused on operational usefulness rather than deep commercial analysis.

### Returns and Correction Support

The MVP includes constrained correction support so managers can address limited operational correction needs without expanding the product into a broader finance or audit system.

This support is intentionally narrow and exists to keep the transactional foundation operationally usable.

### Settings

Settings are in scope only to the extent needed to support store-level operational behavior and the AI-first manager workflow.

This includes the minimum configuration surface required for store operation and operational sensitivity tuning within the MVP.

## Scope Boundaries

The following interpretations are explicitly out of scope for MVP:
- a broad analytics and reporting suite
- a procurement or purchasing system
- a forecasting workbench
- a warehouse management product
- a large back-office administration surface
- a product experience centered on raw dashboards over AI-guided operations

The MVP remains focused on a lean manager workflow where AI guidance sits on top of essential operational product areas.

## Scope Relationship Notes

Product setup and inventory operations are related but distinct MVP areas.

Product setup exists so store-operational products can be established and maintained.

Inventory operations exist so managers can read stock state, understand stock risk, review stock-affecting history, and take constrained operational action.

This distinction is intentional and part of the MVP product definition.

## MVP Discipline

The StoreIntel MVP should remain:
- AI-first
- operational
- lean
- manager-centered
- decision-support oriented

Any later expansion beyond this should be treated as a separate scope decision rather than being implied into this MVP document.