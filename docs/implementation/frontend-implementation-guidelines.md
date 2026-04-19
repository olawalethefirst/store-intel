# Frontend Implementation Guidelines

## Purpose

This document defines frontend implementation guidelines for StoreIntel.

It guides repeatable frontend implementation behavior across slices and iterations.

It does not own MVP scope, business rules, API contracts, persistence structure, platform architecture decisions, or implementation slice sequencing.

When this document conflicts with an upstream owner document, the upstream owner document takes precedence.

## Ownership Boundaries

This document guides:

- frontend API typing and API client boundaries
- frontend component organization
- UI composition patterns
- icon usage
- motion and animation usage
- form UX
- state UX
- accessibility expectations
- frontend testing expectations

This document does not define:

- product scope
- business rules
- API routes, payloads, validation rules, or error envelopes
- database schema or persistence behavior
- locked architecture decisions
- slice dependency order or slice completion status

Relevant owner documents remain:

- `docs/mvp-scope.md` for MVP scope
- `docs/invariants.md` for business rules and lifecycle guarantees
- `apps/api/docs/api-contract.md` for transport contracts
- `prisma/docs/database-schema-model.md` for persistence structure
- `docs/architecture-decisions.md` for locked architecture decisions
- `docs/implementation/slices.md` for slice sequencing and slice completion tracking
- `docs/implementation/code-review-guardrails.md` for implementation code review standards

## Architecture Alignment

Frontend implementation must align with the locked frontend decisions in `docs/architecture-decisions.md`.

Current locked decisions include:

- Use Next.js for the frontend.
- Prefer client-rendered authenticated flows by default unless there is a concrete need for selective SSR.
- Use backend-first contract generation.
- Frontend should consume generated API types or client artifacts from the NestJS backend.
- Use `shadcn/ui` as the default frontend UI component foundation.
- Use Vitest as the default frontend unit and component test runner.
- Use Playwright as the default frontend end-to-end test runner.

Do not introduce a second default frontend framework, UI component library, styling system, unit test runner, or end-to-end test runner unless the architecture decision is explicitly revisited.

## Frontend API Boundary

Frontend API calls should be centralized behind a small typed API boundary.

Preferred location:

- `apps/web/lib/api/`

The API boundary should own:

- API base URL resolution
- shared request headers
- JSON serialization and parsing
- cookie credential behavior where required
- bearer authorization header application
- contract response unwrapping
- safe API error normalization
- generated API type or client consumption

Feature components should not scatter raw `fetch` calls across the UI when a shared API helper exists or is warranted.

Frontend code must not redefine API contract truth. Routes, payloads, validation rules, response shapes, and error envelopes remain owned by `apps/api/docs/api-contract.md`.

## Frontend Server State

Use `swr` as the default frontend server/request-state utility.

SWR should own reusable request transit state and server-data cache behavior, including:

- loading state
- error state
- request retries where appropriate
- cache revalidation
- mutation transit state through `useSWRMutation`
- shared fetch state for API-backed frontend surfaces

Typed API fetchers should remain in `apps/web/lib/api/`.

Feature-specific hooks may compose those fetchers with SWR when a route or component needs server data, mutation state, revalidation, or shared loading/error behavior.

Do not store access tokens or security-sensitive session authority in the SWR cache.

Auth/session ownership remains in `apps/web/lib/auth/`.

For auth flows, SWR may manage login, refresh, and logout request transit state, but the auth/session boundary remains the source of truth for:

- access-token runtime state
- signed-in and signed-out authority
- authenticated user summary state
- accessible store summary state
- session bootstrap state
- sign-out cleanup

Do not introduce a second server-state library unless this implementation guidance or the architecture decisions are explicitly revisited.

## API Typing

Frontend API typing should follow this order of preference:

1. Generated API types or client artifacts from the NestJS backend.
2. A temporary local typed adapter that mirrors the current API contract when generated artifacts are not yet available.
3. Narrow inline types only for isolated implementation details that do not represent public API contract surfaces.

Temporary local API types must be:

- placed near the frontend API boundary
- named clearly as API-facing types
- kept narrow to the consumed fields
- aligned to `apps/api/docs/api-contract.md`
- treated as replaceable by generated backend contract artifacts

Temporary local API types must not become a competing contract source of truth.

Avoid:

- `any` for API responses
- broad untyped `Record<string, unknown>` propagation into UI components
- duplicating API response shapes in multiple feature components
- using persistence model names or database field assumptions as frontend API truth

## API Error Handling

Frontend API errors should be normalized at the API boundary before reaching UI components.

UI components should receive safe, user-appropriate error information.

Do not expose raw internal error objects, stack traces, tokens, credentials, response headers, or sensitive transport details in UI.

When contract-owned error envelopes are consumed, frontend code may map them to user-facing messages, but must not redefine the envelope itself.

## Auth And Session Behavior

Frontend auth implementation must align with the hybrid JWT plus refresh-token architecture.

Access tokens should be held in runtime frontend state unless an explicit architecture decision says otherwise.

Refresh-token transport is cookie-based and must use credential-aware requests where required.

Frontend session code should own:

