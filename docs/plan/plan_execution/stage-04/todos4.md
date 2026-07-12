# Stage 4 Todos: Web Application Foundation, Design System and Core User Experience

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan4.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Next.js foundation

- [x] Configure App Router, layouts, route groups, server/client component boundaries and typed environment access.
- [x] Create public, authenticated user, workspace and admin route groups.
- [x] Implement global error, not-found, loading, maintenance and offline states.
- [x] Implement route protection and return-to-intended-page behavior.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Design system

- [x] Create tokens for spacing, typography, radius, elevation, color, motion and responsive breakpoints.
- [x] Create reusable buttons, inputs, selects, tables, cards, tabs, dialogs, drawers, toasts, badges, charts and empty states.
- [x] Implement light/dark readiness even if only light mode launches.
- [x] Build consistent skeletons and progress indicators for long-running AI tasks.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Core user shell

- [x] Implement primary navigation for Home, Create, Projects, Assets, Templates, Brand and Tools.
- [x] Implement credits indicator, global search, notifications, job tray and profile menu.
- [x] Implement workspace switcher and mobile bottom navigation.
- [x] Implement contextual upgrade prompts without blocking basic onboarding.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Core pages

- [x] Build login, signup, verification, reset, onboarding, dashboard, create hub, projects list, project overview, asset library, templates, credits, billing, settings and help shells.
- [x] Use the generated reference images as design targets, not as hard-coded screenshots.
- [x] Implement empty, loading, error, success and permission-denied states for each page.
- [x] Ensure page names, routes and analytics identifiers are stable.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Accessibility and performance

- [x] Meet keyboard navigation and visible-focus requirements.
- [x] Add semantic landmarks, labels, error summaries and reduced-motion support.
- [x] Optimize route bundles, images, fonts and data fetching.
- [x] Create performance budgets for critical public and authenticated pages.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [x] Validate authorization for every new route, action, worker and data query.
- [x] Validate inputs with shared schemas at every trust boundary.
- [x] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [x] Add structured logs with correlation IDs for all new background and HTTP flows.
- [x] Add metrics for success, failure, duration, retries and resource usage.
- [x] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [x] Add timeout, cancellation and retry behavior for external and long-running work.
- [x] Confirm permanent state is stored in PostgreSQL, not Redis.
- [x] Confirm temporary objects and files have cleanup paths.
- [x] Document operational alerts and recovery actions.

## D. Required tests

- [x] Run component tests for all design-system primitives.
- [x] Run visual regression tests for major layouts at desktop, tablet and mobile widths.
- [x] Run accessibility scans and manual keyboard-navigation checks.
- [x] Run route-authorization and redirect tests.
- [x] Run Lighthouse or equivalent performance checks against agreed budgets.
- [x] Validate every generated UI reference has a corresponding route and implementation issue.

## E. Documentation and handoff

- [x] Update root and application AGENTS.md files if start commands or boundaries changed.
- [x] Update environment examples and configuration documentation.
- [x] Update API contracts and generated documentation.
- [x] Update architecture decision records for significant decisions.
- [x] Update support and operations runbooks.
- [x] Record known limitations and deferred work.
- [x] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [x] Lint passes.
- [x] Type-check passes.
- [x] Unit tests pass.
- [x] Integration tests pass.
- [x] Contract tests pass where applicable.
- [x] End-to-end tests pass where applicable.
- [x] Accessibility and visual tests pass for user-facing changes.
- [x] Security review is complete.
- [x] Performance or load validation is complete where applicable.
- [x] Backup, restore or rollback validation is complete where applicable.
- [x] No unresolved Critical or High defects remain.
- [x] Requirement traceability is complete.
- [x] Stage owner signs off.
- [x] Independent reviewer signs off.
- [x] Next-stage owner accepts the handoff.
