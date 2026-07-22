'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Upload,
  ArrowLeft,
  X,
  Eye,
  Download,
  Loader2,
  AlertTriangle,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { Button, Field, Input, Progress, Select, StatusPill } from '@iss/ui';
import type { WatermarkWorkerRequest, WatermarkWorkerEvent } from '@iss/contracts/watermark-browser-protocol';
import { hashBrowserUserAgent, removeVideoWatermarkInBrowser } from '@iss/watermark-engine/browser';

type Stage = 'upload' | 'detect' | 'remove' | 'export';
type UploadPhase = 'idle' | 'uploading' | 'finalizing' | 'ready' | 'error';
type MediaKind = 'image' | 'video';

const ACCEPTED_IMAGE = ['image/png', 'image/jpeg', 'image/webp'];
const ACCEPTED_VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALL_ACCEPTED = [...ACCEPTED_IMAGE, ...ACCEPTED_VIDEO];

function kindOf(mime: string): MediaKind {
  return mime.startsWith('video/') ? 'video' : 'image';
}

function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

type BrowserRemovalResult = {
  outputBytes: Uint8Array;
  outputMimeType: string;
  output: {
    applied: boolean;
    confidence: number;
    width: number;
    height: number;
    durationMs: number | null;
    outputMimeType: string;
    outputChecksum: string;
    outputBytes: number;
    detection: {
      rect: { x: number; y: number; w: number; h: number };
      confidence: number;
      engine: string;
      engineVersion: string;
    };
    metrics: Record<string, boolean>;
    capturedAt: string;
    userAgentHash: string;
  };
};

async function runImageRemovalInWorker({
  jobId,
  bytes,
  mimeType,
  outputFormat,
  rect,
  onProgress,
}: {
  jobId: string;
  bytes: Uint8Array;
  mimeType: string;
  outputFormat: string;
  rect: { x: number; y: number; w: number; h: number };
  onProgress: (stage: string, progress: number) => void;
}): Promise<BrowserRemovalResult> {
  const worker = new Worker(new URL('./watermark/worker.ts', import.meta.url), { type: 'module' });
  try {
    const result = await new Promise<Extract<WatermarkWorkerEvent, { type: 'complete' }>>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<WatermarkWorkerEvent>) => {
        const payload = event.data;
        if (payload.type === 'progress') {
          onProgress(payload.stage, payload.progress);
        } else if (payload.type === 'failed') {
          reject(new Error(payload.message));
        } else if (payload.type === 'complete') {
          resolve(payload);
        }
      };
      worker.onerror = () => reject(new Error('Browser image worker crashed.'));
      const request: WatermarkWorkerRequest = {
        type: 'processImage',
        jobId,
        inputBytes: bytes,
        mimeType,
        outputFormat,
        rect,
        qualityMode: 'high',
      };
      worker.postMessage(request, [bytes.buffer]);
    });
    return result;
  } finally {
    worker.terminate();
  }
}

