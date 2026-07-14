'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Badge, type BadgeTone, Button, Card, Field, Input, Select } from '@iss/ui';

interface Project {
  id: string;
  name: string;
}

interface GeneratedJob {
  id: string;
  status: string;
  modelId: string | null;
  prompt: string;
  output: Record<string, unknown> | null;
  error: string | null;
  costCredits: number;
  createdAt: string;
}

const ASPECT_RATIOS = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '16:9', label: 'Landscape (16:9)' },
  { value: '9:16', label: 'Portrait (9:16)' },
  { value: '4:3', label: 'Standard (4:3)' },
];

const FORMATS = [
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPEG' },
  { value: 'webp', label: 'WebP' },
];

export default function ImageGenerationClient({ userId: _userId }: { userId: string }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [format, setFormat] = useState('png');
  const [count, setCount] = useState(1);
  const [jobs, setJobs] = useState<GeneratedJob[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  function refreshJobs() {
    fetch('/api/jobs')
      .then((r) => r.json())
      .then((d) => {
        const all: GeneratedJob[] = d.jobs ?? [];
        // Only show image generation jobs
        setJobs(all.filter((j) => j.modelId === 'dall-e-3' || j.output !== null));
      })
      .catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) { setError('Select a project first.'); return; }
    if (!prompt.trim()) { setError('Enter a prompt.'); return; }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          prompt: prompt.trim(),
          modelId: 'dall-e-3',
          parameters: { negativePrompt, aspectRatio, format, count, capability: 'text_to_image' },
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      setSuccess('Image generation queued successfully.');
      setPrompt('');
      refreshJobs();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(jobId: string) {
    await fetch(`/api/jobs/${jobId}/cancel`, { method: 'POST' });
    refreshJobs();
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
          <h2>New image generation</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Field id="project" label="Project" required>
              <Select id="project" value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={projects.length === 0}>
                {projects.length === 0 ? <option value="">No projects — create one first</option> : null}
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>

            <Field id="prompt" label="Prompt" required hint="Describe the image you want to generate.">
              <Input id="prompt" name="prompt" type="text" required value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            </Field>

            <Field id="neg-prompt" label="Negative prompt" hint="Describe elements to avoid (optional).">
              <Input id="neg-prompt" name="negativePrompt" type="text" value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} />
            </Field>

            <div className="grid two" style={{ gap: '1rem' }}>
              <Field id="aspect" label="Aspect ratio">
                <Select id="aspect" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)}>
                  {ASPECT_RATIOS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                </Select>
              </Field>
              <Field id="format" label="Format">
                <Select id="format" value={format} onChange={(e) => setFormat(e.target.value)}>
                  {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                </Select>
              </Field>
            </div>

            <Field id="count" label={`Count: ${count}`} hint="Number of images (1-4).">
              <input id="count" type="range" min={1} max={4} value={count} onChange={(e) => setCount(Number(e.target.value))} style={{ width: '100%' }} />
            </Field>

            <p style={{ fontSize: '0.875rem', color: 'var(--color-fg-muted)' }}>Estimated cost: <strong>5 credits</strong> per image (×{count} = {5 * count} credits)</p>

            <Button type="submit" disabled={submitting || projects.length === 0}>
              {submitting ? 'Queuing…' : `Generate ${count > 1 ? `${count} images` : 'image'} — ${5 * count} credits`}
            </Button>
          </form>
        </Card>

        <Card>
          <h2>Generation results</h2>
          {jobs.length === 0 ? (
            <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem' }}>No image generation jobs yet. Submit a prompt to begin.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {jobs.map((job) => {
                const outputUrls: string[] = Array.isArray((job.output as Record<string, unknown> | null)?.outputUrls)
                  ? ((job.output as { outputUrls: string[] }).outputUrls)
                  : [];
                return (
                  <div key={job.id} style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <Badge tone={statusTone(job.status)}>{job.status}</Badge>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-fg-muted)' }}>{job.costCredits} credits</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-fg-muted)', margin: '0.25rem 0' }}>{job.prompt}</p>
                    {job.error && <p style={{ fontSize: '0.85rem', color: 'var(--color-warn-fg)' }}>{job.error}</p>}
                    {outputUrls.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                        {outputUrls.map((url, i) => (
                          <img key={i} src={url} alt={`Generated image ${i + 1}`} style={{ maxWidth: '140px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
                        ))}
                      </div>
                    )}
                    {(job.status === 'QUEUED' || job.status === 'RUNNING') && (
                      <button
                        type="button"
                        onClick={() => handleCancel(job.id)}
                        style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--color-warn-fg)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      >
                        Cancel job
                      </button>
                    )}
                    {job.status === 'SUCCEEDED' && outputUrls[0] && (
                      <a href={outputUrls[0]} download style={{ marginTop: '0.5rem', display: 'inline-block', fontSize: '0.8rem' }}>
                        Download
                      </a>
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
