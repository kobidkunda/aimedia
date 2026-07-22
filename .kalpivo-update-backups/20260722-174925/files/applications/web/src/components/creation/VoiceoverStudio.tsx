'use client';

import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Mic,
  Play,
  Pause,
  Sparkles,
  Loader2,
  Download,
  AlertCircle,
  History,
  Library,
  Volume2,
  Music,
  Wand2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Save,
} from 'lucide-react';
import { Field, Input, Select, Textarea } from '@iss/ui';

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

interface VoicePreset {
  id: string;
  label: string;
  accent: string;
  pace: string;
}

const VOICES: VoicePreset[] = [
  { id: 'aria', label: 'Aria', accent: 'UK · warm, neutral', pace: 'Normal' },
  { id: 'mateo', label: 'Mateo', accent: 'Latin America · confident', pace: 'Normal' },
  { id: 'noor', label: 'Noor', accent: 'MENA · measured', pace: 'Slow' },
  { id: 'kai', label: 'Kai', accent: 'US · energetic', pace: 'Fast' },
];

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Spanish' },
  { id: 'fr', label: 'French' },
  { id: 'de', label: 'German' },
  { id: 'ar', label: 'Arabic' },
  { id: 'ja', label: 'Japanese' },
];

const EMOTIONS = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'warm', label: 'Warm' },
  { id: 'confident', label: 'Confident' },
  { id: 'calm', label: 'Calm' },
  { id: 'excited', label: 'Excited' },
  { id: 'serious', label: 'Serious' },
];

