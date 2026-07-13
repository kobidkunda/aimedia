# ADR-004 — OpenCut boundary

**Decision:** integrate OpenCut only as a pinned, separately isolated editor behind `EditorAdapter` and one-time session APIs. No direct core DB/storage access and no permanent dependency on archived classic.

**Reason:** current upstream is a rewrite and direct coupling would create upgrade, reliability, and security risk.