export function WatermarkWorkflow() {
  const [stage, setStage] = useState<Stage>('upload');
  const [owned, setOwned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('Watermark Removal');
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [sourceKind, setSourceKind] = useState<MediaKind>('image');
  const [localSourceUrl, setLocalSourceUrl] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sourceAssetId, setSourceAssetId] = useState<string | null>(null);
  const [uploadPhase, setUploadPhase] = useState<UploadPhase>('idle');
  const [uploadStatus, setUploadStatus] = useState<string>('');

  const [outputFormat, setOutputFormat] = useState('source');

  const [statusText, setStatusText] = useState('');
  const [jobProgress, setJobProgress] = useState(0);
  const [cleanedUrl, setCleanedUrl] = useState<string>('');
  const [cleanedKind, setCleanedKind] = useState<MediaKind>('image');
  const [resultAssetId, setResultAssetId] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [processingRun, setProcessingRun] = useState(0);

  const [inspectorOpen, setInspectorOpen] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDragging = useRef(false);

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

  const persistBrowserResult = useCallback(async (result: BrowserRemovalResult) => {
    if (!sourceAssetId) throw new Error('Missing source asset. Re-upload your media.');
    const blob = new Blob([copyToArrayBuffer(result.outputBytes)], { type: result.outputMimeType });
    setStatusText('Uploading cleaned output…');
    const initUploadRes = await fetch('/api/assets/clean-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assetId: sourceAssetId,
        result: result.output,
      }),
    });
    const initUploadData = await initUploadRes.json().catch(() => ({})) as {
      error?: string;
      uploadUrl?: string;
      uploadMimeType?: string;
      uploadReceipt?: string;
    };
    if (!initUploadRes.ok || !initUploadData.uploadUrl || !initUploadData.uploadReceipt) {
      throw new Error(initUploadData.error ?? 'Failed to initialize cleaned asset upload.');
    }
    const uploadResponse = await fetch(initUploadData.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': initUploadData.uploadMimeType ?? result.outputMimeType },
      body: blob,
    });
    if (!uploadResponse.ok) throw new Error('Direct upload of the cleaned output failed.');
    setStatusText('Finalizing cleaned asset…');
    const finalizeRes = await fetch('/api/assets/clean-upload', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uploadReceipt: initUploadData.uploadReceipt }),
    });
    const finalizeData = await finalizeRes.json().catch(() => ({})) as { error?: string; assetId?: string };
    if (!finalizeRes.ok || !finalizeData.assetId) {
      throw new Error(finalizeData.error ?? 'Failed to finalize the cleaned asset.');
    }
    const signed = await fetch(`/api/assets/${finalizeData.assetId}?download=1`);
    const signedData = await signed.json().catch(() => ({})) as { error?: string; url?: string };
    if (!signed.ok || !signedData.url) {
      throw new Error(signedData.error ?? 'The cleaned asset was not available after finalization.');
    }
    setCleanedUrl(signedData.url);
    setCleanedKind(kindOf(result.outputMimeType));
    setResultAssetId(finalizeData.assetId);
    setStage('export');
    setStatusText('Completed');
    setJobProgress(100);
  }, [sourceAssetId]);

  const startProcessing = useCallback(async () => {
    if (!sourceAssetId || !projectId || !uploadedFile) {
      setError('Missing source asset. Re-upload your media.');
      return;
    }
    setError(null);
    setInfo(null);
    setJobProgress(0);
    setStatusText('Starting in-browser pipeline…');
    setStage('remove');

    try {
      if (sourceKind === 'video') {
        const bytes = new Uint8Array(await uploadedFile.arrayBuffer());
        const videoResult = await removeVideoWatermarkInBrowser(
          { bytes, mimeType: uploadedFile.type, preserveAudio: true },
          (videoStage, progress) => {
            setJobProgress(progress);
            setStatusText(videoStage.charAt(0).toUpperCase() + videoStage.slice(1));
          },
        );
        await persistBrowserResult({
          outputBytes: videoResult.bytes,
          outputMimeType: videoResult.mimeType,
          output: {
            applied: videoResult.applied,
            confidence: videoResult.confidence,
            width: videoResult.width,
            height: videoResult.height,
            durationMs: videoResult.durationMs,
            outputMimeType: videoResult.mimeType,
            outputChecksum: videoResult.checksum,
            outputBytes: videoResult.bytes.byteLength,
            detection: {
              rect: videoResult.rect,
              confidence: videoResult.confidence,
              engine: 'iss-watermark-engine',
              engineVersion: '1.0.31',
            },
            metrics: {
              insideMaskChanged: videoResult.insideMaskChanged,
              outputChecksumDiffers: videoResult.outputChecksumDiffers,
              blank: videoResult.blank,
              transparent: videoResult.transparent,
              audioPreserved: videoResult.audioPreserved,
            },
            capturedAt: new Date().toISOString(),
            userAgentHash: await hashBrowserUserAgent(navigator.userAgent),
          },
        } satisfies BrowserRemovalResult);
        return;
      }

      const jobId = `browser-${Date.now()}`;
      const rect = { x: 0, y: 0, w: 1, h: 1 };
      const bytes = new Uint8Array(await uploadedFile.arrayBuffer());
      const result = await runImageRemovalInWorker({
        jobId,
        bytes,
        mimeType: uploadedFile.type,
        outputFormat: outputFormat === 'source' ? 'png' : outputFormat,
        rect,
        onProgress: (workerStage, progress) => {
          setJobProgress(progress);
          setStatusText(workerStage.charAt(0).toUpperCase() + workerStage.slice(1));
        },
      });

      if (!result.output.applied || !result.output.metrics.insideMaskChanged) {
        throw new Error('No supported visible Gemini watermark was confidently removed. The original file is unchanged.');
      }
      await persistBrowserResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Browser watermark removal failed.');
      setStage('detect');
    }
  }, [owned, projectId, sourceAssetId, sourceKind, uploadedFile, outputFormat, persistBrowserResult]);

  useEffect(() => {
    if (processingRun === 0) return;
    void startProcessing();
  }, [processingRun, startProcessing]);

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
    setSourceAssetId(null);
    setUploadedFile(null);
    if (localSourceUrl) URL.revokeObjectURL(localSourceUrl);
    setLocalSourceUrl('');
    setCleanedUrl('');
    setResultAssetId(null);
    setUploadProgress(0);
    setUploadPhase('idle');
    setUploadStatus('');
    setProcessingRun(0);
    setError(null);
    setStage('upload');
  };

  type StepDescriptor = { id: Stage; label: string };
  const steps: StepDescriptor[] = [
    { id: 'upload', label: 'Source' },
    { id: 'detect', label: 'Review' },
    { id: 'remove', label: 'Process' },
    { id: 'export', label: 'Export' },
  ];
  const activeStep = Math.max(0, steps.findIndex((item) => item.id === stage));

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
      </header>

      <ol className="watermarkWorkspace__progress" aria-label="Watermark removal progress">
        {steps.map((item, index) => {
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
          {error && (stage === 'upload' || stage === 'detect') ? (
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
              onClick={() => setProcessingRun((run) => run + 1)}
            >
              <Sparkles size={16} /> Remove watermark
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
                  {jobProgress > 0 ? `${jobProgress}% complete` : 'Preparing your media in this browser'}
                </span>
              </div>
              <p className="ui-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                Validating a real cleaned output before it is saved
              </p>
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

      <footer className="watermark__notice" style={{ marginTop: 'var(--space-4)' }}>
        <ShieldAlert size={14} className="text-amber-500" />
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--muted)' }}>
          Notice: This utility removes visible overlay signatures only. Original source files are
          preserved unmodified with attestation, mask, and asset lineage.
          <br />
          Visible overlay removed. Invisible provenance or content credentials may remain.
        </span>
      </footer>
    </div>
  );
}
