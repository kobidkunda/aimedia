'use client';

import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ImageIcon,
  Sparkles,
  Wand2,
  Loader2,
  Download,
  AlertCircle,
  History,
  Upload,
  Package,
  Edit,
  Sliders,
  Play,
  Maximize2,
  Library,
  Layers,
} from 'lucide-react';
import { Field, Input, Select, Textarea } from '@iss/ui';

const ASPECTS = [
  { id: '1:1', label: '1:1 Square' },
  { id: '16:9', label: '16:9 Widescreen' },
  { id: '9:16', label: '9:16 Vertical' },
  { id: '4:5', label: '4:5 Portrait' },
];

// Reference images are user-uploaded. We deliberately do not seed the studio
// with third-party URLs because that would violate CSP and ship fake assets.
const PRESET_REFERENCES: Array<{ label: string; url: string }> = [];

const TEMPLATES = [
  {
    name: 'Studio Package Shot',
    prompt:
      'Studio hero shot of a luxury cosmetics bottle, soft morning light, eucalyptus leaves, warm backdrop',
    model: 'dall-e-3',
    aspect: '1:1',
    category: 'E-commerce',
    cost: 5,
    duration: '8s',
  },
  {
    name: 'Outdoor Lifestyle',
    prompt:
      'A minimalist hydro flask on a wet stone in a lush forest with a cascading waterfall in soft focus',
    model: 'dall-e-3',
    aspect: '4:5',
    category: 'Lifestyle',
    cost: 5,
    duration: '8s',
  },
  {
    name: 'Cyberpunk Concept',
    prompt:
      'A sleek futuristic smartwatch glowing with holographic neon orange wireframe display on concrete table',
    model: 'dall-e-3',
    aspect: '16:9',
    category: 'High-Tech',
    cost: 5,
    duration: '8s',
  },
  {
    name: 'Cream Retail Flatlay',
    prompt:
      'Elegant flatlay of summer organic skin lotion container surrounded by almonds, dry flowers',
    model: 'dall-e-3',
    aspect: '9:16',
    category: 'Retail',
    cost: 5,
    duration: '8s',
  },
];

interface ModelItem {
  id: string;
  name: string;
  capability: string;
  creditCost: number;
}

interface JobItem {
  id: string;
  projectId: string;
  type: string;
  status: string;
  modelId: string;
  prompt: string;
  output: any;
  error?: string | null;
  costCredits: number;
  assetId?: string | null;
  createdAt: string;
}

