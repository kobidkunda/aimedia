# OpenCut Editor Integration Plan

## Decision

Do **not** copy OpenCut source directly into the core application or tightly couple the AI platform to OpenCut internals.

As verified on 13 July 2026, the current `OpenCut-app/OpenCut` repository is a ground-up rewrite whose stated direction includes an Editor API, plugin-first architecture, a Rust core, headless mode, and MCP support. The repository is MIT licensed. The previous `opencut-classic` codebase is archived and no longer maintained. Therefore:

- use the new project as the strategic target;
- use classic only as a temporary reference/prototype if absolutely necessary;
- integrate through a stable internal adapter and separate deployment boundary;
- preserve MIT license notices for any reused code.

Official references:

- https://github.com/OpenCut-app/OpenCut
- https://github.com/OpenCut-app/opencut-classic

## Why isolation is necessary

- OpenCut is changing architecture.
- Its editor state/media model may conflict with this repository's Project/Asset/Job models.
- Direct package changes make upgrades and license attribution harder.
- Browser editing and server rendering have different security/resource boundaries.
- A failed editor must not compromise generation, storage, billing, or core asset workflows.

## Target boundary

Create an `EditorAdapter` contract in a new package such as `packages/editor-contract`:

```ts
interface EditorAdapter {
  createSession(input: CreateEditorSession): Promise<EditorSession>;
  loadProject(sessionId: string): Promise<EditorDocument>;
  saveProject(sessionId: string, document: EditorDocument, revision: string): Promise<SaveResult>;
  renderPreview(sessionId: string, options: PreviewOptions): Promise<JobReference>;
  export(sessionId: string, preset: ExportPreset): Promise<JobReference>;
}
```

The editor receives short-lived signed asset URLs or opaque asset tokens, never database credentials or permanent object URLs.

## Integration options

### Preferred: separate editor application/microfrontend

- Place source under an independent workspace or git submodule/subtree pinned to an exact commit.
- Deploy separately or mount under `/editor` through reverse proxy.
- Authenticate via one-time editor session token minted by the core platform.
- Exchange versioned EditorDocument JSON through core APIs.
- Route all durable saves/exports through core Asset/Job APIs.

### Temporary: iframe

- Strong CSP and exact origin.
- `postMessage` schema validation and origin checks.
- One-time session token.
- No permanent credentials in URL/local storage.
- Unsaved-change and autosave protocol.

### Later: official Editor API/plugin

Adopt only after upstream contract is stable and pinned. Keep the same internal adapter so the core platform does not change.

## Do not do

- Do not patch `node_modules`.
- Do not let OpenCut write directly to core PostgreSQL/MinIO.
- Do not expose provider keys.
- Do not map OpenCut IDs as authoritative Project/Asset IDs.
- Do not use archived classic as a permanent core dependency.
- Do not call the editor “production complete” with only a timeline mockup.

## Editor data model

- `EditorProject` linked to core Project.
- immutable revision records with optimistic concurrency.
- timeline tracks, clips, transforms, transitions, captions, audio, effects, and asset references.
- no embedded large media blobs.
- autosave revisions and undo/redo history policy.
- proxy media and waveform/thumbnail assets.
- render/export represented as core Jobs with durable output assets.

## Phased work

### Phase E0 — architecture spike

- Pin upstream commit and license.
- Run editor independently.
- Document browser/runtime requirements and bundle/resource size.
- Map OpenCut document/assets/export concepts to core contracts.
- Prove one source asset load and one saved document without core DB access.

### Phase E1 — read-only preview

- Editor session token.
- Open core project/assets.
- Timeline preview and project-document persistence.
- No export claim yet.

### Phase E2 — essential editing

- add/reorder/trim/split clips;
- transforms, text, audio levels;
- undo/redo and autosave conflict handling;
- mobile fallback/read-only policy.

### Phase E3 — server export

- normalized render manifest;
- media queue job;
- progress/cancel/retry;
- persistent export asset and exact credit/cost policy.

### Phase E4 — plugins/headless/MCP

- only after upstream support is stable and security-reviewed.

## Editor release gates

- upstream commit/license/SBOM recorded;
- no direct data-store access;
- session token expiry/revocation proven;
- save conflict and recovery tests;
- project document migration/version tests;
- large-project performance budget;
- export output golden tests;
- asset authorization/IDOR tests;
- CSP/postMessage tests if iframe;
- editor can be disabled without affecting core platform.
