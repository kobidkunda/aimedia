'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface JobStatus {
  id: string;
  status: string;
  stage?: string | null;
  progress?: number;
  error?: string | null;
  output?: { outputUrls?: string[] } | null;
  assetId?: string | null;
  errorCode?: string | null;
}

export interface UseJobPollingOptions {
  jobId: string | null;
  intervalMs?: number;
  onComplete?: (job: JobStatus) => void;
  onFailed?: (job: JobStatus) => void;
  onCancelled?: (job: JobStatus) => void;
}

const TERMINAL = new Set(['SUCCEEDED', 'FAILED', 'CANCELLED', 'REFUNDED']);

/**
 * Polls the jobs API for a single job and surfaces real stage/progress. Stops
 * automatically on terminal status. Retries transient network errors.
 */
export function useJobPolling({ jobId, intervalMs = 2000, onComplete, onFailed, onCancelled }: UseJobPollingOptions) {
  const [job, setJob] = useState<JobStatus | null>(null);
  const [active, setActive] = useState(Boolean(jobId));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    setActive(false);
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const pollOnce = useCallback(async () => {
    if (!jobId) return;
    try {
      const res = await fetch('/api/jobs');
      if (!res.ok) return;
      const data = (await res.json()) as { jobs?: JobStatus[] };
      const match = (data.jobs ?? []).find((j) => j.id === jobId);
      if (!match) return;
      setJob(match);
      if (TERMINAL.has(match.status)) {
        stop();
        if (match.status === 'SUCCEEDED') onComplete?.(match);
        else if (match.status === 'CANCELLED') onCancelled?.(match);
        else onFailed?.(match);
      }
    } catch {
      /* transient; next tick retries */
    }
  }, [jobId, onComplete, onFailed, onCancelled, stop]);

  useEffect(() => {
    if (!jobId) {
      setActive(false);
      return;
    }
    setActive(true);
    void pollOnce();
    timer.current = setInterval(pollOnce, intervalMs);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [jobId, intervalMs, pollOnce]);

  const cancel = useCallback(async () => {
    if (!jobId) return;
    const res = await fetch(`/api/jobs/${jobId}/cancel`, { method: 'POST' });
    if (res.ok) {
      stop();
      setJob((prev) => (prev ? { ...prev, status: 'CANCELLED' } : prev));
    }
    return res.ok;
  }, [jobId, stop]);

  const retry = useCallback(async () => {
    if (!jobId) return null;
    const res = await fetch(`/api/jobs/${jobId}/retry`, { method: 'POST' });
    if (!res.ok) return null;
    const data = (await res.json()) as { job: { id: string } };
    return data.job.id;
  }, [jobId]);

  return { job, active, cancel, retry, refresh: pollOnce };
}