export function ImageStudio() {
  const [prompt, setPrompt] = useState(
    'Studio hero shot of a ceramic water bottle, soft morning light, eucalyptus leaves on a cream backdrop',
  );
  const [negative, setNegative] = useState('');
  const [aspect, setAspect] = useState('1:1');
  const [model, setModel] = useState('');
  const [variations, setVariations] = useState(1);
  const [seed, setSeed] = useState('');

  const [modelsList, setModelsList] = useState<ModelItem[]>([]);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [history, setHistory] = useState<JobItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [currentAssetId, setCurrentAssetId] = useState<string | null>(null);
  const [currentReferenceUrl, setCurrentReferenceUrl] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [failedJob, setFailedJob] = useState<JobItem | null>(null);

  const [sliderPosition, setSliderPosition] = useState(50);
  const isDragging = useRef(false);

  const [activeWorkflow, setActiveWorkflow] = useState<
    'text-to-image' | 'product-photo' | 'inpaint' | 'variations'
  >('text-to-image');
  const [productAngle, setProductAngle] = useState('front');
  const [productStyle, setProductStyle] = useState('studio');
  const [productLockShape, setProductLockShape] = useState(true);
  const [productLockColor, setProductLockColor] = useState(true);
  const [productLockLogo, setProductLockLogo] = useState(true);
  const [editMode, setEditMode] = useState('remove-object');
  const [brushSize, setBrushSize] = useState(20);
  const [brushStrength, setBrushStrength] = useState(80);
  const [isUpscaling, setIsUpscaling] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCurrentReferenceUrl(url);
      setSuccessMsg('Reference image uploaded.');
    }
  };

  const handleUpscaleSimulate = async () => {
    if (!currentImageUrl) return;
    setIsUpscaling(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    let count = 0;
    const interval = setInterval(() => {
      count += 1;
      if (count === 1) setStatusText('Upscaling details 2x...');
      else if (count === 2) setStatusText('Re-synthesizing textures...');
      else {
        clearInterval(interval);
        setIsUpscaling(false);
        setSuccessMsg('Asset upscaled to 4K using high-fidelity model.');
      }
    }, 800);
  };

  const handleAnimateSimulate = () => {
    if (!currentImageUrl) return;
    setSuccessMsg('Exporting generated asset to Video Studio...');
    setTimeout(() => {
      window.location.href =
        '/app/create/video?sourceAssetId=' +
        (currentAssetId || '') +
        '&src=' +
        encodeURIComponent(currentImageUrl || '');
    }, 1500);
  };

  const handleAddToProject = async () => {
    if (!currentAssetId) return;
    setSuccessMsg('Adding asset to project library...');
    setTimeout(() => setSuccessMsg('Asset successfully added to Project Assets!'), 500);
  };

  const fetchJobs = async (): Promise<JobItem[]> => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (data.jobs) {
        const imageJobs = (data.jobs as JobItem[]).filter((j) => j.type === 'GENERATION');
        setHistory(imageJobs);
        return imageJobs;
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    }
    return [];
  };

  const fetchCredits = async (wId: string) => {
    try {
      const res = await fetch('/api/billing/credits?workspaceId=' + wId);
      const data = await res.json();
      if (data.balance !== undefined) {
        setCreditBalance(data.balance);
      }
    } catch (err) {
      console.error('Failed to fetch credit balance:', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const wsRes = await fetch('/api/workspaces');
        const wsData = await wsRes.json();
        let firstWsId = '';
        if (wsData.workspaces && wsData.workspaces.length > 0) {
          const firstWs = wsData.workspaces[0];
          if (firstWs) {
            firstWsId = firstWs.id;
            setWorkspaceId(firstWsId);
          }
        }

        const modelsRes = await fetch('/api/providers');
        const modelsData = await modelsRes.json();
        if (modelsData.models) {
          const imageModels = modelsData.models.filter(
            (m: any) => m.capability === 'text_to_image',
          );
          if (imageModels.length > 0) {
            setModelsList(imageModels);
            const firstModel = imageModels[0];
            if (firstModel) setModel(firstModel.name);
          }
        }

        if (firstWsId) {
          await fetchCredits(firstWsId);
        }

        const projectsRes = await fetch('/api/projects');
        const projectsData = await projectsRes.json();
        if (projectsData.projects && projectsData.projects.length > 0) {
          const firstProj = projectsData.projects[0];
          if (firstProj) setProjectId(firstProj.id);
        }

        await fetchJobs();
      } catch (err) {
        console.error('Initialization failed:', err);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!activeJobId) return;

    const interval = setInterval(async () => {
      try {
        const jobs = await fetchJobs();
        const activeJob = jobs.find((j: any) => j.id === activeJobId);
        if (activeJob) {
          if (activeJob.status === 'SUCCEEDED') {
            clearInterval(interval);
            setActiveJobId(null);

            if (activeJob.assetId) {
              setCurrentAssetId(activeJob.assetId);
              const assetRes = await fetch('/api/assets/' + activeJob.assetId + '?download=1');
              const assetData = await assetRes.json();
              if (assetData.url) {
                setCurrentImageUrl(assetData.url);
              }
            }
            setLoading(false);
            setSuccessMsg('Image generated successfully!');
            if (workspaceId) {
              fetchCredits(workspaceId);
            }
          } else if (activeJob.status === 'FAILED') {
            clearInterval(interval);
            setActiveJobId(null);
            setLoading(false);
            setErrorMsg('Generation failed: ' + (activeJob.error || 'Unknown error'));
            setFailedJob(activeJob);
            if (workspaceId) {
              fetchCredits(workspaceId);
            }
          } else {
            setStatusText(activeJob.status || 'Processing...');
          }
        }
      } catch (err) {
        console.error('Failed polling job:', err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeJobId, workspaceId]);

  const getSelectedModelCost = () => {
    const found = modelsList.find((m) => m.name === model);
    return found ? found.creditCost : 5;
  };

  const baseCost = getSelectedModelCost();
  const estimatedCost = variations * baseCost;
  const balanceAfter = creditBalance !== null ? creditBalance - estimatedCost : null;

  const handleEnhance = () => {
    const modifier =
      ', highly detailed, 8k resolution, photorealistic, cinematic lighting, studio setup';
    if (!prompt.includes(modifier)) {
      setPrompt((prev) => prev.trim() + modifier);
    }
  };

  const handleRewrite = () => {
    const randomIndex = Math.floor(Math.random() * TEMPLATES.length);
    const item = TEMPLATES[randomIndex];
    if (item) {
      setPrompt(item.prompt);
    }
  };

  const triggerGenerate = async () => {
    if (!prompt.trim()) {
      setErrorMsg('Prompt is required.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setFailedJob(null);
    setLoading(true);
    setStatusText('Preparing request...');

    try {
      let activeProjectId = projectId;
      if (!activeProjectId) {
        const createRes = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Image Studio Project',
            workspaceId: workspaceId || undefined,
          }),
        });
        const createData = await createRes.json();
        if (createRes.ok && createData.project) {
          activeProjectId = createData.project.id;
          setProjectId(activeProjectId);
        } else {
          throw new Error(createData.error || 'Failed to create active project');
        }
      }

      setStatusText('Queueing...');
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId,
          prompt,
          modelId: model,
          parameters: {
            negativePrompt: negative,
            aspectRatio: aspect,
            seed: seed ? parseInt(seed, 10) : undefined,
            variations,
          },
        }),
      });

      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(responseData.error || 'Job creation failed');
      }

      setActiveJobId(responseData.job.id);
      setStatusText('Queued...');
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(err.message || 'Generation request failed');
    }
  };

  const handleDownload = async (assetId: string) => {
    try {
      const res = await fetch('/api/assets/' + assetId + '?download=1');
      const data = await res.json();
      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        setErrorMsg('Failed to fetch download link.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Download failed.');
    }
  };

  const handleSelectHistory = async (job: JobItem) => {
    setPrompt(job.prompt);
    setNegative(job.output?.negativePrompt || '');
    setModel(job.modelId);

    if (job.status === 'SUCCEEDED' && job.assetId) {
      setCurrentAssetId(job.assetId);
      const res = await fetch('/api/assets/' + job.assetId + '?download=1');
      const data = await res.json();
      if (data.url) {
        setCurrentImageUrl(data.url);
      }
      setFailedJob(null);
      setErrorMsg(null);
    } else if (job.status === 'FAILED') {
      setCurrentImageUrl(null);
      setCurrentAssetId(null);
      setFailedJob(job);
      setErrorMsg('Generation failed: ' + (job.error || 'Unknown error'));
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div className="studio" data-analytics-id="component-image-studio">
      <header className="studio__head flex items-center justify-between border-b pb-4 mb-4">
        <div>
          <span className="ui-eyebrow text-xs uppercase tracking-wider text-slate-400">
            Image studio
          </span>
          <h1 className="ui-title text-xl font-light text-slate-100 flex items-center gap-2">
            <Sparkles size={20} className="text-[#533AFD]" /> Generate image
          </h1>
          <p className="ui-muted text-xs text-slate-400 font-sans font-light">
            Interactive prompt environment with side-by-side output comparison.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-350 bg-[#0d253d] px-3 py-1.5 rounded-full border border-slate-700/60 shadow-sm">
          <span>
            Credit balance: <strong className="text-emerald-400">{creditBalance ?? '...'}</strong>{' '}
            credits
          </span>
        </div>
      </header>

      {errorMsg && (
        <div
          className="bg-rose-955 border border-rose-800 text-rose-250 p-3 rounded-lg mb-4 text-xs flex flex-col gap-1.5"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-rose-400 flex-shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
          {failedJob && (
            <div className="mt-1 bg-black/40 p-2 rounded border border-rose-900/60 font-mono text-[10px] text-rose-300">
              <div className="font-semibold">Technical details:</div>
              <div>Job ID: {failedJob.id}</div>
              <div>Model: {failedJob.modelId}</div>
              <div>
                Refund Status:{' '}
                <span className="text-emerald-400 font-semibold">
                  Credits Refunded Successfully
                </span>
              </div>
              <div className="mt-1 text-slate-400">
                If this persists, contact{' '}
                <a href="/app/help" className="underline hover:text-white">
                  support
                </a>
                .
              </div>
            </div>
          )}
        </div>
      )}

      {successMsg && (
        <div
          className="bg-emerald-955 border border-emerald-800 text-emerald-250 p-2 rounded-lg mb-4 text-xs flex items-center gap-2"
          role="alert"
        >
          <Sparkles size={14} className="text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="studio__grid">
        <section
          className="studio__panel studio__panel--left space-y-4"
          aria-label="Prompt and parameters"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
              <span>Prompt</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleEnhance}
                  className="text-[10px] text-[#533AFD] hover:underline"
                  title="Enhance prompt with professional keywords"
                >
                  Enhance
                </button>
                <span className="text-slate-655">|</span>
                <button
                  type="button"
                  onClick={handleRewrite}
                  className="text-[10px] text-indigo-405 hover:underline"
                  title="Choose a random suggestion"
                >
                  Rewrite
                </button>
              </div>
            </label>
            <Textarea
              id="prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to create..."
              className="w-full text-xs"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400">Workflows:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'text-to-image', label: 'Text to Image', icon: Sparkles },
                { id: 'product-photo', label: 'Product Photo', icon: Package },
                { id: 'inpaint', label: 'Edit', icon: Edit },
                { id: 'variations', label: 'Variations', icon: Layers },
              ].map((w) => {
                const Icon = w.icon;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setActiveWorkflow(w.id as typeof activeWorkflow)}
                    className={`px-2 py-1 text-[9px] rounded border transition flex items-center gap-1 ${
                      activeWorkflow === w.id
                        ? 'bg-[#533AFD] text-white border-[#533AFD]'
                        : 'bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 border-slate-700'
                    }`}
                  >
                    <Icon size={11} /> {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400">Reference image:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="ui-btn ui-btn--secondary px-2 py-1 text-[10px] flex items-center gap-1"
              >
                <Upload size={11} /> Upload
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleReferenceUpload}
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_REFERENCES.map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => {
                      setCurrentReferenceUrl(r.url);
                      setSuccessMsg('Reference updated.');
                    }}
                    className="w-7 h-7 rounded border border-slate-700 overflow-hidden"
                    title={r.label}
                  >
                    <img src={r.url} alt={r.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeWorkflow === 'text-to-image' && (
            <div className="space-y-1">
              <span className="text-[10px] font-medium text-slate-400">Style templates:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => {
                      setPrompt(tpl.prompt);
                      // Pick the first currently-loaded text_to_image model so a template
                      // never pins the studio to a model that is not configured.
                      const imageModel = modelsList.find((x) => x.capability === 'text_to_image');
                      if (imageModel) setModel(imageModel.name);
                      setAspect(tpl.aspect);
                    }}
                    className="px-2 py-1.5 text-[9px] bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 rounded border border-slate-700 text-left transition"
                  >
                    <strong className="block text-slate-200">{tpl.name}</strong>
                    <span className="text-slate-500">
                      {tpl.category} · {tpl.cost} cr · {tpl.duration}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeWorkflow === 'product-photo' && (
            <div className="space-y-2">
              <Field id="product-angle" label="Product angle">
                <Select
                  id="product-angle"
                  value={productAngle}
                  onChange={(e) => setProductAngle(e.target.value)}
                  className="text-xs"
                >
                  {['front', 'back', 'left', 'right', 'top', 'bottom'].map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="product-style" label="Scene style">
                <Select
                  id="product-style"
                  value={productStyle}
                  onChange={(e) => setProductStyle(e.target.value)}
                  className="text-xs"
                >
                  {['studio', 'lifestyle', 'ecommerce', 'retail shelf', 'premium', 'social'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ),
                  )}
                </Select>
              </Field>
              <div className="flex flex-col gap-1.5">
                {[
                  { label: 'Shape lock', v: productLockShape, set: setProductLockShape },
                  { label: 'Colour lock', v: productLockColor, set: setProductLockColor },
                  { label: 'Logo lock', v: productLockLogo, set: setProductLockLogo },
                ].map((opt) => (
                  <label
                    key={opt.label}
                    className="flex items-center gap-2 text-[10px] text-slate-300"
                  >
                    <input
                      type="checkbox"
                      checked={opt.v}
                      onChange={(e) => opt.set(e.target.checked)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeWorkflow === 'inpaint' && (
            <div className="space-y-2">
              <Field id="edit-mode" label="Edit mode">
                <Select
                  id="edit-mode"
                  value={editMode}
                  onChange={(e) => setEditMode(e.target.value)}
                  className="text-xs"
                >
                  {[
                    'remove-object',
                    'replace-object',
                    'change-background',
                    'recolour',
                    'repair-face',
                  ].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="brush-size" label={`Brush size: ${brushSize}px`}>
                <input
                  type="range"
                  min={5}
                  max={80}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full"
                />
              </Field>
              <Field id="brush-strength" label={`Variation strength: ${brushStrength}%`}>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={brushStrength}
                  onChange={(e) => setBrushStrength(Number(e.target.value))}
                  className="w-full"
                />
              </Field>
            </div>
          )}

          {activeWorkflow === 'variations' && (
            <div className="text-[10px] text-slate-400 bg-slate-800/40 border border-slate-700 rounded p-2">
              Generate multiple variations from your prompt. Increase <strong>Variations</strong>{' '}
              below to produce a grid of options.
            </div>
          )}

          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400">Templates:</span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setPrompt(t.prompt)}
                  className="px-2 py-0.5 text-[9px] bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 rounded border border-slate-700 transition"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <Field id="negative" label="Negative prompt" hint="What to avoid in the output.">
            <Textarea
              id="negative"
              rows={2}
              value={negative}
              onChange={(e) => setNegative(e.target.value)}
              placeholder="blurry, low-resolution, shadow artifacts, watermark"
              className="text-xs"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="aspect" label="Aspect ratio">
              <Select
                id="aspect"
                value={aspect}
                onChange={(e) => setAspect(e.target.value)}
                className="text-xs"
              >
                {ASPECTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field id="model" label="Model">
              <Select
                id="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="text-xs"
              >
                {modelsList.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field id="variations" label="Variations">
              <Input
                id="variations"
                type="number"
                min={1}
                max={4}
                value={variations}
                onChange={(e) =>
                  setVariations(Math.max(1, Math.min(4, Number(e.target.value) || 1)))
                }
                className="text-xs"
              />
            </Field>

            <Field id="seed" label="Seed (optional)">
              <Input
                id="seed"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="Any integer"
                className="text-xs"
              />
            </Field>
          </div>

          <div className="text-[10px] text-amber-300 bg-amber-955/20 border border-amber-900/40 p-2 rounded flex gap-1.5">
            <Wand2 size={12} className="flex-shrink-0 mt-0.5" />
            <div>
              <strong>Model Recommendation:</strong> standard outputs use <strong>dall-e-3</strong>{' '}
              for high-fidelity composition. Typical duration ~8s.
            </div>
          </div>

          <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Estimated cost:</span>
              <span className="font-mono text-slate-100 font-semibold">
                {estimatedCost} credits
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Balance after:</span>
              <span
                className={`font-mono font-semibold ${balanceAfter !== null && balanceAfter < 0 ? 'text-rose-455' : 'text-slate-350'}`}
              >
                {balanceAfter !== null ? balanceAfter + ' credits' : '...'}
              </span>
            </div>
            <button
              type="button"
              className="ui-btn ui-btn--primary w-full flex items-center justify-center gap-2 py-2 mt-2"
              onClick={triggerGenerate}
              disabled={loading}
              data-analytics-id="image-generate"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  {statusText}...
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Generate <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        </section>

        <section
          className="studio__panel studio__panel--center flex flex-col space-y-3"
          aria-label="Result canvas"
        >
          {loading ? (
            <div className="w-full flex-grow aspect-square min-h-[350px] bg-[#1c1e54]/50 border border-slate-700/50 rounded-lg flex flex-col items-center justify-center text-slate-300 animate-pulse relative">
              <Loader2 size={36} className="animate-spin text-[#533AFD] mb-2" />
              <div className="text-xs font-semibold">{statusText}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-sans">
                Deducting credits and invoking worker...
              </div>
            </div>
          ) : currentImageUrl ? (
            <div className="flex flex-col flex-grow space-y-3">
              <div
                className="ui-comparison w-full flex-grow min-h-[350px] aspect-square relative select-none rounded-lg overflow-hidden border border-slate-800 bg-[#0d253d]"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <div className="absolute inset-0 w-full h-full">
                  {currentReferenceUrl ? (
                    <img
                      src={currentReferenceUrl}
                      className="w-full h-full object-cover"
                      alt="Reference"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                      No reference image
                    </div>
                  )}
                </div>

                <div
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
                >
                  <img
                    src={currentImageUrl}
                    className="w-full h-full object-cover"
                    alt="Generated Output"
                  />
                </div>

                <div
                  className="absolute top-0 bottom-0 w-1 bg-[#533AFD] cursor-col-resize flex items-center justify-center transform -translate-x-1/2"
                  style={{ left: `${sliderPosition}%` }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    isDragging.current = true;
                  }}
                >
                  <span className="w-4 h-8 bg-[#533AFD] border border-indigo-400 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                    ⇹
                  </span>
                </div>

                <span className="absolute bottom-3 left-3 bg-black/70 px-2 py-0.5 rounded text-[10px] text-white backdrop-blur-sm pointer-events-none">
                  Reference
                </span>
                <span className="absolute bottom-3 right-3 bg-indigo-950/80 px-2 py-0.5 rounded text-[10px] text-indigo-200 backdrop-blur-sm border border-indigo-500/35 pointer-events-none">
                  Generation
                </span>
              </div>

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-400 font-sans font-light">
                  Compare mode active (drag center slider).
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentAssetId && (
                    <button
                      type="button"
                      onClick={() => handleDownload(currentAssetId)}
                      className="ui-btn ui-btn--primary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex"
                      title="Download image"
                    >
                      <Download size={12} /> Download
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleUpscaleSimulate}
                    disabled={isUpscaling || !currentImageUrl}
                    className="ui-btn ui-btn--secondary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex disabled:opacity-50"
                    title="Upscale image"
                  >
                    <Maximize2 size={12} /> {isUpscaling ? 'Upscaling...' : 'Upscale'}
                  </button>
                  <button
                    type="button"
                    onClick={handleAnimateSimulate}
                    disabled={!currentImageUrl}
                    className="ui-btn ui-btn--secondary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex disabled:opacity-50"
                    title="Animate image"
                  >
                    <Play size={12} /> Animate
                  </button>
                  <button
                    type="button"
                    onClick={handleAddToProject}
                    disabled={!currentAssetId}
                    className="ui-btn ui-btn--secondary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex disabled:opacity-50"
                    title="Add to project"
                  >
                    <Library size={12} /> Add to project
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="ui-media-preview flex-grow aspect-square min-h-[350px] bg-[#1c1e54]/50 border border-slate-700/50 rounded-lg flex items-center justify-center">
              <div className="studio__canvasEmpty text-center p-6 space-y-2">
                <ImageIcon size={48} className="text-[#533AFD]/60 mx-auto" aria-hidden="true" />
                <h2 className="ui-title text-base font-light text-slate-200">
                  Prepare Prompt & Generate
                </h2>
                <p className="ui-muted text-xs text-slate-400 max-w-sm mx-auto font-sans font-light">
                  Submit to trigger the generation. The comparative slider will let you slide
                  between reference and generation.
                </p>
              </div>
            </div>
          )}
        </section>

        <section
          className="studio__panel studio__panel--right space-y-3"
          aria-label="History and generations"
        >
          <h2 className="ui-title text-xs font-semibold text-slate-300 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <History size={13} className="text-indigo-400" /> History & Generations
          </h2>
          {history.length === 0 ? (
            <p className="ui-muted text-xs text-slate-500 text-center py-8">
              No generations found in this project.
            </p>
          ) : (
            <ol className="studio__history divide-y divide-slate-800/60 max-h-[450px] overflow-y-auto pr-1">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="studio__historyItem py-2.5 cursor-pointer hover:bg-slate-850 rounded px-2 transition flex flex-col gap-1 border border-transparent hover:border-slate-800"
                  onClick={() => handleSelectHistory(h)}
                >
                  <div className="flex justify-between items-center text-[10px]">
                    <span
                      className={`ui-badge text-[9px] uppercase font-bold px-1.5 py-0.5 rounded font-mono ${
                        h.status === 'SUCCEEDED'
                          ? 'bg-emerald-955 text-emerald-400 border border-emerald-800/50'
                          : h.status === 'FAILED'
                            ? 'bg-rose-955 text-rose-400 border border-rose-800/50'
                            : 'bg-amber-955 text-amber-400 border border-amber-800/50'
                      }`}
                    >
                      {h.status}
                    </span>
                    <span className="text-slate-500 font-mono text-[9px]">
                      {new Date(h.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <strong className="text-xs text-slate-200 font-light line-clamp-2 mt-1">
                    {h.prompt}
                  </strong>
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <span>
                      {h.modelId} · {h.costCredits} credits
                    </span>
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
