'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  Film, 
  Sparkles, 
  Wand2, 
  Play, 
  AlertCircle, 
  Loader2, 
  Image as ImageIcon, 
  History, 
  FileVideo 
} from 'lucide-react';
import { Field, Input, Select, Textarea } from '@iss/ui';

interface JobItem {
  id: string;
  projectId: string;
  status: string;
  modelId: string | null;
  prompt: string;
  error: string | null;
  costCredits: number;
  output: any;
  assetId?: string | null;
  createdAt: string;
}

const MODES = [
  { id: 'text-to-video', title: 'Text to video', description: 'Describe a clip. Get a short, brand-safe render.' },
  { id: 'image-to-video', title: 'Image to video', description: 'Bring a still to life with subtle motion.' },
  { id: 'first-last-frame', title: 'First / last frame', description: 'Set start and end frames; Kalpivo interpolates the motion.' },
  { id: 'reference-video', title: 'Reference video', description: 'Use a reference cut for style, pacing, and mood.' },
  { id: 'product-video', title: 'Product video', description: 'Hero shot, lifestyle cut, or ad bumpers.' },
];

const ASPECTS = [
  { id: '16:9', label: '16:9 Widescreen' },
  { id: '1:1', label: '1:1 Square' },
  { id: '9:16', label: '9:16 Vertical' },
];

