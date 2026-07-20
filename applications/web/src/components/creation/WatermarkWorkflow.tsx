'use client';

import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Upload,
  ArrowLeft,
  RefreshCw,
  X,
  Eye,
  Download,
  Loader2,
  AlertTriangle,
  Check,
  SlidersHorizontal,
  ChevronDown,
  Server,
} from 'lucide-react';
import { Badge, Button, Field, Input, Progress, Select, StatusPill } from '@iss/ui';
import { WatermarkWorkerRequest, WatermarkWorkerEvent } from '@iss/contracts/watermark-browser-protocol';

type Stage = 'upload' | 'preparing' | 'detect' | 'remove' | 'export';
type UploadPhase = 'idle' | 'uploading' | 'finalizing' | 'preparing' | 'ready' | 'error';
type MediaKind = 'image' | 'video';

interface JobRow {
  id: string;
  projectId: string;
  type: string;
  status: string;
  modelId: string | null;
  prompt: string;
  output: { outputUrls?: string[] } | null;
  error?: string | null;
  errorCode?: string | null;
  stage?: string | null;
  progress?: number;
  costCredits: number;
  assetId?: string | null;
  createdAt: string;
}

const ACCEPTED_IMAGE = ['image/png', 'image/jpeg', 'image/webp'];
const ACCEPTED_VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALL_ACCEPTED = [...ACCEPTED_IMAGE, ...ACCEPTED_VIDEO];

function kindOf(mime: string): MediaKind {
  return mime.startsWith('video/') ? 'video' : 'image';
}

