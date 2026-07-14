'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Badge, type BadgeTone, Button, Card, Field, Select } from '@iss/ui';

interface Project {
  id: string;
  name: string;
}

interface WatermarkJob {
  id: string;
  status: string;
  output: Record<string, unknown> | null;
  error: string | null;
  costCredits: number;
  createdAt: string;
}

export default function WatermarkRemoveClient({ userId: _userId }: { userId: string }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [jobs, setJobs] = useState<WatermarkJob[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [attestation, setAttestation] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((d) => {
        const list: Project[] = d.projects ?? [];
        setProjects(list);
        const first = list[0];
        if (first && !projectId) setProjectId(first.id);
      })
      .catch(() => {});
    refreshJobs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const hasPending = jobs.some((j) => j.status === 'QUEUED' || j.status === 'RUNNING');
    if (hasPending && !pollingRef.current) {
      pollingRef.current = setInterval(refreshJobs, 3000);
    } else if (!hasPending && pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  function refreshJobs() {
    fetch('/api/jobs')
      .then((r) => r.json())
      .then((d) => {
        const all: WatermarkJob[] = d.jobs ?? [];
        setJobs(all.filter((j: WatermarkJob & { type?: string }) => j.type === 'watermark_remove' || (j.output !== null && (j.output as Record<string, unknown>)?.capability === 'remove_visible_watermark')));
      })
      .catch(() => {});
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewUrl(ev.target?.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreviewUrl(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) { setError('Select a project first.'); return; }
    if (!file) { setError('Select an image file first.'); return; }
    if (!attestation) { setError('You must attest to ownership or permissions.'); return; }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Step 1: Init upload
      const initRes = await fetch('/api/assets/upload/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, filename: file.name, mimeType: file.type, bytes: file.size }),
      });
      if (!initRes.ok) {
        const d = await initRes.json() as { error?: string };
        throw new Error(d.error ?? 'Upload initialization failed');
      }
      const { sessionId, uploadUrl } = await initRes.json() as { sessionId: string; uploadUrl: string; storageKey: string };

      // Step 2: Direct upload
      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!putRes.ok) throw new Error('File upload failed');

      // Step 3: Complete upload
      const completeRes = await fetch('/api/assets/upload/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      if (!completeRes.ok) {
        const d = await completeRes.json() as { error?: string };
        throw new Error(d.error ?? 'Upload completion failed');
      }

      // Step 4: Submit watermark removal job
      const jobRes = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          prompt: `Remove watermark from ${file.name}`,
          modelId: 'mock-watermark-remove',
          parameters: { capability: 'remove_visible_watermark', attestation_accepted: attestation },
        }),
      });
      if (!jobRes.ok) {
        const d = await jobRes.json() as { error?: string };
        throw new Error(d.error ?? 'Job submission failed');
      }

      setSuccess('Watermark removal job queued. Result will appear below.');
      setFile(null);
      setPreviewUrl(null);
      setAttestation(false);
      refreshJobs();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  }

  function statusTone(status: string): BadgeTone {
    if (status === 'SUCCEEDED') return 'good';
    if (status === 'FAILED') return 'bad';
    if (status === 'RUNNING') return 'info';
    if (status === 'CANCELLED') return 'warn';
    return 'neutral';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {error && <div role="alert" style={{ color: 'var(--color-warn-fg)', padding: '0.75rem', background: 'var(--color-warn-subtle)', borderRadius: '6px' }}>{error}</div>}
      {success && <div role="status" style={{ color: 'var(--color-good-fg)', padding: '0.75rem', background: 'var(--color-good-subtle)', borderRadius: '6px' }}>{success}</div>}

      <div className="grid two" style={{ gap: '2rem', alignItems: 'start' }}>
        <Card>
          <h2>Watermark removal request</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Field id="project" label="Project" required>
              <Select id="project" value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={projects.length === 0}>
                {projects.length === 0 ? <option value="">No projects — create one first</option> : null}
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>

            <Field id="source-image" label="Source image" required hint="Upload the watermarked image.">
              <input
                id="source-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                style={{ display: 'block', width: '100%' }}
                required
              />
            </Field>

            {previewUrl && (
              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-fg-muted)', marginBottom: '0.5rem' }}>Preview</p>
                <img src={previewUrl} alt="Source preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
              </div>
            )}

            <Card style={{ padding: '1rem', background: 'var(--color-bg-subtle)', border: '1px solid var(--color-border)' }}>
              <label style={{ display: 'flex', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={attestation}
                  onChange={(e) => setAttestation(e.target.checked)}
                  required
                />
                I attest that I either own the intellectual property rights to this image, or have explicit permissions/licensing allowing me to modify and remove overlays/watermarks.
              </label>
            </Card>

            <p style={{ fontSize: '0.875rem', color: 'var(--color-fg-muted)' }}>Estimated cost: <strong>4 credits</strong></p>

            <Button type="submit" disabled={submitting || projects.length === 0 || !file || !attestation}>
              {submitting ? 'Processing…' : 'Remove watermark — 4 credits'}
            </Button>
          </form>
        </Card>

        <Card>
          <h2>Results</h2>
          {jobs.length === 0 ? (
            <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem' }}>No watermark removal jobs yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {jobs.map((job) => {
                const outputUrls: string[] = Array.isArray((job.output as Record<string, unknown> | null)?.outputUrls) ? (job.output as { outputUrls: string[] }).outputUrls : [];
                return (
                  <div key={job.id} style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <Badge tone={statusTone(job.status)}>{job.status}</Badge>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-fg-muted)' }}>{job.costCredits} credits</span>
                    </div>
                    {job.error && <p style={{ fontSize: '0.85rem', color: 'var(--color-warn-fg)' }}>{job.error}</p>}
                    {outputUrls.length > 0 && (
                      <div style={{ marginTop: '0.75rem' }}>
                        <img src={outputUrls[0]} alt="Watermark removed result" style={{ maxWidth: '100%', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
                        <a href={outputUrls[0]} download style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.85rem' }}>Download</a>
                      </div>
                    )}
                    {(job.status === 'QUEUED' || job.status === 'RUNNING') && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-fg-muted)' }}>Processing…</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