export default function VideoStudioPage() {
  const [mode, setMode] = useState('text-to-video');
  const [prompt, setPrompt] = useState('Cinematic panning shot of a glowing mountain peak at sunrise, slow motion');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState('3s');

  const [projectId, setProjectId] = useState<string>('');
  const [currentJobId, setCurrentJobId] = useState<string>('');
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'queued' | 'running' | 'succeeded' | 'failed'>('idle');
  const [generationError, setGenerationError] = useState<string>('');

  const costCredits = duration === '6s' ? 40 : 20;

  useEffect(() => {
    async function init() {
      try {
        const projRes = await fetch('/api/projects');
        const projData = await projRes.json();
        let activeId = '';
        if (projData.projects && projData.projects.length > 0) {
          activeId = projData.projects[0].id;
          setProjectId(activeId);
        } else {
          const createRes = await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Default Video Workspace' }),
          });
          const createData = await createRes.json();
          if (createData.project) {
            activeId = createData.project.id;
            setProjectId(activeId);
          }
        }
        await loadJobs();
      } catch (err) {
        console.error('Failed to initialize studio:', err);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!currentJobId) return;
    let timer: NodeJS.Timeout;
    async function poll() {
      try {
        const res = await fetch('/api/jobs');
        const data = await res.json();
        if (data.jobs) {
          const currentJob = data.jobs.find((j: JobItem) => j.id === currentJobId);
          if (currentJob) {
            if (currentJob.status === 'SUCCEEDED') {
              setGenerationStatus('succeeded');
              setCurrentJobId('');
              if (currentJob.assetId) {
                const assetRes = await fetch(`/api/assets/${currentJob.assetId}?download=1`);
                const assetData = await assetRes.json();
                if (assetData.url) {
                  setVideoUrl(assetData.url);
                }
              } else if (currentJob.output && currentJob.output.outputUrls) {
                setVideoUrl(currentJob.output.outputUrls[0]);
              }
            } else if (currentJob.status === 'FAILED') {
              setGenerationStatus('failed');
              setGenerationError(currentJob.error || 'Execution failed');
              setCurrentJobId('');
            } else if (currentJob.status === 'RUNNING') {
              setGenerationStatus('running');
            } else if (currentJob.status === 'QUEUED') {
              setGenerationStatus('queued');
            }
          }
          const videoJobs = data.jobs.filter((j: JobItem) => j.modelId === 'mock-video-model');
          setJobs(videoJobs);
        }
      } catch (err) {
        console.error('Failed to poll job status:', err);
      }
      if (currentJobId) {
        timer = setTimeout(poll, 2000);
      }
    }
    poll();
    return () => clearTimeout(timer);
  }, [currentJobId]);

  async function loadJobs() {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (data.jobs) {
        const videoJobs = data.jobs.filter((j: JobItem) => j.modelId === 'mock-video-model');
        setJobs(videoJobs);
      }
    } catch (err) {
      console.error('Failed to load past jobs:', err);
    }
  }

  const handleGenerate = async () => {
    if (!projectId) {
      setGenerationStatus('failed');
      setGenerationError('No active project found.');
      return;
    }
    if (!prompt.trim()) {
      setGenerationStatus('failed');
      setGenerationError('Prompt text is required.');
      return;
    }
    setGenerationStatus('queued');
    setGenerationError('');
    setVideoUrl('');
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          prompt,
          modelId: 'mock-video-model',
          parameters: {
            mode,
            aspectRatio,
            duration,
            negativePrompt,
          },
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }
      const data = await res.json();
      if (data.job) {
        setCurrentJobId(data.job.id);
      } else {
        throw new Error('No job created.');
      }
    } catch (err: any) {
      setGenerationStatus('failed');
      setGenerationError(err.message || 'Unable to submit job.');
    }
  };

  const handleJobClick = async (job: JobItem) => {
    setVideoUrl('');
    setGenerationError('');
    if (job.status === 'SUCCEEDED') {
      setGenerationStatus('succeeded');
      if (job.assetId) {
        const assetRes = await fetch(`/api/assets/${job.assetId}?download=1`);
        const assetData = await assetRes.json();
        if (assetData.url) {
          setVideoUrl(assetData.url);
        }
      } else if (job.output && job.output.outputUrls) {
        setVideoUrl(job.output.outputUrls[0]);
      }
    } else if (job.status === 'FAILED') {
      setGenerationStatus('failed');
      setGenerationError(job.error || 'Execution failed');
    } else {
      setGenerationStatus(job.status.toLowerCase() as any);
      setCurrentJobId(job.id);
    }
  };

  return (
    <div className="studio" data-analytics-id="page-video-studio">
      <header className="studio__head">
        <div>
          <span className="ui-eyebrow">Video studio</span>
          <h1 className="ui-title">Generate Video</h1>
          <p className="ui-muted flex items-center gap-1">
            <Film size={14} /> Play and create brand-safe high-fidelity clips using real API pipelines.
          </p>
        </div>
      </header>
      <div className="studio__grid">
        <section className="studio__panel studio__panel--left" aria-label="Input controls">
          <Field id="mode-select" label="Generation Mode">
            <Select id="mode-select" value={mode} onChange={(e) => setMode(e.target.value)}>
              {MODES.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </Select>
          </Field>
          <Field id="prompt" label="Prompt" required>
            <Textarea 
              id="prompt" 
              rows={4} 
              value={prompt} 
              onChange={(e) => setPrompt(e.target.value)} 
              placeholder="Describe what happens in the video..."
            />
          </Field>
          <Field id="negative" label="Negative prompt" hint="Things to prevent in motion/render.">
            <Textarea 
              id="negative" 
              rows={2} 
              value={negativePrompt} 
              onChange={(e) => setNegativePrompt(e.target.value)} 
              placeholder="glitchy, jittery motion, watermark" 
            />
          </Field>
          <div className="studio__row">
            <Field id="aspect" label="Aspect ratio">
              <Select id="aspect" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)}>
                {ASPECTS.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </Select>
            </Field>
            <Field id="duration" label="Duration">
              <Select id="duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="3s">3 seconds</option>
                <option value="6s">6 seconds</option>
              </Select>
            </Field>
          </div>
          <button 
            type="button" 
            className="ui-btn ui-btn--primary ui-btn--lg" 
            onClick={handleGenerate}
            disabled={generationStatus === 'queued' || generationStatus === 'running'}
            data-analytics-id="video-generate"
          >
            {(generationStatus === 'queued' || generationStatus === 'running') ? (
              <>
                <Loader2 size={16} className="animate-spin mr-2" /> Rendering...
              </>
            ) : (
              <>
                <Sparkles size={16} className="mr-2" /> Generate Video <ArrowRight size={14} className="ml-2" />
              </>
            )}
          </button>
          <p className="ui-muted studio__estimate mt-2">
            <Wand2 size={12} /> Cost: <strong className="ui-numeric">{costCredits}</strong> credits · ~15s completion
          </p>
        </section>
        <section className="studio__panel studio__panel--center" aria-label="Creation canvas">
          <div className="ui-media-preview relative min-h-[400px]">
            {generationStatus === 'idle' && (
              <div className="studio__canvasEmpty text-center p-8">
                <FileVideo size={48} className="mx-auto text-neutral-400 mb-3" aria-hidden="true" />
                <h2 className="ui-title text-neutral-600">Video Canvas</h2>
                <p className="ui-muted max-w-sm mx-auto mt-1">Specify parameters on the left pane and press generate to begin rendering clip.</p>
              </div>
            )}
            {(generationStatus === 'queued' || generationStatus === 'running') && (
              <div className="studio__canvasEmpty text-center p-8 flex flex-col items-center justify-center">
                <Loader2 size={40} className="text-indigo-500 animate-spin mb-3" />
                <h2 className="ui-title text-indigo-600">
                  {generationStatus === 'queued' ? 'Queuing job...' : 'Generating video...'}
                </h2>
                <p className="ui-muted text-sm max-w-sm mt-1">Real API rendering in progress. Reserved {costCredits} credits.</p>
              </div>
            )}
            {generationStatus === 'succeeded' && videoUrl && (
              <div className="w-full h-full flex items-center justify-center p-2">
                <video 
                  data-testid="video-player"
                  controls 
                  src={videoUrl} 
                  className="w-full max-h-[480px] rounded border border-neutral-200 shadow-sm"
                  autoPlay
                  loop
                />
              </div>
            )}
            {generationStatus === 'failed' && (
              <div className="studio__canvasEmpty text-center p-8 flex flex-col items-center justify-center">
                <AlertCircle size={36} className="text-red-500 mb-2" />
                <h4 className="ui-title text-red-700 font-semibold mb-1">Rendering Encountered Error</h4>
                <p className="text-red-600 text-sm max-w-xs">{generationError || 'Failed to complete video output.'}</p>
                <button 
                  type="button" 
                  onClick={handleGenerate} 
                  className="ui-btn ui-btn--secondary ui-btn--sm mt-3"
                >
                  Retry Render
                </button>
              </div>
            )}
          </div>
        </section>
        <section className="studio__panel studio__panel--right" aria-label="History and runs">
          <h2 className="ui-title flex items-center gap-1.5 font-semibold text-neutral-700 mb-3">
            <History size={16} /> Generation History
          </h2>
          {jobs.length === 0 ? (
            <p className="ui-muted text-sm text-center py-6">No previous renders recorded.</p>
          ) : (
            <ol className="studio__history divide-y divide-neutral-100 overflow-y-auto max-h-[500px]">
              {jobs.map((j) => (
                <li 
                  key={j.id} 
                  onClick={() => handleJobClick(j)}
                  className="studio__historyItem p-2 hover:bg-neutral-50 cursor-pointer rounded transition flex flex-col gap-1.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span 
                      className={`ui-badge text-xs px-1.5 py-0.5 rounded font-mono ${
                        j.status === 'SUCCEEDED' ? 'ui-badge--good' :
                        j.status === 'FAILED' ? 'ui-badge--bad' :
                        'ui-badge--neutral'
                      }`}
                    >
                      {j.status}
                    </span>
                    <small className="ui-muted font-mono text-[10px]">
                      {new Date(j.createdAt).toLocaleTimeString()}
                    </small>
                  </div>
                  <strong className="text-xs text-neutral-800 line-clamp-2 font-normal leading-relaxed">
                    {j.prompt}
                  </strong>
                  <span className="text-[10px] text-neutral-500 font-medium">
                    {j.costCredits} credits · ID: {j.id.slice(0, 8)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
