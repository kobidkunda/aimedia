# Jobs, Queues & Workers

- Route: `/admin/jobs-queues-workers`
- Code: `page.tsx`
- Visual specification: `reference.png`
- Shared shell/components: `src/components/template-page.tsx`

## Purpose
Operate generation queues and processing workers in real time.

## Main modules
- Generation Jobs: Status, model, provider, progress and actions
- Queue Depth: Waiting, active, delayed and failed
- Worker Fleet: CPU, memory, heartbeat and current job
- Selected Job Lifecycle: Reservation, submission, polling and settlement
- Dead Letter Queue: Jobs requiring manual intervention
