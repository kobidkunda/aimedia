# System Worker

- Own email delivery, invoice PDFs, cleanup, scheduled tasks, stuck-job recovery, webhook retries, and operational notifications.
- Scheduled work must use distributed locks and be safe to execute more than once.
- Never modify credits or payments without immutable PostgreSQL ledger entries.
- Use bounded retries, dead-letter handling, structured logs, and alerting for repeated failures.
- Cleanup must respect retention rules, legal holds, invoices, and active projects.
