# Stage 4 Todos: Web Application Foundation, Design System and Core User Experience

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan4.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Next.js foundation

- [ ] Configure App Router, layouts, route groups, server/client component boundaries and typed environment access.
- [ ] Create public, authenticated user, workspace and admin route groups.
- [ ] Implement global error, not-found, loading, maintenance and offline states.
- [ ] Implement route protection and return-to-intended-page behavior.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Design system

- [ ] Create tokens for spacing, typography, radius, elevation, color, motion and responsive breakpoints.
- [ ] Create reusable buttons, inputs, selects, tables, cards, tabs, dialogs, drawers, toasts, badges, charts and empty states.
- [ ] Implement light/dark readiness even if only light mode launches.
- [ ] Build consistent skeletons and progress indicators for long-running AI tasks.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Core user shell

- [ ] Implement primary navigation for Home, Create, Projects, Assets, Templates, Brand and Tools.
- [ ] Implement credits indicator, global search, notifications, job tray and profile menu.
- [ ] Implement workspace switcher and mobile bottom navigation.
- [ ] Implement contextual upgrade prompts without blocking basic onboarding.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Core pages

- [ ] Build login, signup, verification, reset, onboarding, dashboard, create hub, projects list, project overview, asset library, templates, credits, billing, settings and help shells.
- [ ] Use the generated reference images as design targets, not as hard-coded screenshots.
- [ ] Implement empty, loading, error, success and permission-denied states for each page.
- [ ] Ensure page names, routes and analytics identifiers are stable.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Accessibility and performance

- [ ] Meet keyboard navigation and visible-focus requirements.
- [ ] Add semantic landmarks, labels, error summaries and reduced-motion support.
- [ ] Optimize route bundles, images, fonts and data fetching.
- [ ] Create performance budgets for critical public and authenticated pages.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [ ] Validate authorization for every new route, action, worker and data query.
- [ ] Validate inputs with shared schemas at every trust boundary.
- [ ] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [ ] Add structured logs with correlation IDs for all new background and HTTP flows.
- [ ] Add metrics for success, failure, duration, retries and resource usage.
- [ ] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [ ] Add timeout, cancellation and retry behavior for external and long-running work.
- [ ] Confirm permanent state is stored in PostgreSQL, not Redis.
- [ ] Confirm temporary objects and files have cleanup paths.
- [ ] Document operational alerts and recovery actions.

## D. Required tests

- [ ] Run component tests for all design-system primitives.
- [ ] Run visual regression tests for major layouts at desktop, tablet and mobile widths.
- [ ] Run accessibility scans and manual keyboard-navigation checks.
- [ ] Run route-authorization and redirect tests.
- [ ] Run Lighthouse or equivalent performance checks against agreed budgets.
- [ ] Validate every generated UI reference has a corresponding route and implementation issue.

## E. Documentation and handoff

- [ ] Update root and application AGENTS.md files if start commands or boundaries changed.
- [ ] Update environment examples and configuration documentation.
- [ ] Update API contracts and generated documentation.
- [ ] Update architecture decision records for significant decisions.
- [ ] Update support and operations runbooks.
- [ ] Record known limitations and deferred work.
- [ ] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [ ] Lint passes.
- [ ] Type-check passes.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Contract tests pass where applicable.
- [ ] End-to-end tests pass where applicable.
- [ ] Accessibility and visual tests pass for user-facing changes.
- [ ] Security review is complete.
- [ ] Performance or load validation is complete where applicable.
- [ ] Backup, restore or rollback validation is complete where applicable.
- [ ] No unresolved Critical or High defects remain.
- [ ] Requirement traceability is complete.
- [ ] Stage owner signs off.
- [ ] Independent reviewer signs off.
- [ ] Next-stage owner accepts the handoff.
