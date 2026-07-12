# Stage 8: Complete User Product Workflows and Creator Experience

## 1. Stage objective

Implement end-to-end user journeys from task selection through generation, editing, projects, assets, templates, collaboration and export.

## 2. Entry criteria

- Stages 4–7 functional foundations
- Generated user UI references
- Model and media capabilities exposed through contracts
- Entitlement and credit checks

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Create hub and generators

1. Implement task-first creation for text-to-video, image-to-video, image generation, editing, upscale and supported watermark tools.
2. Implement beginner and professional modes.
3. Display exact credit estimate, model, output count, expected duration and remaining balance before submission.
4. Preserve prompt, inputs and settings after failure.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Projects and assets

1. Implement project create, rename, duplicate, archive, trash and restore.
2. Implement project assets, generations, storyboards, exports, activity and settings.
3. Implement asset search, filters, collections, favorites, tags, details, versions and bulk actions.
4. Implement robust empty states and sample projects.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Product advertisement builder

1. Implement product input, URL extraction, audience, concept generation, storyboard, scene generation, review and final export.
2. Implement product identity locks, logo/label preservation controls and approved claims.
3. Implement multiple hooks, languages, aspect ratios and campaign variants.
4. Implement cost estimate before generating all scenes.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Smart joiner and editor

1. Implement multi-clip upload, ordering, trim, direct joins, crossfades, transition options, audio matching, overlays, subtitles and export.
2. Implement timeline autosave and version history.
3. Implement selected-clip properties and AI actions without blocking normal editing.
4. Implement final quality report and downloadable outputs.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Collaboration and account experience

1. Implement workspaces, member invites, roles, comments, review links and approvals.
2. Implement billing, credits, invoices, usage, settings, sessions, security and privacy pages.
3. Implement notifications and persistent job tray.
4. Implement help, support tickets and contextual issue reporting.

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

- Run Playwright end-to-end tests for every primary journey.
- Test insufficient credits, provider unavailable, generation failure, upload failure and export failure states.
- Test mobile creation, review, approval and download workflows.
- Test autosave, resume after refresh and version restoration.
- Test multi-user collaboration and permission boundaries.
- Run usability review against the generated UI references and accessibility criteria.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Create hub
- Unified generators
- Projects and assets
- Product ad builder
- Smart joiner/editor
- Collaboration workflows
- Billing/settings/help user pages
- End-to-end user test suite

## 8. Acceptance criteria

- Every todo in `todos8.md` is checked or explicitly deferred with an approved issue.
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

- **Model-first UI overwhelming beginners** — record a concrete mitigation, owner and trigger during stage planning.
- **Losing user inputs after failure** — record a concrete mitigation, owner and trigger during stage planning.
- **Hidden generation cost** — record a concrete mitigation, owner and trigger during stage planning.
- **Editor state corruption** — record a concrete mitigation, owner and trigger during stage planning.
- **Mobile layouts treated as desktop shrink-downs** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
