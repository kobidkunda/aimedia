## Summary

- 

## Stage Evidence

- Stage / issue:
- Validation commands:
- Logs, screenshots, or recordings:
- Rollback notes:

## Required Checks

- [ ] Inputs are validated at every trust boundary.
- [ ] Authorization is enforced for every route, action, worker, and data query.
- [ ] Permanent state is PostgreSQL or MinIO; Redis is only ephemeral.
- [ ] Sensitive values are never logged and `.env` files are not committed.
- [ ] Failure handling, retries/timeouts, metrics, and structured logs are included.
- [ ] Tests and documentation were updated with the implementation.