export function WatermarkWorkflow() {
  const [stage, setStage] = useState<Stage>('upload');
  const [owned, setOwned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('Watermark Removal');
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);
  const [availableCredits, setAvailableCredits] = useState<number | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [sourceKind, setSourceKind] = useState<MediaKind>('image');
  const [localSourceUrl, setLocalSourceUrl] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sourceAssetId, setSourceAssetId] = useState<string | null>(null);
  const [normalizedSourceUrl, setNormalizedSourceUrl] = useState<string | null>(null);
  const [uploadPhase, setUploadPhase] = useState<UploadPhase>('idle');
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [normalizationJobId, setNormalizationJobId] = useState<string | null>(null);
  const [normalizationError, setNormalizationError] = useState<string | null>(null);
  const [normalizationStuck, setNormalizationStuck] = useState(false);
  const [lastNormalizationStatus, setLastNormalizationStatus] = useState<string | null>(null);

  const [outputFormat, setOutputFormat] = useState('source');

  const [jobId, setJobId] = useState<string | null>(null);
  const [pollActive, setPollActive] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [jobProgress, setJobProgress] = useState(0);
  const [cleanedUrl, setCleanedUrl] = useState<string>('');
  const [cleanedKind, setCleanedKind] = useState<MediaKind>('image');
  const [resultAssetId, setResultAssetId] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50);

  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [jobTrayOpen, setJobTrayOpen] = useState(true);
  const [history, setHistory] = useState<JobRow[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDragging = useRef(false);

  const WATERMARK_COST = 6;

  const loadCredits = async () => {
    try {
      const wsRes = await fetch('/api/workspaces');
      const wsData = await wsRes.json();
      if (wsData.workspaces && wsData.workspaces.length > 0) {
        const wsId = wsData.workspaces[0].id;
        setWorkspaceId(wsId);
        const balanceRes = await fetch(`/api/billing/credits?workspaceId=${wsId}`);
        const balanceData = await balanceRes.json();
        setAvailableCredits(balanceData.balance ?? null);
      }
    } catch {
      /* offline fallback keeps the UI usable */
    }
  };

  const loadOrCreateProject = async (): Promise<string | null> => {
    try {
      const projRes = await fetch('/api/projects');
      if (projRes.ok) {
        const projData = await projRes.json();
        if (projData.projects && projData.projects.length > 0) {
          setProjectId(projData.projects[0].id);
          setProjectName(projData.projects[0].name);
          return projData.projects[0].id;
        }
      }
      const newProjRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Watermark Removal' }),
      });
      if (newProjRes.ok) {
        const newProjData = await newProjRes.json();
        setProjectId(newProjData.project.id);
        setProjectName(newProjData.project.name);
        return newProjData.project.id;
      }
    } catch {
      /* swallow */
    }
    return null;
  };

  useEffect(() => {
    loadCredits();
    loadOrCreateProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateFile = (file: File): string | null => {
    if (file.size === 0) return 'The selected file is empty.';
    if (file.size > 100 * 1024 * 1024) return 'Files must be under 100 MB.';
    if (!ALL_ACCEPTED.includes(file.type)) {
      return 'Unsupported file. Use PNG, JPEG, WebP, MP4, WebM or MOV.';
    }
    return null;
  };

  const uploadFile = async (file: File) => {

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!owned) {
      setError('Confirm ownership or modification permission before uploading.');
      return;
    }
    setError(null);
    setUploadProgress(0);
    setUploadPhase('uploading');
    setUploadStatus('Uploading file');
    setInfo(null);
    setNormalizationError(null);
    setNormalizationJobId(null);
    setNormalizedSourceUrl(null);
    setNormalizationStuck(false);
    setLastNormalizationStatus(null);

    try {
      let activeProjectId = projectId;
      if (!activeProjectId) {
        activeProjectId = await loadOrCreateProject();
        if (!activeProjectId) throw new Error('Could not resolve a project context.');
      }

      setUploadedFile(file);
      setSourceKind(kindOf(file.type));
      if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
      setLocalSourceUrl(URL.createObjectURL(file));

      const initRes = await fetch('/api/assets/upload/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId,
          filename: file.name,
          mimeType: file.type,
          bytes: file.size,
        }),
      });
      const initData = await initRes.json();
      if (!initRes.ok) throw new Error(initData.error || 'Failed to initialize upload.');

      const { sessionId, uploadUrl } = initData;
      setUploadStatus('Uploading file');
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', uploadUrl, true);
        if (file.type) xhr.setRequestHeader('Content-Type', file.type);
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            const pct = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(pct);
          }
        };
        xhr.onerror = () => reject(new Error('Direct upload to storage failed.'));
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setUploadProgress(100);
            resolve();
          } else {
            reject(new Error(`Direct upload to storage failed (status ${xhr.status}).`));
          }
        };
        xhr.send(file);
      });

      setUploadPhase('finalizing');
      setUploadStatus('Finalizing upload');

      const completeRes = await fetch('/api/assets/upload/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const completeData = await completeRes.json();
      if (!completeRes.ok) throw new Error(completeData.error || 'Failed to complete upload.');

      setUploadProgress(100);
      setSourceAssetId(completeData.asset.id);
      if (completeData.pending && typeof completeData.normalizationJobId === 'string') {
        setNormalizationJobId(completeData.normalizationJobId);
        setUploadPhase('preparing');
        setUploadStatus('Preparing browser-compatible video');
        setStage('preparing');
        const assetUrl = await waitForVideoNormalization(completeData.normalizationJobId, completeData.asset.id);
        if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
        setLocalSourceUrl(assetUrl);
      }
      setUploadPhase('ready');
      setUploadStatus('');
      setUploadProgress(100);
      setStage('detect');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Asset ingestion failed.');
      setUploadProgress(0);
      setUploadPhase('error');
    }
  };

  const waitForVideoNormalization = async (normalizationJobId: string, assetId: string): Promise<string> => {
    setNormalizationError(null);
    setUploadPhase('preparing');
    setNormalizationStuck(false);
    let lastSeenProgress = -1;
    let lastProgressAt = Date.now();
    const deadline = Date.now() + 4 * 60 * 1000;
    const stuckThresholdMs = 45_000;
    while (Date.now() < deadline) {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to check video preparation status.');
      const job: JobRow | undefined = (Array.isArray(data.jobs) ? data.jobs : []).find(
        (candidate: JobRow) => candidate.id === normalizationJobId,
      );
      if (job?.status === 'SUCCEEDED') {
        const assetResponse = await fetch(`/api/assets/${assetId}?download=1`);
        const assetData = await assetResponse.json();
        if (!assetResponse.ok || typeof assetData.url !== 'string') throw new Error(assetData.error || 'Prepared video is unavailable.');
        setUploadProgress(100);
        setUploadStatus('');
        setUploadPhase('ready');
        setNormalizationStuck(false);
        setNormalizedSourceUrl(assetData.url);
        return assetData.url;
      }
      if (job?.status === 'FAILED' || job?.status === 'CANCELLED') {
        const message = job.error || 'This video could not be prepared for browser playback.';
        setNormalizationError(message);
        throw new Error(message);
      }
      const serverProgress = typeof job?.progress === 'number' ? job.progress : null;
      if (serverProgress != null && serverProgress !== lastSeenProgress) {
        lastSeenProgress = serverProgress;
        lastProgressAt = Date.now();
        setNormalizationStuck(false);
      } else if (Date.now() - lastProgressAt > stuckThresholdMs) {
        setNormalizationStuck(true);
      }
      if (serverProgress != null) {
        setUploadProgress(Math.max(75, Math.min(99, serverProgress)));
      }
      if (typeof job?.stage === 'string' && job.stage) {
        const label = job.stage.replaceAll('_', ' ');
        setUploadStatus(label.charAt(0).toUpperCase() + label.slice(1));
      }
      if (job) setLastNormalizationStatus(job.status);
      await new Promise((resolve) => window.setTimeout(resolve, 1_000));
    }
    setNormalizationStuck(true);
    throw new Error('Video preparation is taking longer than expected. The media worker may be offline; please try again in a moment.');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) await uploadFile(file);
    event.target.value = '';
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) await uploadFile(file);
  };

  const startProcessing = async () => {
    if (!sourceAssetId || !projectId || !uploadedFile) {
      setError('Missing source asset. Re-upload your media.');
      return;
    }
    setError(null);
    setInfo(null);
    setJobId(null);
    setPollActive(false);
    setJobProgress(0);
    setStatusText('Starting in-browser pipeline…');

    const worker = new Worker(new URL('./watermark/worker.ts', import.meta.url), { type: 'module' });
    const jobId = `browser-${Date.now()}`;
    setJobId(jobId);
    setStage('remove');

    try {
      let inputBytes: Uint8Array;
      let inputMimeType: string;
      if (sourceKind === 'video' && normalizedSourceUrl) {
        setStatusText('Fetching normalized video…');
        const res = await fetch(normalizedSourceUrl);
        if (!res.ok) throw new Error('Could not download the prepared video for processing.');
        inputBytes = new Uint8Array(await res.arrayBuffer());
        inputMimeType = 'video/webm';
      } else if (sourceKind === 'video') {
        throw new Error('This video still needs to be prepared for the browser. Please wait for the “Preparing browser-compatible video” step to finish, or re-upload the file.');
      } else {
        inputBytes = new Uint8Array(await uploadedFile.arrayBuffer());
        inputMimeType = uploadedFile.type;
      }
      const bytes = inputBytes;
      const rect = { x: 0, y: 0, w: 1, h: 1 };
      const request: WatermarkWorkerRequest = sourceKind === 'image'
        ? {
            type: 'processImage',
            jobId,
            inputBytes: bytes,
            mimeType: inputMimeType,
            outputFormat: outputFormat === 'source' ? 'png' : outputFormat,
            rect,
            qualityMode: 'high',
          }
        : {
            type: 'processVideo',
            jobId,
            inputBytes: bytes,
            mimeType: inputMimeType,
            preserveAudio: true,
            qualityMode: 'high',
            rect,
          };

      const result = await new Promise<Extract<WatermarkWorkerEvent, { type: 'complete' }>>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent<WatermarkWorkerEvent>) => {
          const evt = event.data;
          if (evt.type === 'progress') {
            setJobProgress(evt.progress);
            setStatusText(evt.stage.charAt(0).toUpperCase() + evt.stage.slice(1));
          } else if (evt.type === 'failed') {
            reject(new Error(evt.message));
          } else if (evt.type === 'complete') {
            resolve(evt);
          }
        };
        worker.onerror = (err: ErrorEvent) => reject(err instanceof Error ? err : new Error("Browser worker crashed."));
        worker.postMessage(request, [bytes.buffer]);
      });

      const blob = new Blob([new Uint8Array(result.outputBytes)], { type: result.outputMimeType });
      const cleanedUrl = URL.createObjectURL(blob);
      setCleanedUrl(cleanedUrl);
      setCleanedKind(result.inputKind);
      setResultAssetId(sourceAssetId);

      const uploadRes = await fetch('/api/assets/clean-upload', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: sourceAssetId,
          projectId,
          result: result.output,
        }),
      });
      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? 'Failed to record cleaned asset.');
      }

      setStage('export');
      setStatusText('Completed');
      setJobProgress(100);
      loadCredits();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Browser watermark removal failed.');
      setStage('detect');
    } finally {
      worker.terminate();
    }
  };

  // Real status polling against the job API.
  useEffect(() => {
    if (!pollActive || !jobId) return;
    let cancelled = false;

    const fetchSigned = async (assetId: string, kind: MediaKind) => {
      const res = await fetch(`/api/assets/${assetId}?download=1`);
      const data = await res.json();
      if (data.url) {
        setCleanedUrl(data.url);
        setCleanedKind(kind);
      }
    };

    const poll = async () => {
      try {
        const res = await fetch('/api/jobs');
        if (!res.ok) return;
        const data = await res.json();
        const match: JobRow | undefined = (data.jobs ?? []).find(
          (j: JobRow) => j.id === jobId,
        );
        if (!match || cancelled) return;

        setHistory((h) => h.map((item) => (item.id === jobId ? {
          ...item,
          status: match.status,
          stage: match.stage,
          progress: match.progress,
          error: match.error,
          errorCode: match.errorCode,
        } : item)));
        setJobProgress(typeof match.progress === 'number' ? match.progress : 0);

        if (match.status === 'SUCCEEDED') {
          setPollActive(false);
          setStatusText('Completed');
          const outputUrls = match.output?.outputUrls ?? [];
          const url = outputUrls[0];
          const kind: MediaKind = url?.match(/\.(mp4|webm|mov)(\?|$)/i) ? 'video' : 'image';
          setResultAssetId(match.assetId ?? null);
          if (match.assetId) {
            await fetchSigned(match.assetId, kind).catch(() => {
              if (url) {
                setCleanedUrl(url);
                setCleanedKind(kind);
              }
            });
          } else if (url) {
            setCleanedUrl(url);
            setCleanedKind(kind);
          }
          setStage('export');
          loadCredits();
        } else if (match.status === 'FAILED') {
          setPollActive(false);
          setError(['detection_below_threshold', 'watermark_not_detected'].includes(match.errorCode ?? '')
            ? 'No supported Gemini visible watermark was confidently detected. Your original file was not modified, and no credits were charged.'
            : match.error || 'Watermark removal failed.');
          setStage('detect');
          loadCredits();
        } else {
          setStatusText(match.stage ? match.stage.replaceAll('_', ' ') : match.status);
        }
      } catch {
        /* transient network error; next tick retries */
      }
    };

    const timer = setInterval(poll, 2000);
    poll();
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollActive, jobId]);

  const cancelJob = async () => {
    if (!jobId) return;
    try {
      const res = await fetch(`/api/jobs/${jobId}/cancel`, { method: 'POST' });
      if (res.ok) {
        setPollActive(false);
        setJobId(null);
        setError('Watermark removal cancelled. Reserved credits were released.');
        setStage('detect');
        loadCredits();
      } else {
        const data = await res.json();
        setError(data.error || 'Cannot cancel job.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cancelling job.');
    }
  };

  const retryJob = async (): Promise<string | null> => {
    if (!jobId) return null;
    try {
      const res = await fetch(`/api/jobs/${jobId}/retry`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Cannot retry job.');
        return null;
      }
      const data = (await res.json()) as { job: { id: string } };
      setError(null);
      setJobId(data.job.id);
      setStage('remove');
      setPollActive(true);
      setStatusText('Queued…');
      setJobProgress(0);
      return data.job.id;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error retrying job.');
      return null;
    }
  };

  /**
   * Server-side fallback: enqueue a watermark-removal job that the media
   * worker (running @pilio/gemini-watermark-remover@1.0.31 in a child
   * process) processes. Used when the browser pipeline cannot decode the
   * source (e.g. HEVC MP4) or when the user prefers the more stable server
   * path.
   */
  const processOnServer = async (): Promise<string | null> => {
    if (!sourceAssetId || !projectId) {
      setError('Upload a file first, then choose server-side processing.');
      return null;
    }
    setError(null);
    setInfo('Submitting to the server-side watermark engine…');
    setJobProgress(0);
    setStatusText('Queueing server-side job…');
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          prompt: 'remove_visible_watermark',
          modelId: 'watermark-engine',
          parameters: {
            operation: 'remove_visible_watermark',
            inputAssetId: sourceAssetId,
            inputKind: sourceKind,
            maskMode: 'auto',
            qualityMode: 'high',
            preserveAudio: true,
            attestation_accepted: owned,
          },
          attestation_accepted: owned,
          routingMode: 'AI_ONLY',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Could not enqueue the server-side job.');
      setInfo(null);
      setJobId(data.job.id);
      setStage('remove');
      setPollActive(true);
      setStatusText('Queued on server…');
      return data.job.id;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Server-side processing could not start.');
      setStage('detect');
      setInfo(null);
      return null;
    }
  };

  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, x)));
  };
  const handleSliderDown = () => {
    isDragging.current = true;
  };
  const handleSliderUp = () => {
    isDragging.current = false;
  };
  const handleSliderDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    handleSliderMove(e);
  };
  const handleSliderKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const delta = event.shiftKey ? 10 : 2;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      setSliderPosition((position) => Math.max(0, position - delta));
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      setSliderPosition((position) => Math.min(100, position + delta));
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setSliderPosition(0);
    }
    if (event.key === 'End') {
      event.preventDefault();
      setSliderPosition(100);
    }
  };

  const handleDownload = async () => {
    if (resultAssetId) {
      const res = await fetch(`/api/assets/${resultAssetId}?download=1`);
      const data = await res.json();
      if (data.url) window.open(data.url, '_blank');
    } else if (cleanedUrl) {
      window.open(cleanedUrl, '_blank');
    }
  };

  const handleUseAsInput = () => {
    if (!resultAssetId) return;
    setUploadedFile(null);
    if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
    setLocalSourceUrl(cleanedUrl);
    setSourceAssetId(resultAssetId);
    setCleanedUrl('');
    setResultAssetId(null);
    setSliderPosition(50);
    setStage('detect');
  };

  const resetFlow = () => {
    setJobId(null);
    setSourceAssetId(null);
    setUploadedFile(null);
    if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
    setLocalSourceUrl('');
    setCleanedUrl('');
    setResultAssetId(null);
    setUploadProgress(0);
    setUploadPhase('idle');
    setUploadStatus('');
    setNormalizationJobId(null);
    setNormalizationError(null);
    setError(null);
    setStage('upload');
  };

  const balanceAfter =
    availableCredits !== null ? availableCredits - WATERMARK_COST : null;
  type StepDescriptor = { id: Stage | 'preparing'; label: string };
  const steps: StepDescriptor[] = [
    { id: 'upload', label: 'Source' },
    ...(stage === 'preparing' ? [{ id: 'preparing' as const, label: 'Prepare' }] : []),
    { id: 'detect', label: 'Review' },
    { id: 'remove', label: 'Process' },
    { id: 'export', label: 'Export' },
  ];
  const visibleSteps = stage === 'preparing' ? steps.filter((s) => s.id !== 'export') : steps;
  const activeStep = Math.max(0, visibleSteps.findIndex((item) => item.id === stage));

  return (
    <div className="studio watermarkWorkspace" data-analytics-id="component-watermark-workflow">
      <header
        className="topbar watermarkWorkspace__header"
      >
        <div className="watermarkWorkspace__context">
          <a
            href="/app/create"
            className="ui-btn ui-btn--ghost ui-btn--sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <ArrowLeft size={16} /> Back to Create
          </a>
          <span className="watermarkWorkspace__route">Watermark removal</span>
          <div className="watermarkWorkspace__project">
            {isEditingProjectName ? (
              <Input
                id="proj-name-edit"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onBlur={() => setIsEditingProjectName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingProjectName(false)}
                className="ui-input ui-input--sm"
                style={{ width: '180px' }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingProjectName(true)}
                className="ui-eyebrow"
                style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}
              >
                {projectName}
              </button>
            )}
          </div>
        </div>
        <div className="watermarkWorkspace__credits">
          <Badge tone="neutral">
            Cost: {WATERMARK_COST} credits
          </Badge>
          <Badge tone={availableCredits !== null && balanceAfter! < 0 ? 'bad' : 'accent'}>
            Balance: {availableCredits !== null ? availableCredits : '—'}
          </Badge>
        </div>
      </header>

      <ol className="watermarkWorkspace__progress" aria-label="Watermark removal progress">
        {visibleSteps.map((item, index) => {
          const isCurrent = index === activeStep;
          const isComplete = index < activeStep;
          return (
            <li key={item.id} className={isCurrent ? 'is-current' : isComplete ? 'is-complete' : undefined}>
              <span className="watermarkWorkspace__stepIcon">{isComplete ? <Check size={13} /> : index + 1}</span>
              <span>{item.label}</span>
            </li>
          );
        })}
      </ol>

      {error && (
        <div
          className="ui-callout ui-callout--error"
          role="alert"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-3)' }}
        >
          <AlertTriangle size={16} /> {error}
        </div>
      )}
      {info && (
        <div
          className="ui-callout ui-callout--info"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-3)' }}
        >
          {info}
        </div>
      )}

      {/* Attestation gate (upload stage only) */}
      {stage === 'upload' && (
        <section className="watermarkWorkspace__attestation">
          <div className="watermarkWorkspace__attestationHead">
            <ShieldAlert size={18} />
            <strong style={{ fontSize: 'var(--font-size-sm)' }}>
              Ownership & permission attestation
            </strong>
          </div>
          <p className="ui-muted">
            You confirm you own this content or have permission to modify it. This tool removes
            visible overlay signatures only and preserves the original source in the audit log.
          </p>
          <label className="watermarkWorkspace__attestationCheck">
            <input
              type="checkbox"
              checked={owned}
              onChange={(e) => setOwned(e.target.checked)}
            />
            <span>
              I own this media or am authorized to remove its visible watermark.
            </span>
          </label>
        </section>
      )}

      <div className="watermarkWorkspace__layout">
        <section className="studio__panel studio__panel--center" aria-label="Workspace">
          {/* Inline error banner so any ingestion/processing error is visible immediately. */}
          {error && (stage === 'upload' || stage === 'preparing' || stage === 'detect') ? (
            <div
              role="alert"
              className="ui-page-state ui-page-state--error"
              data-testid="watermark-error-banner"
              style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: 'var(--space-3)' }}
            >
              <AlertTriangle size={18} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '2px' }} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontSize: 'var(--font-size-sm)' }}>Something went wrong</strong>
                <span style={{ fontSize: 'var(--font-size-xs)' }}>{error}</span>
              </div>
            </div>
          ) : null}
          {info ? (
            <div
              role="status"
              data-testid="watermark-info-banner"
              className="ui-callout ui-callout--info"
              style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: 'var(--space-3)' }}
            >
              <Loader2 size={16} aria-hidden="true" className="animate-spin" style={{ flex: '0 0 auto', marginTop: '2px' }} />
              <span style={{ fontSize: 'var(--font-size-xs)' }}>{info}</span>
            </div>
          ) : null}
          {/* Upload / source */}
          {stage === 'upload' && (uploadPhase === 'idle' || uploadPhase === 'error' || uploadPhase === 'ready') && (
            <div
              className="ui-media-preview watermarkWorkspace__dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              style={{
                minHeight: '360px',
                border: '1px dashed var(--hairline)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-5)',
              }}
            >
              <Upload size={40} aria-hidden="true" />
              <h2 className="ui-title" style={{ marginTop: '12px', fontSize: 'var(--font-size-lg)' }}>
                Upload image or video
              </h2>
              <p className="ui-muted watermarkWorkspace__dropzoneCopy">
                Accepts PNG, JPEG, WebP, MP4, WebM or MOV up to 100 MB. The original is preserved
                unmodified; a cleaned derivative is produced.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept={ALL_ACCEPTED.join(',')}
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="watermark-file"
              />
              <Button
                type="button"
                className="ui-btn ui-btn--primary"
                style={{ marginTop: '16px' }}
                disabled={!owned}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} /> Select file
              </Button>
              {!owned && (
                <p className="ui-muted" style={{ marginTop: '8px', fontSize: 'var(--font-size-xs)' }}>
                  Confirm the attestation above to enable upload.
                </p>
              )}
              {owned && <p className="watermarkWorkspace__dropHint">Drop a file here, or choose one from your device.</p>}
            </div>
          )}

          {/* Upload-in-progress panel: keeps the drop zone hidden so progress is unmissable. */}
          {stage === 'upload' && (uploadPhase === 'uploading' || uploadPhase === 'finalizing') && (
            <div
              data-testid="watermark-uploading"
              style={{
                minHeight: '360px',
                border: '1px solid var(--hairline)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: 'var(--canvas-soft)',
                padding: 'var(--space-5)',
              }}
            >
              <Loader2 size={36} className="animate-spin text-amber-500" aria-hidden="true" />
              <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                {uploadStatus || (uploadPhase === 'finalizing' ? 'Finalizing upload' : 'Uploading file')}
              </strong>
              <div style={{ width: 'min(360px, calc(100% - 48px))', display: 'grid', gap: '6px' }}>
                <Progress value={uploadProgress} label="Upload progress" />
                <span className="ui-muted" style={{ fontSize: 'var(--font-size-xs)', textAlign: 'center' }}>
                  {uploadedFile
                    ? `${uploadedFile.name} — ${uploadProgress}% complete`
                    : `${uploadProgress}% complete`}
                </span>
              </div>
            </div>
          )}

          {stage === 'preparing' && (
            <div
              data-testid="watermark-preparing"
              style={{
                minHeight: '360px',
                border: '1px solid var(--hairline)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: 'var(--canvas-soft)',
                padding: 'var(--space-5)',
              }}
            >
              <Loader2 size={36} className="animate-spin text-amber-500" aria-hidden="true" />
              <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                {uploadStatus || 'Preparing browser-compatible video'}
              </strong>
              <div style={{ width: 'min(360px, calc(100% - 48px))', display: 'grid', gap: '6px' }}>
                <Progress value={uploadProgress} label="Video preparation" />
                <span className="ui-muted" style={{ fontSize: 'var(--font-size-xs)', textAlign: 'center' }}>
                  {uploadProgress > 0 ? `${uploadProgress}% complete` : 'Waiting for a media worker'}
                </span>
              </div>
              {localSourceUrl && (
                <video
                  src={localSourceUrl}
                  controls
                  muted
                  className="block"
                  style={{ maxWidth: '320px', maxHeight: '180px', borderRadius: 'var(--radius-sm)' }}
                />
              )}
              {normalizationStuck && !normalizationError ? (
                <div
                  role="status"
                  data-testid="watermark-normalization-stuck"
                  className="ui-callout ui-callout--warn"
                  style={{ display: 'grid', gap: '6px', fontSize: 'var(--font-size-xs)' }}
                >
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertTriangle size={14} aria-hidden="true" /> Media worker may be offline
                  </strong>
                  <span>
                    The video is queued ({lastNormalizationStatus ?? 'PENDING'}) but no progress has been
                    reported. Start the media worker with{' '}
                    <code style={{ fontFamily: 'monospace' }}>corepack pnpm worker:media</code> or retry
                    in a moment.
                  </span>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <Button
                      type="button"
                      className="ui-btn ui-btn--secondary"
                      data-testid="watermark-server-fallback"
                      onClick={() => void processOnServer()}
                    >
                      <Server size={14} aria-hidden="true" /> Use server-side engine
                    </Button>
                  </div>
                </div>
              ) : null}
              {normalizationError ? (
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <Button
                    type="button"
                    className="ui-btn ui-btn--primary"
                    onClick={() => {
                      if (normalizationJobId && sourceAssetId) {
                        setNormalizationError(null);
                        setUploadPhase('preparing');
                        setUploadStatus('Retrying video preparation');
                        waitForVideoNormalization(normalizationJobId, sourceAssetId)
                          .then((assetUrl) => {
                            if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
                            setLocalSourceUrl(assetUrl);
                            setUploadProgress(100);
                            setStage('detect');
                          })
                          .catch((err) => {
                            setNormalizationError(err instanceof Error ? err.message : 'Video preparation failed');
                            setUploadPhase('error');
                          });
                      }
                    }}
                  >
                    <RefreshCw size={14} /> Retry preparation
                  </Button>
                  <Button type="button" className="ui-btn ui-btn--secondary" onClick={resetFlow}>
                    <X size={14} /> Choose another file
                  </Button>
                </div>
              ) : (
                <p className="ui-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {uploadedFile ? `${uploadedFile.name} is being converted to a browser-safe WebM deliverable.` : ''}
                </p>
              )}
            </div>
          )}

          {/* Detect / mask */}
          {stage === 'detect' && localSourceUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div
              style={{
                position: 'relative',
                maxHeight: '460px',
                outline: '2px solid rgba(255,255,255,0.15)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#0b0d12',
              }}
            >
              {sourceKind === 'video' ? (
                <video
                  src={localSourceUrl}
                  className="block w-full h-auto"
                  style={{ maxHeight: '460px', objectFit: 'contain' }}
                  controls
                />
              ) : (
                <img
                  src={localSourceUrl}
                  alt="Source"
                  className="block w-full h-auto"
                  style={{ maxHeight: '460px', objectFit: 'contain' }}
                />
              )}
            </div>
            <p className="ui-muted watermarkWorkspace__reviewNote">
              The supported visible Gemini overlay is detected automatically. Unsupported marks are left unchanged.
            </p>
            <Button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={startProcessing}
            >
              <Sparkles size={16} /> Remove watermark
            </Button>
            <Button
              type="button"
              className="ui-btn ui-btn--secondary"
              data-testid="watermark-server-fallback-detect"
              onClick={() => void processOnServer()}
            >
              <Server size={16} aria-hidden="true" /> Use server-side engine instead
            </Button>
            </div>
          )}
          {/* Processing */}
          {stage === 'remove' && (
            <div
              style={{
                minHeight: '360px',
                border: '1px solid var(--hairline)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: 'var(--canvas-soft)',
              }}
            >
              <Loader2 size={36} className="animate-spin text-amber-500" />
              <strong style={{ fontSize: 'var(--font-size-sm)' }}>{statusText}</strong>
              <div style={{ width: 'min(360px, calc(100% - 48px))', display: 'grid', gap: '6px' }}>
                <Progress value={jobProgress} label="Watermark removal progress" />
                <span className="ui-muted" style={{ fontSize: 'var(--font-size-xs)', textAlign: 'center' }}>
                  {jobProgress > 0 ? `${jobProgress}% complete` : 'Waiting for a media worker'}
                </span>
              </div>
              <p className="ui-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                Reserved {WATERMARK_COST} credits · validating a real cleaned output before settlement
              </p>
              <Button type="button" className="ui-btn ui-btn--secondary" onClick={cancelJob}>
                Cancel
              </Button>
            </div>
          )}

          {/* Export / before-after */}
          {stage === 'export' && localSourceUrl && cleanedUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                onMouseMove={handleSliderDrag}
                onMouseUp={handleSliderUp}
                onMouseLeave={handleSliderUp}
                style={{
                  position: 'relative',
                  maxHeight: '460px',
                  width: '100%',
                  maxWidth: '640px',
                  outline: '2px solid rgba(255,255,255,0.15)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  backgroundColor: '#ffffff',
                }}
              >
                {/* Original (before) */}
                {sourceKind === 'video' ? (
                  <video
                    src={localSourceUrl}
                    className="block w-full h-auto pointer-events-none"
                    style={{ maxHeight: '460px', objectFit: 'contain' }}
                  />
                ) : (
                  <img
                    src={localSourceUrl}
                    alt="Original"
                    className="block w-full h-auto pointer-events-none"
                    style={{ maxHeight: '460px', objectFit: 'contain' }}
                  />
                )}

                {/* Cleaned (after) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    pointerEvents: 'none',
                    clipPath: `inset(0 0 0 ${sliderPosition}%)`,
                  }}
                >
                  {cleanedKind === 'video' ? (
                    <video
                      src={cleanedUrl}
                      className="block w-full h-full pointer-events-none"
                      style={{ objectFit: 'contain' }}
                      autoPlay
                      loop
                      muted
                    />
                  ) : (
                    <img
                      src={cleanedUrl}
                      alt="Cleaned result"
                      className="block w-full h-full pointer-events-none"
                      style={{ objectFit: 'contain' }}
                    />
                  )}
                </div>

                <div
                  onMouseDown={handleSliderDown}
                  onKeyDown={handleSliderKeyDown}
                  role="slider"
                  tabIndex={0}
                  aria-label="Compare original and cleaned result"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(sliderPosition)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${sliderPosition}%`,
                    width: '2px',
                    background: '#fff',
                    cursor: 'ew-resize',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '24px',
                      height: '24px',
                      transform: 'translate(-50%, -50%)',
                      background: '#fff',
                      border: '1px solid var(--hairline)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SlidersHorizontal size={13} aria-hidden="true" color="var(--ink)" />
                  </div>
                </div>
                <span
                  className="ui-badge ui-badge--neutral"
                  style={{ position: 'absolute', left: '10px', top: '10px', background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none' }}
                >
                  Before
                </span>
                <span
                  className="ui-badge ui-badge--accent"
                  style={{ position: 'absolute', right: '10px', top: '10px', background: 'rgba(83, 58, 253, 0.8)', border: 'none' }}
                >
                  After
                </span>
              </div>
              <p className="ui-muted" style={{ marginTop: '10px', fontSize: 'var(--font-size-xs)' }}>
                Drag the slider or use arrow keys to compare the original and cleaned output.
              </p>
              <p className="ui-muted" style={{ marginTop: '6px', fontSize: 'var(--font-size-xs)' }}>
                The supported visible Gemini overlay was removed. Invisible SynthID or other provenance information may remain.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                <Button type="button" className="ui-btn ui-btn--primary" onClick={handleDownload}>
                  <Download size={14} /> Download
                </Button>
                <Button type="button" className="ui-btn ui-btn--secondary" onClick={handleUseAsInput}>
                  Use as input
                </Button>
                <Button type="button" className="ui-btn ui-btn--secondary" onClick={resetFlow}>
                  New file
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Inspector */}
        {inspectorOpen && (
          <section className="studio__panel studio__panel--right" aria-label="Inspector panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--hairline)',
                paddingBottom: 'var(--space-2)',
              }}
            >
              <span className="ui-eyebrow" style={{ margin: 0 }}>Inspector settings</span>
              <button
                type="button"
                onClick={() => setInspectorOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--muted)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
              <div
                style={{
                  display: 'grid',
                  gap: 'var(--space-2)',
                  background: 'var(--canvas-soft)',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--hairline)',
                }}
              >
                <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  Source
                </span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--ink-secondary)' }}>Type:</span>
                  <StatusPill tone="accent">{sourceKind === 'video' ? 'Video' : 'Image'}</StatusPill>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--ink-secondary)' }}>Attestation:</span>
                  <StatusPill tone={owned ? 'good' : 'bad'}>{owned ? 'Confirmed' : 'Pending'}</StatusPill>
                </div>
              </div>

              <Field id="out-format" label="Output format">
                <Select id="out-format" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="ui-input ui-input--sm">
                  <option value="source">Match source</option>
                  {sourceKind === 'image' && <option value="png">PNG</option>}
                  {sourceKind === 'image' && <option value="jpeg">JPEG</option>}
                  {sourceKind === 'image' && <option value="webp">WebP</option>}
                </Select>
              </Field>
            </div>
          </section>
        )}
      </div>

      {!inspectorOpen && (
        <button
          type="button"
          onClick={() => setInspectorOpen(true)}
          style={{
            position: 'fixed',
            right: '20px',
            top: '100px',
            background: 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.15)',
            cursor: 'pointer',
            zIndex: 50,
          }}
          title="Open settings drawer"
        >
          <Eye size={18} />
        </button>
      )}

      <section
        style={{
          marginTop: 'var(--space-5)',
          borderTop: '1px solid var(--hairline)',
          paddingTop: 'var(--space-3)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            padding: '10px',
            background: 'var(--canvas-soft)',
            borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
            border: '1px solid var(--hairline)',
          }}
          onClick={() => setJobTrayOpen(!jobTrayOpen)}
        >
          <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Job tray:
            {history.some((h) => h.status === 'QUEUED' || h.status === 'RUNNING' || h.status === 'PROCESSING' || h.status === 'VALIDATING') ? (
              <Badge tone="accent">Running</Badge>
            ) : (
              <Badge tone="neutral">Idle</Badge>
            )}
          </span>
          <span className="watermarkWorkspace__trayControl">
            {jobTrayOpen ? 'Collapse' : 'Expand'} <ChevronDown size={14} className={jobTrayOpen ? undefined : 'watermarkWorkspace__chevron--up'} />
          </span>
        </div>
        {jobTrayOpen && (
          <div
            style={{
              padding: 'var(--space-4)',
              background: 'var(--panel)',
              border: '1px solid var(--hairline)',
              borderTop: 'none',
              borderRadius: '0 0 var(--radius-md) var(--radius-md)',
            }}
          >
            {history.length === 0 ? (
              <p className="ui-muted" style={{ margin: 0, fontStyle: 'italic', fontSize: 'var(--font-size-xs)' }}>
                No active jobs in this session.
              </p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--font-size-xs)' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--hairline)' }}>
                    <th style={{ padding: '6px' }}>Job ID</th>
                    <th style={{ padding: '6px' }}>Model</th>
                    <th style={{ padding: '6px' }}>Status</th>
                    <th style={{ padding: '6px' }}>Created</th>
                    {stage === 'remove' && <th style={{ padding: '6px' }}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {history.map((j) => (
                    <tr key={j.id} style={{ borderBottom: '1px solid var(--canvas-soft)' }}>
                      <td style={{ padding: '8px 6px', fontFamily: 'monospace' }}>{j.id.slice(0, 8)}</td>
                      <td style={{ padding: '8px 6px' }}>{j.modelId ?? '—'}</td>
                      <td style={{ padding: '8px 6px' }}>
                        <StatusPill
                          tone={
                            j.status === 'SUCCEEDED'
                              ? 'good'
                              : j.status === 'FAILED'
                                ? 'bad'
                                : 'accent'
                          }
                        >
                          {j.status}
                        </StatusPill>
                        {typeof j.progress === 'number' && j.status !== 'SUCCEEDED' && j.status !== 'FAILED' && (
                          <div style={{ marginTop: '6px', minWidth: '100px' }}>
                            <Progress value={j.progress} size="sm" label={`Job ${j.id.slice(0, 8)} progress`} />
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '8px 6px' }}>{new Date(j.createdAt).toLocaleTimeString()}</td>
                      {stage === 'remove' && j.id === jobId && (
                        <td style={{ padding: '8px 6px' }}>
                          <button
                            type="button"
                            onClick={cancelJob}
                            style={{ border: 'none', background: 'transparent', color: 'var(--ruby)', cursor: 'pointer', fontWeight: 600 }}
                          >
                            <RefreshCw size={12} /> Cancel
                          </button>
                          {j.status === 'FAILED' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const newId = await retryJob();
                                if (newId) setJobId(newId);
                              }}
                              style={{ border: 'none', background: 'transparent', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, marginLeft: 8 }}
                            >
                              Retry
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      <footer className="watermark__notice" style={{ marginTop: 'var(--space-4)' }}>
        <ShieldAlert size={14} className="text-amber-500" />
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--muted)' }}>
          Notice: This utility removes visible overlay signatures only. Original source files are
          preserved unmodified in the audit log, with attestation, mask, and job linkage.
          <br />
          Visible overlay removed. Invisible provenance or content credentials may remain.
        </span>
      </footer>
    </div>
  );
}