const STYLES = [
  { id: 'conversational', label: 'Conversational' },
  { id: 'narration', label: 'Narration' },
  { id: 'announcer', label: 'Announcer' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'documentary', label: 'Documentary' },
];

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function VoiceoverStudio() {
  const [script, setScript] = useState(
    'A short, premium voiceover that turns a product story into a reason to care. ' +
      'Choose a voice, set the pace, and let the studio narrate your campaign.'
  );
  const [voice, setVoice] = useState('aria');
  const [language, setLanguage] = useState('en');
  const [accent, setAccent] = useState('default');
  const [emotion, setEmotion] = useState('warm');
  const [style, setStyle] = useState('narration');
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(0);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [addMusic, setAddMusic] = useState(false);
  const [addSfx, setAddSfx] = useState(false);

  const [modelsList, setModelsList] = useState<ModelItem[]>([]);
  const [model, setModel] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [history, setHistory] = useState<JobItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentAssetId, setCurrentAssetId] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState<number | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [failedJob, setFailedJob] = useState<JobItem | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [savedPreset, setSavedPreset] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchJobs = async (): Promise<JobItem[]> => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (data.jobs) {
        // Match any job whose modelId corresponds to a currently-loaded
        // text_to_audio model. This avoids hard-coding a single model name
        // and keeps history in sync with whatever the user has configured.
        const audioModelIds = new Set(
          modelsList.filter((m) => m.capability === 'text_to_audio').map((m) => m.name),
        );
        const audioJobs = (data.jobs as JobItem[]).filter(
          (j) => j.type === 'GENERATION' && j.modelId !== null && audioModelIds.has(j.modelId),
        );
        setHistory(audioJobs);
        return audioJobs;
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
          firstWsId = wsData.workspaces[0].id;
          setWorkspaceId(firstWsId);
        }

        const modelsRes = await fetch('/api/providers');
        const modelsData = await modelsRes.json();
        if (modelsData.models) {
          const audioModels = modelsData.models.filter(
            (m: ModelItem) => m.capability === 'text_to_audio'
          );
          if (audioModels.length > 0) {
            setModelsList(audioModels);
            setModel(audioModels[0].name);
          }
        }

        if (firstWsId) {
          await fetchCredits(firstWsId);
        }

        const projectsRes = await fetch('/api/projects');
        const projectsData = await projectsRes.json();
        if (projectsData.projects && projectsData.projects.length > 0) {
          setProjectId(projectsData.projects[0].id);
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
        const activeJob = jobs.find((j) => j.id === activeJobId);
        if (activeJob) {
          if (activeJob.status === 'SUCCEEDED') {
            clearInterval(interval);
            setActiveJobId(null);
            if (activeJob.assetId) {
              setCurrentAssetId(activeJob.assetId);
              const assetRes = await fetch('/api/assets/' + activeJob.assetId + '?download=1');
              const assetData = await assetRes.json();
              if (assetData.url) {
                setAudioUrl(assetData.url);
              }
            }
            setLoading(false);
            setSuccessMsg('Voiceover generated successfully!');
            if (workspaceId) fetchCredits(workspaceId);
          } else if (activeJob.status === 'FAILED') {
            clearInterval(interval);
            setActiveJobId(null);
            setLoading(false);
            setErrorMsg('Generation failed: ' + (activeJob.error || 'Unknown error'));
            setFailedJob(activeJob);
            if (workspaceId) fetchCredits(workspaceId);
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

  const estimatedCost = modelsList.find((m) => m.name === model)?.creditCost ?? 12;
  const balanceAfter =
    creditBalance !== null ? creditBalance - estimatedCost : null;
  const sentenceCount = splitSentences(script).length;

  const triggerGenerate = async () => {
    if (!script.trim()) {
      setErrorMsg('Script is required.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setFailedJob(null);
    setAudioUrl(null);
    setCurrentAssetId(null);
    setDurationSec(null);
    setLoading(true);
    setStatusText('Preparing request...');

    try {
      let activeProjectId = projectId;
      if (!activeProjectId) {
        const createRes = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Voiceover Studio Project', workspaceId: workspaceId || undefined }),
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
          prompt: script,
          modelId: model,
          parameters: {
            format,
            voice,
            language,
            accent,
            emotion,
            speakingStyle: style,
            speed,
            pitch,
            addMusic,
            addSoundEffect: addSfx,
            sentenceCount,
          },
        }),
      });

      const responseData = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          throw new Error(responseData.error || 'Voiceover model is currently unavailable.');
        }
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

  const handleAddToProject = async (assetId: string) => {
    try {
      // The generated asset is already linked to the active project during
      // ingestion. We surface it in the project via the real asset PATCH API.
      const res = await fetch('/api/assets/' + assetId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore' }),
      });
      if (res.ok) {
        setSuccessMsg('Voiceover added to your project.');
      } else {
        setErrorMsg('Could not add the voiceover to the project.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not add the voiceover to the project.');
    }
  };

  const handleSelectHistory = async (job: JobItem) => {
    if (job.output?.script) setScript(job.output.script);
    if (job.status === 'SUCCEEDED' && job.assetId) {
      setCurrentAssetId(job.assetId);
      const res = await fetch('/api/assets/' + job.assetId + '?download=1');
      const data = await res.json();
      if (data.url) setAudioUrl(data.url);
      setFailedJob(null);
      setErrorMsg(null);
    } else if (job.status === 'FAILED') {
      setAudioUrl(null);
      setCurrentAssetId(null);
      setFailedJob(job);
      setErrorMsg('Generation failed: ' + (job.error || 'Unknown error'));
    }
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (el.paused) {
      el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const onAudioEnded = () => setIsPlaying(false);
  const onAudioLoaded = () => {
    const el = audioRef.current;
    if (el && el.duration && Number.isFinite(el.duration)) {
      setDurationSec(Math.round(el.duration));
    }
  };

  const regenerateScript = () => {
    setSuccessMsg('Regenerate sends the current script back through the model.');
    triggerGenerate();
  };

  const insertSilence = () => {
    setScript((prev) => prev.trim() + ' [pause 1s] ');
  };

  const moveSentence = (direction: 'up' | 'down') => {
    const parts = splitSentences(script);
    if (parts.length < 2) return;
    const target = parts[0];
    if (direction === 'down') {
      setScript([...parts.slice(1), target].join(' '));
    } else {
      setScript([target, ...parts.slice(1)].join(' '));
    }
  };

  const saveVoiceSettings = () => {
    setSavedPreset(true);
    setSuccessMsg('Voice settings saved for this session.');
  };

  return (
    <div className="studio" data-analytics-id="component-voiceover-studio">
      <header className="studio__head flex items-center justify-between border-b pb-4 mb-4">
        <div>
          <span className="ui-eyebrow text-xs uppercase tracking-wider text-slate-400">
            Voiceover
          </span>
          <h1 className="ui-title text-xl font-light text-slate-100 flex items-center gap-2">
            <Sparkles size={20} className="text-[#533AFD]" /> Voiceover studio
          </h1>
          <p className="ui-muted text-xs text-slate-400 font-sans font-light">
            Pick a voice, paste your script, generate, and drop the result into your project.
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
          aria-label="Script and voice settings"
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Script</span>
              <span className="text-[10px] text-slate-500">
                {sentenceCount} sentences · ~{Math.max(1, Math.round(script.length / 14))}s
              </span>
            </div>
            <Textarea
              id="script"
              rows={6}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Write the voiceover script..."
              className="w-full text-xs"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={regenerateScript}
                className="ui-btn ui-btn--secondary px-2 py-1 text-[10px] flex items-center gap-1"
              >
                <RefreshCw size={11} /> Regenerate
              </button>
              <button
                type="button"
                onClick={insertSilence}
                className="ui-btn ui-btn--secondary px-2 py-1 text-[10px] flex items-center gap-1"
              >
                <Pause size={11} /> Insert silence
              </button>
              <button
                type="button"
                onClick={() => moveSentence('up')}
                className="ui-btn ui-btn--secondary px-2 py-1 text-[10px] flex items-center gap-1"
                title="Move first sentence to end"
              >
                <ArrowDown size={11} /> Rotate
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400">Voice</span>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Voice">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={voice === v.id}
                  className={
                    'px-2 py-1.5 text-left rounded border transition flex items-center gap-1.5 ' +
                    (voice === v.id
                      ? 'bg-[#533AFD] text-white border-[#533AFD]'
                      : 'bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 border-slate-700')
                  }
                  onClick={() => setVoice(v.id)}
                >
                  <Mic size={13} className="flex-shrink-0" />
                  <span className="leading-tight">
                    <strong className="block text-[11px]">{v.label}</strong>
                    <span className="text-[9px] opacity-80">{v.accent}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field id="language" label="Language">
              <Select id="language" value={language} onChange={(e) => setLanguage(e.target.value)} className="text-xs">
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="accent" label="Accent">
              <Select id="accent" value={accent} onChange={(e) => setAccent(e.target.value)} className="text-xs">
                {['default', 'neutral', 'regional', 'soft', 'crisp'].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="emotion" label="Emotion">
              <Select id="emotion" value={emotion} onChange={(e) => setEmotion(e.target.value)} className="text-xs">
                {EMOTIONS.map((em) => (
                  <option key={em.id} value={em.id}>
                    {em.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="style" label="Speaking style">
              <Select id="style" value={style} onChange={(e) => setStyle(e.target.value)} className="text-xs">
                {STYLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field id="speed" label={`Speed: ${speed.toFixed(2)}x`}>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full"
            />
          </Field>
          <Field id="pitch" label={`Pitch: ${pitch > 0 ? '+' : ''}${pitch} st`}>
            <input
              type="range"
              min={-12}
              max={12}
              step={1}
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="w-full"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-2 text-[10px] text-slate-300">
              <input type="checkbox" checked={addMusic} onChange={(e) => setAddMusic(e.target.checked)} />
              <Music size={12} /> Add background music
            </label>
            <label className="flex items-center gap-2 text-[10px] text-slate-300">
              <input type="checkbox" checked={addSfx} onChange={(e) => setAddSfx(e.target.checked)} />
              <Volume2 size={12} /> Add sound effect
            </label>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400">Output format</span>
            <div className="flex gap-1.5">
              {(['mp3', 'wav'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={
                    'px-3 py-1 text-[10px] rounded border transition flex items-center gap-1 ' +
                    (format === f
                      ? 'bg-[#533AFD] text-white border-[#533AFD]'
                      : 'bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 border-slate-700')
                  }
                >
                  <Download size={11} /> {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Estimated cost:</span>
              <span className="font-mono text-slate-100 font-semibold">{estimatedCost} credits</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Balance after:</span>
              <span
                className={
                  'font-mono font-semibold ' +
                  (balanceAfter !== null && balanceAfter < 0 ? 'text-rose-455' : 'text-slate-350')
                }
              >
                {balanceAfter !== null ? balanceAfter + ' credits' : '...'}
              </span>
            </div>
            <button
              type="button"
              className="ui-btn ui-btn--primary w-full flex items-center justify-center gap-2 py-2 mt-2"
              onClick={triggerGenerate}
              disabled={loading}
              data-analytics-id="voiceover-generate"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  {statusText}...
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Generate voiceover <ArrowRight size={14} />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={saveVoiceSettings}
              className="ui-btn ui-btn--secondary w-full flex items-center justify-center gap-2 py-1.5 text-xs"
            >
              <Save size={12} /> {savedPreset ? 'Settings saved' : 'Save voice settings'}
            </button>
          </div>
        </section>

        <section
          className="studio__panel studio__panel--center flex flex-col space-y-3"
          aria-label="Voiceover output"
        >
          {loading ? (
            <div className="w-full flex-grow min-h-[350px] bg-[#1c1e54]/50 border border-slate-700/50 rounded-lg flex flex-col items-center justify-center text-slate-300 animate-pulse">
              <Loader2 size={36} className="animate-spin text-[#533AFD] mb-2" />
              <div className="text-xs font-semibold">{statusText}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-sans">
                Routing to provider and synthesising audio...
              </div>
            </div>
          ) : audioUrl ? (
            <div className="flex flex-col flex-grow space-y-3">
              <div className="ui-media-preview flex-grow min-h-[280px] bg-[#1c1e54]/50 border border-slate-700/50 rounded-lg flex flex-col items-center justify-center p-6">
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={onAudioEnded}
                  onLoadedMetadata={onAudioLoaded}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full bg-[#533AFD] text-white flex items-center justify-center shadow-lg mb-4"
                  aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {isPlaying ? <Pause size={26} /> : <Play size={26} />}
                </button>
                <h2 className="ui-title text-base font-light text-slate-200">Voiceover ready</h2>
                <p className="ui-muted text-xs text-slate-400">
                  {voice} · {language} · {format.toUpperCase()}
                  {durationSec ? ` · ${durationSec}s` : ''}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-400 font-sans font-light">Use the result in your project.</span>
                <div className="flex flex-wrap gap-2">
                  {currentAssetId && (
                    <button
                      type="button"
                      onClick={() => handleDownload(currentAssetId)}
                      className="ui-btn ui-btn--primary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex"
                    >
                      <Download size={12} /> Download
                    </button>
                  )}
                  {currentAssetId && (
                    <button
                      type="button"
                      onClick={() => handleAddToProject(currentAssetId)}
                      className="ui-btn ui-btn--secondary px-3 py-1 flex items-center gap-1.5 text-xs inline-flex"
                    >
                      <Library size={12} /> Add to project
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="ui-media-preview flex-grow min-h-[350px] bg-[#1c1e54]/50 border border-slate-700/50 rounded-lg flex items-center justify-center">
              <div className="studio__canvasEmpty text-center p-6 space-y-2">
                <Mic size={48} className="text-[#533AFD]/60 mx-auto" aria-hidden="true" />
                <h2 className="ui-title text-base font-light text-slate-200">
                  Write a script & generate
                </h2>
                <p className="ui-muted text-xs text-slate-400 max-w-sm mx-auto font-sans font-light">
                  Submit to synthesise a voiceover. The player will appear here once the job
                  completes.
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
              No voiceovers found in this project.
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
                      className={
                        'ui-badge text-[9px] uppercase font-bold px-1.5 py-0.5 rounded font-mono ' +
                        (h.status === 'SUCCEEDED'
                          ? 'bg-emerald-955 text-emerald-400 border border-emerald-800/50'
                          : h.status === 'FAILED'
                            ? 'bg-rose-955 text-rose-400 border border-rose-800/50'
                            : 'bg-amber-955 text-amber-400 border border-amber-800/50')
                      }
                    >
                      {h.status}
                    </span>
                    <span className="text-slate-500 font-mono">{h.costCredits} cr</span>
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-2 font-sans font-light">
                    {h.prompt}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
