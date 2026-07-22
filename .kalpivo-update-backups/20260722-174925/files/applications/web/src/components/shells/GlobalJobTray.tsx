'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, ChevronDown, Loader2, XCircle } from 'lucide-react';

export interface JobTrayItem {
  id: string;
  label: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed';
  progress?: number;
  href?: string;
}

export interface GlobalJobTrayProps {
  jobs?: JobTrayItem[];
}

const DEFAULT_JOBS: JobTrayItem[] = [
  { id: 'a', label: 'Product hero video', status: 'running', progress: 0.62, href: '/app/jobs' },
  { id: 'b', label: 'Variant generation (4x)', status: 'queued', href: '/app/jobs' },
  { id: 'c', label: 'Brand intro clip', status: 'succeeded', href: '/app/exports' },
];

export function GlobalJobTray({ jobs = DEFAULT_JOBS }: GlobalJobTrayProps) {
  const [open, setOpen] = useState(false);
  const running = jobs.filter((j) => j.status === 'running' || j.status === 'queued').length;

  return (
    <div className="globalJobTray">
      <button
        type="button"
        className="globalJobTray__trigger"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Loader2 size={16} className={running ? 'globalJobTray__spin' : undefined} aria-hidden="true" />
        <span>{running > 0 ? `${running} running` : 'No active jobs'}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="globalJobTray__panel" role="dialog" aria-label="Jobs">
          <header>
            <strong>Recent jobs</strong>
            <Link href="/app/jobs" className="ui-btn ui-btn--link ui-btn--sm">
              View all
            </Link>
          </header>
          <ul>
            {jobs.length === 0 && (
              <li className="ui-muted">You have no active jobs right now.</li>
            )}
            {jobs.map((job) => (
              <li key={job.id}>
                <Link href={job.href ?? '/app/jobs'} className="globalJobTray__job">
                  <span className={`globalJobTray__icon globalJobTray__icon--${job.status}`} aria-hidden="true">
                    {job.status === 'running' && <Loader2 size={14} className="globalJobTray__spin" />}
                    {job.status === 'queued' && <Loader2 size={14} />}
                    {job.status === 'succeeded' && <CheckCircle2 size={14} />}
                    {job.status === 'failed' && <XCircle size={14} />}
                  </span>
                  <span className="globalJobTray__label">{job.label}</span>
                  {typeof job.progress === 'number' && (
                    <span className="ui-progress globalJobTray__progress" aria-hidden="true">
                      <span className="ui-progress__bar" style={{ width: `${Math.round(job.progress * 100)}%` }} />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