- sign-in state
- sign-out state
- session bootstrap state
- access-token state
- authenticated user summary state
- accessible store summary state when returned by auth/session endpoints

UI components should not directly own token transport details.

Auth/session logic should not be mixed into presentational form components beyond calling explicit session actions.

## Component Organization

Prefer feature-local components until reuse is real.

Recommended structure:

- `apps/web/app/` for Next.js routes and route-level composition
- `apps/web/components/` for reusable app components
- `apps/web/components/ui/` for reusable UI primitives or shadcn/ui components
- `apps/web/features/<feature>/` when a feature grows beyond a simple route-level component
- `apps/web/lib/api/` for frontend API boundary code
- `apps/web/lib/auth/` for frontend auth/session code
- `apps/web/lib/format/` for shared formatting helpers when needed

Avoid:

- large page files containing API calls, session orchestration, visual components, and formatting logic together
- generic `utils` files with unclear ownership
- moving components to shared folders before they are reused
- mixing feature-specific business behavior into generic UI primitives

## UI Component Foundation

Use `shadcn/ui` as the default component foundation when reusable UI primitives are needed.

`shadcn/ui` is a foundation, not the StoreIntel product design system.

Product-specific patterns should be implemented as local app components on top of the foundation.

Do not introduce another default component library unless the architecture decision is explicitly revisited.

If `shadcn/ui` has not yet been scaffolded in the web app, an iteration may use local app components while keeping structure compatible with later `shadcn/ui` adoption.

## Visual Direction

Frontend implementation should look intentional and professionally appropriate for a retail operations product.

Avoid default starter-template visuals.

UI should communicate:

- operational clarity
- manager trust
- focused decision support
- calm status awareness
- efficient task completion

Visual choices should be purposeful rather than decorative.

Avoid:

- generic SaaS boilerplate screens
- excessive gradients or effects that reduce readability
- novelty UI that undermines operational trust
- visual density that hides primary actions
- inconsistent spacing, radius, shadows, or color usage

## Design Tokens And Styling

Shared visual primitives should be centralized where practical.

Use `apps/web/app/globals.css` for:

- global CSS variables
- base theme tokens
- shared animation keyframes
- common utility classes only when they are genuinely reused

Prefer consistent tokens for:

- color
- typography
- spacing
- radius
- shadow
- border
- focus rings
- motion duration and easing

Avoid scattering unrelated one-off visual constants across many components when a token or local component variant would be clearer.

Inline styles should be avoided except for truly dynamic values.

## Dark Mode Compatibility

Frontend UI implementation must factor dark mode when introducing or changing reusable surfaces, theme tokens, shared components, forms, buttons, cards, alerts, navigation, motion wrappers, and authenticated-state surfaces.

Dark mode support does not mean every iteration must introduce a visible theme toggle. It means UI code should avoid light-only assumptions and should remain compatible with the existing `.dark` theme variant and design tokens.

Prefer token-based styling over hard-coded color values.

Use semantic tokens such as:

- `background`
- `foreground`
- `card`
- `card-foreground`
- `muted`
- `muted-foreground`
- `primary`
- `primary-foreground`
- `border`
- `input`
- `ring`
- `destructive`

Avoid introducing raw one-off colors unless they are intentionally added as shared design tokens.

When adding UI states, validate that the following remain legible in both light and dark contexts:

- default state
- hover state
- focus-visible state
- disabled state
- loading state
- validation error state
- success or authenticated state
- empty or signed-out state

Motion and animation wrappers must not depend on light-only shadows, overlays, or contrast assumptions.

If a component cannot reasonably support dark mode in the current iteration, document that limitation in the iteration spec or checklist before implementation proceeds.

## Typography

Use typography deliberately.

Text hierarchy should make the primary task, status, and next action clear.

Headings, labels, helper text, validation messages, and button text should be concise and specific.

Avoid relying on browser-default or starter-template typography choices without intentional adjustment.

If using framework-provided fonts, ensure the resulting hierarchy still feels deliberate and aligned with the product tone.

## Icon Usage

Use icons selectively where they improve comprehension or scanability.

Use `lucide-react` as the default frontend icon package.

`lucide-react` provides React component icons that fit the locked Next.js frontend direction and the `shadcn/ui` component foundation.

Appropriate icon use includes:

- input affordances
- primary or secondary actions
- status indicators
- alerts and validation states
- navigation items
- empty states
- loading or pending states
- store, product, inventory, sales, return, and insight summaries where the icon clarifies meaning

Icons should not be used as decoration alone.

Icons must be:

- visually consistent in stroke, weight, size, and alignment
- paired with text for non-obvious actions
- accessible through labels or hidden from assistive tech when decorative
- sized consistently within forms, buttons, cards, and alerts

Import only the icons needed by the component or module.

Do not introduce a second icon library unless the frontend implementation guidance or architecture decisions are explicitly revisited.

## Motion And Animation

Use restrained professional motion where it improves orientation, feedback, or perceived responsiveness.

Use `motion` as the default declarative animation utility for React UI motion.

Motion behavior should be exposed through local UI wrappers or component variants, such as `apps/web/components/ui/reveal.tsx`, rather than scattering raw animation props across feature components.

