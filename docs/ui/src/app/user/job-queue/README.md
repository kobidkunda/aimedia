# Job Queue / Processing Status

- Route: `/user/job-queue`
- Code: `page.tsx`
- Visual specification: `reference.png`
- Shared shell/components: `src/components/template-page.tsx`

## Purpose
Monitor running, scheduled, completed and failed creative jobs.

## Main modules
- Running Jobs: Progress, ETA, priority, status and actions
- Selected Job: Queue, process, render, finalize and complete
- Scheduled Jobs: Upcoming automatic jobs
- Completed Jobs: Recent successful exports
- Failed Jobs: Error, refund and retry options
