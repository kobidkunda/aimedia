# Stage 4: Web Application Foundation, Design System and Core User Experience

## 1. Stage objective

Build the reusable Next.js application shell, routing, design system, accessibility baseline and core user-facing navigation before feature-specific workflows.

## 2. Entry criteria

- Stage 1 UI inventory
- Stage 3 authentication and permissions
- Approved generated UI references
- Shared API contracts

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Next.js foundation

1. Configure App Router, layouts, route groups, server/client component boundaries and typed environment access.
2. Create public, authenticated user, workspace and admin route groups.
3. Implement global error, not-found, loading, maintenance and offline states.
4. Implement route protection and return-to-intended-page behavior.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Design system

1. Create tokens for spacing, typography, radius, elevation, color, motion and responsive breakpoints.
2. Create reusable buttons, inputs, selects, tables, cards, tabs, dialogs, drawers, toasts, badges, charts and empty states.
3. Implement light/dark readiness even if only light mode launches.
4. Build consistent skeletons and progress indicators for long-running AI tasks.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Core user shell

1. Implement primary navigation for Home, Create, Projects, Assets, Templates, Brand and Tools.
2. Implement credits indicator, global search, notifications, job tray and profile menu.
3. Implement workspace switcher and mobile bottom navigation.
4. Implement contextual upgrade prompts without blocking basic onboarding.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Core pages

1. Build login, signup, verification, reset, onboarding, dashboard, create hub, projects list, project overview, asset library, templates, credits, billing, settings and help shells.
2. Use the generated reference images as design targets, not as hard-coded screenshots.
3. Implement empty, loading, error, success and permission-denied states for each page.
4. Ensure page names, routes and analytics identifiers are stable.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Accessibility and performance

1. Meet keyboard navigation and visible-focus requirements.
2. Add semantic landmarks, labels, error summaries and reduced-motion support.
3. Optimize route bundles, images, fonts and data fetching.
4. Create performance budgets for critical public and authenticated pages.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.


## 5. Cross-cutting execution sequence

1. Confirm the entry criteria and stage owner.
2. Convert every item in this plan into tracked implementation issues.
3. Assign dependencies, acceptance criteria and test requirements to each issue.
4. Implement shared contracts before page- or worker-specific code.
5. Implement the smallest end-to-end vertical slice and validate it before scaling horizontally.
6. Add structured logs, metrics, audit events and failure states while implementing—not after completion.
7. Add tests in the same pull request as the implementation.
8. Update architecture decisions and operational documentation whenever behavior changes.
9. Run the full stage verification suite in a clean environment.
10. Hold a stage-gate review and record pass, conditional pass or fail.

## 6. Testing and verification plan

- Run component tests for all design-system primitives.
- Run visual regression tests for major layouts at desktop, tablet and mobile widths.
- Run accessibility scans and manual keyboard-navigation checks.
- Run route-authorization and redirect tests.
- Run Lighthouse or equivalent performance checks against agreed budgets.
- Validate every generated UI reference has a corresponding route and implementation issue.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Next.js application shell
- Design-system package
- Responsive navigation
- Authentication pages
- Dashboard and core page shells
- Accessibility baseline
- Visual regression suite

## 8. Acceptance criteria

- Every todo in `todos4.md` is checked or explicitly deferred with an approved issue.
- All stage tests pass from a clean checkout and clean infrastructure state.
- No open Critical or High severity defect remains.
- Medium defects have owners, deadlines and accepted risk.
- Documentation accurately matches the implemented commands and architecture.
- Audit, logging and error-handling requirements are implemented for every sensitive flow.
- The stage owner and reviewer sign off the stage gate.

## 9. Rollback and recovery requirements

- Identify all database, infrastructure, configuration and API-contract changes introduced by this stage.
- Document how to revert each change without losing authoritative data.
- Test rollback for every destructive or high-risk change.
- Preserve compatibility during rolling deployment where possible.
- Store recovery evidence with the stage review.

## 10. Risks and mitigations

- **Building pages independently without shared components** — record a concrete mitigation, owner and trigger during stage planning.
- **Overusing client components** — record a concrete mitigation, owner and trigger during stage planning.
- **Ignoring mobile workflows** — record a concrete mitigation, owner and trigger during stage planning.
- **Inconsistent empty/error states** — record a concrete mitigation, owner and trigger during stage planning.
- **UI-only permission enforcement** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