Appropriate motion includes:

- page or panel entry transitions
- form submission feedback
- loading state transitions
- auth/session state transitions
- list or card reveal transitions
- validation/error message entry
- lightweight focus or hover affordances

Motion should be centralized through reusable UI primitives, component variants, or shared wrappers where practical.

Motion must:

- be brief
- avoid blocking task completion
- avoid distracting loops
- respect reduced-motion preferences
- preserve readability and layout stability

Avoid:

- excessive bouncing, spinning, or decorative motion
- animations that hide important state changes
- long transitions on critical workflows
- per-component ad hoc animation props or keyframes when a shared motion primitive would work

## Forms

Forms should be clear, accessible, and resilient.

Use `react-hook-form` as the default frontend form-state utility.

Use `zod` as the default client-side form schema utility.

Use `@hookform/resolvers` to connect Zod schemas to React Hook Form.

Reusable form composition should follow local shadcn-style primitives where practical.

Form implementation should include:

- visible labels
- appropriate input types
- helper text when useful
- explicit validation messages
- disabled and loading states during submission
- keyboard-friendly submission behavior
- safe handling of API failure
- no loss of user input on recoverable errors

Client-side validation may improve UX, but must not redefine API-boundary validation owned by `apps/api/docs/api-contract.md`.

Client-side form schemas must stay aligned to contract-owned request validation and must not introduce stricter business rules unless the owning document already requires them.

Buttons should communicate action and state clearly.

Avoid vague button labels such as `Submit` when a more specific action is available.

## State UX

Every frontend surface should deliberately handle relevant states.

Common states include:

- initial loading
- background loading
- empty state
- error state
- validation failure
- unauthorized or signed-out state
- success or completion state
- disabled or unavailable action state

State UI should be specific to the user's situation and next action.

Avoid generic messages like `Something went wrong` when a safe, more useful message can be shown.

State handling should not create scope expansion. For example, a slice may show a holding state without implementing a later-slice dashboard.

## Accessibility

Frontend implementation should meet a practical accessibility baseline.

Required expectations:

- semantic HTML where possible
- visible focus states
- keyboard-operable controls
- accessible labels for form controls
- appropriate `aria-*` attributes only when semantic HTML is insufficient
- adequate text contrast
- non-color-only status communication
- reduced-motion support for meaningful animations
- no interactive controls hidden from keyboard users

Accessibility should be considered during implementation, not deferred to final polish.

## Responsive Behavior

Frontend surfaces should work on mobile and desktop unless the slice explicitly scopes otherwise.

Responsive implementation should preserve:

- readable text
- usable forms
- reachable primary actions
- clear navigation or state transitions
- safe spacing around interactive controls

Avoid layouts that only work at the developer's current viewport width.

## Loading And Pending Feedback

User-triggered async actions should provide visible pending feedback.

Pending feedback should prevent duplicate submissions when duplicate submissions would be harmful or confusing.

Loading states should be proportional to the action.

Use full-page loading only for full-page bootstrap or route-level uncertainty. Use localized loading indicators for localized actions.

## Empty And Error States

Empty and error states should be designed as first-class UI states.

They should explain:

- what happened
- whether the user can take action
- what the next safe action is

Do not expose implementation details in user-facing error states.

Do not imply unsupported workflows as recovery actions.

## Data Display

Display API data through frontend-facing view models or narrow component props where helpful.

Avoid passing full API responses deeply through component trees when only a few fields are needed.

Formatting should be centralized when reused.

Dates, money, counts, and statuses should be formatted consistently.

Do not infer business meaning from display formatting when the owning documents are silent.

## Frontend Tests

Frontend tests should align with `docs/architecture-decisions.md`.

Use:

- Vitest for unit and component tests
- Playwright for end-to-end tests

Testing expectations should be proportionate to the iteration.

Frontend tests should prioritize:

- API boundary behavior where practical
- form submission behavior
- validation and error states
- session bootstrap and sign-out behavior
- route or workflow behavior for critical user paths
- accessibility-relevant behavior when practical

Avoid tests that only assert implementation details or brittle visual structure.

## Review Checklist

Before a frontend implementation item is considered ready for code review, check:

- The implementation stays within the accepted iteration spec.
- API calls go through an appropriate typed API boundary.
- API types come from generated artifacts where available, or from clearly temporary local API-facing types.
- Auth/session transport details are not mixed into presentational components.
- UI composition follows local component boundaries and the locked `shadcn/ui` foundation direction.
- UI changes account for dark mode compatibility through semantic tokens, `.dark` variants where needed, and readable interaction states.
- Icons are used selectively and consistently where they improve clarity.
- Motion is restrained, purposeful, centralized where practical, and reduced-motion aware.
- Forms include labels, clear actions, validation feedback, loading states, and safe error handling.
- Loading, empty, error, success, and unavailable states are handled where relevant.
- Accessibility basics are present.
- Responsive behavior has been considered for mobile and desktop.
- Tests or verification steps are appropriate for the implemented behavior.
- No product scope, business rule, API contract, persistence, or architecture decision has been redefined in frontend code.
