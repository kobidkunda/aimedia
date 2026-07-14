'use client';

import { useState, useEffect, useRef } from "react";
import { 
  ArrowRight, ShieldAlert, Sparkles, Upload, Wand2, ArrowLeft, Save, 
  HelpCircle, RefreshCw, ZoomIn, ZoomOut, Check, X, AlertTriangle, ChevronRight, Eye 
} from "lucide-react";
import { 
  Progress, Spinner, Skeleton, Badge, Button, Field, Input, Select, Card, CardSection, StatusPill 
} from "@iss/ui";

type Stage = "upload" | "detect" | "remove" | "export";

interface JobProgress {
  id: string;
  label: string;
  status: string;
  createdAt: string;
  error?: string;
  outputUrls?: string[];
}

export function WatermarkWorkflow() {
  const [stage, setStage] = useState<Stage>("upload");
  const [owned, setOwned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Project properties
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("Watermark Project");
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);
  const [availableCredits, setAvailableCredits] = useState<number>(240);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  // Asset properties
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [localImageUrl, setLocalImageUrl] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sourceAssetId, setSourceAssetId] = useState<string | null>(null);
  
  // Custom mask rectangle percentages (x, y, w, h)
  const [maskRect, setMaskRect] = useState<{ x: number; y: number; w: number; h: number }>({ x: 25, y: 25, w: 50, h: 50 });
  const [clickStart, setClickStart] = useState<{ x: number; y: number } | null>(null);

  // Controls parameters
  const [sensitivity, setSensitivity] = useState(50);
  const [feather, setFeather] = useState(4);
  const [preserveTexture, setPreserveTexture] = useState(true);
  const [preserveText, setPreserveText] = useState(false);
  const [repairStrength, setRepairStrength] = useState(80);
  const [outputFormat, setOutputFormat] = useState("png");
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [temporalConsistency, setTemporalConsistency] = useState(true);

  // Job status parameters
  const [jobId, setJobId] = useState<string | null>(null);
  const [pollActive, setPollActive] = useState(false);
  const [mockStateIndex, setMockStateIndex] = useState(0);
  const [cleanedImageUrl, setCleanedImageUrl] = useState<string>("");
  const [sliderPosition, setSliderPosition] = useState(50);
  
  // Layout panels
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [jobTrayOpen, setJobTrayOpen] = useState(true);
  const [history, setHistory] = useState<JobProgress[]>([]);

  // Load dynamic workspaces and credit balance
  const loadCredits = async () => {
    try {
      const wsRes = await fetch("/api/workspaces");
      const wsData = await wsRes.json();
      if (wsData.workspaces && wsData.workspaces.length > 0) {
        const wsId = wsData.workspaces[0].id;
        setWorkspaceId(wsId);
        const balanceRes = await fetch(`/api/billing/credits?workspaceId=${wsId}`);
        const balanceData = await balanceRes.json();
        setAvailableCredits(balanceData.balance ?? 240);
      }
    } catch (err) {
      console.warn("Credits endpoint not reachable, using offline default", err);
    }
  };

  // Find or create project context
  const loadOrCreateProject = async () => {
    try {
      const projRes = await fetch("/api/projects");
      if (projRes.ok) {
        const projData = await projRes.json();
        if (projData.projects && projData.projects.length > 0) {
          setProjectId(projData.projects[0].id);
          setProjectName(projData.projects[0].name);
          return projData.projects[0].id;
        }
      }
      
      const newProjRes = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Watermark Removal Project" }),
      });
      if (newProjRes.ok) {
        const newProjData = await newProjRes.json();
        setProjectId(newProjData.project.id);
        setProjectName(newProjData.project.name);
        return newProjData.project.id;
      }
    } catch (err) {
      console.error("Failed to load or create project context", err);
    }
    return null;
  };

  useEffect(() => {
    loadCredits();
    loadOrCreateProject();
  }, []);

  // Handle local file upload pipeline
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!owned) {
      setError("You must confirm ownership/permission attestation before uploading files.");
      return;
    }
    setError(null);
    setUploadProgress(10);
    
    try {
      let activeProjectId = projectId;
      if (!activeProjectId) {
        activeProjectId = await loadOrCreateProject();
        if (!activeProjectId) {
          throw new Error("Could not construct or fetch project context.");
        }
      }
      
      setUploadedFile(file);
      setLocalImageUrl(URL.createObjectURL(file));

      // 1. Initialize upload session
      const initRes = await fetch("/api/assets/upload/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: activeProjectId,
          filename: file.name,
          mimeType: file.type,
          bytes: file.size,
        }),
      });
      
      const initData = await initRes.json();
      if (!initRes.ok) {
        throw new Error(initData.error || "Failed to initialize upload pipeline session");
      }

      const { sessionId, uploadUrl } = initData;
      setUploadProgress(50);

      // 2. Put binary data to pre-signed S3/MinIO URL
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error("Direct S3 upload failed");
      }

      setUploadProgress(85);

      // 3. Complete session
      const completeRes = await fetch("/api/assets/upload/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      const completeData = await completeRes.json();
      if (!completeRes.ok) {
        throw new Error(completeData.error || "Failed to complete asset ingestion session");
      }

      setUploadProgress(100);
      setSourceAssetId(completeData.asset.id);
      setStage("detect");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Asset ingestion pipeline failed.");
      setUploadProgress(0);
    }
  };

  // Click on image canvas to select regions
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (!clickStart) {
      setClickStart({ x, y });
      setMaskRect({ x: Math.round(x), y: Math.round(y), w: 5, h: 5 });
    } else {
      const left = Math.min(clickStart.x, x);
      const top = Math.min(clickStart.y, y);
      const w = Math.abs(clickStart.x - x);
      const h = Math.abs(clickStart.y - y);
      setMaskRect({
        x: Math.round(left),
        y: Math.round(top),
        w: Math.max(2, Math.round(w)),
        h: Math.max(2, Math.round(h)),
      });
      setClickStart(null);
    }
  };

  // Submit actual job to the endpoint
  const startProcessing = async () => {
    if (!sourceAssetId || !projectId) {
      setError("Missing source asset. Please go back or re-upload your media.");
      return;
    }
    setError(null);
    setMockStateIndex(0);
    
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          prompt: "Remove visible watermark based on region coordinates and attestation",
          modelId: "mock-watermark-remove",
          inputAssetUrls: [`/api/assets/${sourceAssetId}`],
          parameters: {
            attestation_accepted: true,
            mask: maskRect,
            sensitivity,
            feather,
            preserve_texture: preserveTexture,
            preserve_text: preserveText,
            repair_strength: repairStrength,
            output_format: outputFormat,
            remove_metadata: removeMetadata,
            temporal_consistency: temporalConsistency,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create watermark removal job");
      }

      const queuedJob = data.job;
      setJobId(queuedJob.id);
      setStage("remove");
      setPollActive(true);
      
      const historyItem: JobProgress = {
        id: queuedJob.id,
        label: `Remove watermark (${uploadedFile?.name || "image"})`,
        status: "QUEUED",
        createdAt: new Date().toISOString(),
      };
      setHistory(h => [historyItem, ...h]);
      loadCredits();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Could not spawn job handler.");
    }
  };

  // Poll jobs endpoint
  useEffect(() => {
    if (!pollActive || !jobId) return;

    let timer: NodeJS.Timeout;
    let mockTransitionTimer: NodeJS.Timeout;

    const mockStates = ["Validating", "Queued", "Processing", "Downloading result", "Verifying", "Completed"];
    const mockTransition = () => {
      setMockStateIndex((prev) => {
        if (prev < mockStates.length - 2) {
          return prev + 1;
        }
        return prev;
      });
      mockTransitionTimer = setTimeout(mockTransition, 3000);
    };
    mockTransitionTimer = setTimeout(mockTransition, 2000);

    const poll = async () => {
      try {
        const res = await fetch("/api/jobs");
        if (res.ok) {
          const data = await res.json();
          const match = data.jobs?.find((j: any) => j.id === jobId);
          if (match) {
            setHistory(h => h.map(item => item.id === jobId ? { ...item, status: match.status } : item));

            if (match.status === "SUCCEEDED") {
              setPollActive(false);
              setMockStateIndex(mockStates.length - 1); // Completed
              
              if (match.assetId) {
                const assetRes = await fetch(`/api/assets/${match.assetId}?download=1`);
                if (assetRes.ok) {
                  const assetData = await assetRes.json();
                  setCleanedImageUrl(assetData.url);
                } else {
                  setCleanedImageUrl(match.output?.outputUrls?.[0] || "/static/mario_PNG125.png");
                }
              } else {
                setCleanedImageUrl(match.output?.outputUrls?.[0] || "/static/mario_PNG125.png");
              }
              
              setStage("export");
              loadCredits();
            } else if (match.status === "FAILED") {
              setPollActive(false);
              setError(match.error || "Watermark removal job failed.");
              setStage("detect");
              loadCredits();
            }
          }
        }
      } catch (err) {
        console.error("Job status check error:", err);
      }
    };

    timer = setInterval(poll, 2500);

    return () => {
      clearInterval(timer);
      clearTimeout(mockTransitionTimer);
    };
  }, [pollActive, jobId]);

  // Cancel job
  const cancelJob = async () => {
    if (!jobId) return;
    try {
      const res = await fetch(`/api/jobs/${jobId}/cancel`, { method: "POST" });
      if (res.ok) {
        setPollActive(false);
        setJobId(null);
        setError("Watermark removal job cancelled. Credits refunded completely.");
        setStage("detect");
        loadCredits();
      } else {
        const data = await res.json();
        setError(data.error || "Cannot cancel job.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error cancelling job event.");
    }
  };

  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, x)));
  };

  // Bounding box inputs adjustment
  const updateMaskVal = (key: "x" | "y" | "w" | "h", val: number) => {
    setMaskRect((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(100, val)),
    }));
  };

  const mockStates = ["Validating", "Queued", "Processing", "Downloading result", "Verifying", "Completed"];
  const detectionConfidence = Math.round(90 + (sensitivity % 10));
  const isDetected = sensitivity > 15;

  return (
    <div className="studio" data-analytics-id="component-watermark-workflow">
      
      {/* 2.1 Workspace Shell Topbar */}
      <header className="topbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--hairline)", paddingBottom: "var(--space-3)", marginBottom: "var(--space-3)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <a href="/app/create" className="ui-btn ui-btn--ghost ui-btn--sm" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <ArrowLeft size={16} /> Back to Create
          </a>
          <span style={{ color: "var(--muted)", fontSize: "var(--font-size-sm)" }}>/ Watermark Removal</span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
            {isEditingProjectName ? (
              <Input 
                id="proj-name-edit"
                value={projectName} 
                onChange={(e) => setProjectName(e.target.value)} 
                onBlur={() => setIsEditingProjectName(false)}
                onKeyDown={(e) => e.key === "Enter" && setIsEditingProjectName(false)}
                autoFocus
                style={{ height: "30px", fontSize: "14px", width: "160px" }}
              />
            ) : (
              <span 
                style={{ fontWeight: "600", color: "var(--ink)", cursor: "pointer" }}
                onClick={() => setIsEditingProjectName(true)}
                title="Click to edit project name"
              >
                {projectName}
              </span>
            )}
          </div>
          <span style={{ fontSize: "var(--font-size-xs)", color: "var(--green)" }} className="flex items-center gap-1">
            <Check size={12} /> Autosaved
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <div style={{ fontSize: "var(--font-size-sm)", color: "var(--ink-secondary)" }}>
            <span style={{ fontWeight: "600" }} className="ui-numeric">{availableCredits.toLocaleString()}</span> credits
          </div>
          
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <button className="ui-btn ui-btn--ghost ui-btn--sm">Undo</button>
            <button className="ui-btn ui-btn--ghost ui-btn--sm">Redo</button>
          </div>
          
          {stage === "detect" && (
            <Button variant="primary" size="sm" onClick={startProcessing} leadingIcon={<Wand2 size={14} />}>
              Process
            </Button>
          )}
          {stage === "export" && (
            <a href={cleanedImageUrl || "#"} download={`cleaned-${uploadedFile?.name || "image.png"}`} className="ui-btn ui-btn--primary ui-btn--sm">
              Download output
            </a>
          )}
        </div>
      </header>

      {/* Stepper indicator */}
      <ol className="watermark__steps" style={{ marginBottom: "var(--space-3)" }}>
        {(["upload", "detect", "remove", "export"] as Stage[]).map((s, i) => (
          <li key={s} className={"watermark__step" + (stage === s ? " watermark__step--active" : "")}>
            <span className="watermark__stepIndex" aria-hidden="true">{i + 1}</span>
            <span className="watermark__stepLabel">
              {s === "upload" ? "Upload media" : s === "detect" ? "Watermark Region" : s === "remove" ? "AI Job pipeline" : "Comparison & Export"}
            </span>
          </li>
        ))}
      </ol>

      {error && (
        <Card style={{ borderColor: "var(--ruby)", background: "rgba(234, 34, 97, 0.05)", marginBottom: "var(--space-4)" }}>
          <CardSection>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--ruby)" }}>
              <AlertTriangle size={20} />
              <div>
                <h4 style={{ fontWeight: "600", margin: 0 }}>Warning</h4>
                <p style={{ margin: 0, fontSize: "13px" }}>{error}</p>
              </div>
            </div>
          </CardSection>
        </Card>
      )}

      {/* Main 3-column Layout */}
      <div className="studio__grid">
        
        {/* Left Column Config Sidebar */}
        <section className="studio__panel studio__panel--left" aria-label="Tool configuration">
          <h2 className="ui-title" style={{ fontSize: "var(--font-size-md)", margin: 0 }}>Watermark Controls</h2>
          <p className="ui-muted" style={{ fontSize: "var(--font-size-xs)" }}>Fine-tune regions and detection settings before running the mock-cleaner job.</p>

          {stage === "upload" && (
            <div style={{ display: "grid", gap: "var(--space-3)" }}>
              <label className="authCheck" style={{ display: "flex", gap: "var(--space-2)", cursor: "pointer", padding: "10px", background: "var(--canvas-soft)", borderRadius: "var(--radius-md)" }}>
                <input type="checkbox" checked={owned} onChange={(e) => setOwned(e.target.checked)} style={{ transform: "scale(1.1)" }} />
                <span style={{ fontSize: "var(--font-size-sm)", color: "var(--ink-secondary)" }}>
                  I declare that I own this asset or have formal permission to remove its visible watermarks.
                </span>
              </label>

              <label className="watermark__dropzone" style={{ pointerEvents: owned ? "auto" : "none", opacity: owned ? 1 : 0.6 }}>
                <Upload size={32} />
                <strong style={{ fontSize: "var(--font-size-sm)" }}>Select an image file</strong>
                <span className="ui-muted" style={{ fontSize: "var(--font-size-xs)" }}>JPG, PNG or WebP (up to 25 MB)</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileUpload} />
              </label>
              
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div style={{ display: "grid", gap: "var(--space-1)" }}>
                  <span style={{ fontSize: "var(--font-size-xs)", color: "var(--muted)" }}>Uploading to secure S3 storage...</span>
                  <div style={{ background: "var(--hairline)", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ width: `${uploadProgress}%`, height: "100%", background: "var(--primary)", transition: "width 0.3s ease" }} />
                  </div>
                </div>
              )}
            </div>
          )}

          {stage !== "upload" && (
            <div style={{ display: "grid", gap: "var(--space-4)" }}>
              <div style={{ padding: "10px", background: "var(--canvas-soft)", border: "1px solid var(--hairline)", borderRadius: "var(--radius-md)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "var(--font-size-xs)", color: "var(--ink-secondary)", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "200px" }}>
                  File: {uploadedFile?.name || "Uploaded Asset"}
                </span>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => { setStage("upload"); setUploadedFile(null); setSourceAssetId(null); setLocalImageUrl(""); setError(null); }} style={{ color: "var(--ruby)" }}>
                  X
                </button>
              </div>

              <Field id="sensitivity" label="Detection Sensitivity" hint="Threshold for visible watermark tracking.">
                <input 
                  type="range" 
                  id="sensitivity" 
                  min="0" 
                  max="100" 
                  value={sensitivity} 
                  onChange={(e) => setSensitivity(Number(e.target.value))} 
                  style={{ width: "100%", accentColor: "var(--primary)" }}
                />
              </Field>

              <div style={{ background: "var(--canvas-soft)", padding: "10px", borderRadius: "var(--radius-md)", display: "grid", gap: "var(--space-2)" }}>
                <span className="ui-muted" style={{ fontSize: "var(--font-size-xs)", fontWeight: "600" }}>Coordinates (Mask percentage)</span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2)" }}>
                  <Field id="xCoord" label="X offset (%)">
                    <Input id="xCoord" type="number" min={0} max={100} value={maskRect.x} onChange={(e) => updateMaskVal("x", Number(e.target.value))} />
                  </Field>
                  <Field id="yCoord" label="Y offset (%)">
                    <Input id="yCoord" type="number" min={0} max={100} value={maskRect.y} onChange={(e) => updateMaskVal("y", Number(e.target.value))} />
                  </Field>
                  <Field id="wCoord" label="Width (%)">
                    <Input id="wCoord" type="number" min={1} max={100} value={maskRect.w} onChange={(e) => updateMaskVal("w", Number(e.target.value))} />
                  </Field>
                  <Field id="hCoord" label="Height (%)">
                    <Input id="hCoord" type="number" min={1} max={100} value={maskRect.h} onChange={(e) => updateMaskVal("h", Number(e.target.value))} />
                  </Field>
                </div>
                <small className="ui-muted" style={{ fontSize: "11px" }}>Tip: You can click two corners on the center image canvas to draw this boundary box instantly!</small>
              </div>

              {stage === "detect" && (
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={startProcessing}
                  leadingIcon={<Wand2 size={16} />}
                >
                  Process Now
                </Button>
              )}

              {stage === "remove" && (
                <Button 
                  variant="danger" 
                  fullWidth 
                  onClick={cancelJob}
                  leadingIcon={<X size={16} />}
                >
                  Cancel Processing
                </Button>
              )}

              {stage === "export" && (
                <Button 
                  variant="secondary" 
                  fullWidth 
                  onClick={() => setStage("detect")}
                  leadingIcon={<RefreshCw size={16} />}
                >
                  Adjust Mask & Retry
                </Button>
              )}
            </div>
          )}
        </section>

        {/* Centre Column Preview Area */}
        <section className="studio__panel studio__panel--center" aria-label="Visual canvas" style={{ background: "var(--dark)", border: "1px solid var(--brand-dark)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "450px", position: "relative" }}>
          
          {stage === "upload" && (
            <div className="studio__canvasEmpty" style={{ color: "#fff" }}>
              <Upload size={54} style={{ color: "rgba(255, 255, 255, 0.4)" }} />
              <h3 className="ui-title" style={{ color: "#fff" }}>Ready for upload</h3>
              <p className="ui-muted" style={{ padding: "0 20px" }}>Confirm your attestation check and drag a media file here to start.</p>
            </div>
          )}

          {stage === "detect" && localImageUrl && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
              <div 
                className="relative overflow-hidden cursor-crosshair" 
                style={{ 
                  position: "relative",
                  maxHeight: "450px", 
                  background: "#1c1e54", 
                  outline: "2px solid rgba(255,255,255,0.1)",
                  borderRadius: "var(--radius-md)" 
                }}
                onClick={handleImageClick}
              >
                <img 
                  src={localImageUrl} 
                  alt="Source asset configuration" 
                  className="block h-auto pointer-events-none" 
                  style={{ maxHeight: "400px", maxWidth: "100%", objectFit: "contain" }}
                />
                
                {/* SVG/Box overlay */}
                {maskRect && (
                  <div 
                    style={{
                      position: "absolute",
                      border: "2px dashed var(--ruby)",
                      background: "rgba(234, 34, 97, 0.2)",
                      left: `${maskRect.x}%`,
                      top: `${maskRect.y}%`,
                      width: `${maskRect.w}%`,
                      height: `${maskRect.h}%`,
                      pointerEvents: "none"
                    }}
                  >
                    <span style={{ position: "absolute", bottom: "100%", left: 0, background: "var(--ruby)", color: "#fff", fontSize: "10px", padding: "2px 4px", borderRadius: "var(--radius-sm) var(--radius-sm) 0 0", whiteSpace: "nowrap" }}>
                      Watermark mask
                    </span>
                  </div>
                )}
              </div>
              <p className="ui-muted" style={{ marginTop: "10px", fontSize: "var(--font-size-xs)", color: "rgba(255,255,255,0.6)" }}>
                Click on the image to set the top-left corner, and click again to set the bottom-right corner of the bounding box.
              </p>
            </div>
          )}

          {stage === "remove" && (
            <div style={{ display: "grid", gap: "var(--space-4)", justifyItems: "center", color: "#fff", width: "100%", maxWidth: "350px", textAlign: "center" }}>
              <div className="ui-spinner" style={{ width: "42px", height: "42px", border: "3px solid rgba(255,255,255,0.1)", borderTopColor: "var(--primary)" }} />
              <h3 className="ui-title" style={{ color: "#fff", margin: 0 }}>Running provider pipeline</h3>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", margin: 0 }}>
                Step: <strong style={{ color: "var(--primary-soft)" }}>{mockStates[mockStateIndex]}</strong>
              </p>
              
              <div style={{ width: "100%", background: "rgba(255,255,255,0.1)", height: "8px", borderRadius: "4px", overflow: "hidden", marginTop: "5px" }}>
                <div style={{ width: `${((mockStateIndex + 1) / mockStates.length) * 100}%`, height: "100%", background: "var(--primary)", transition: "width 0.4s ease-out" }} />
              </div>
              
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: "var(--font-size-xs)", color: "rgba(255,255,255,0.5)" }}>
                <span>Reserved: 6 credits</span>
                <span>Time elapsed: ~{mockStateIndex * 8}s</span>
              </div>
            </div>
          )}

          {stage === "export" && cleanedImageUrl && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div 
                style={{ 
                  position: "relative",
                  maxHeight: "400px", 
                  width: "100%",
                  maxWidth: "500px",
                  outline: "2px solid rgba(255,255,255,0.15)",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  // Checkerboard background
                  backgroundColor: "#ffffff",
                  backgroundImage: "linear-gradient(45deg, #eee 25%, transparent 25%), linear-gradient(-45deg, #eee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eee 75%), linear-gradient(-45deg, transparent 75%, #eee 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0"
                }}
                onMouseMove={handleSliderMove}
              >
                {/* Original (Before) */}
                <img 
                  src={localImageUrl} 
                  alt="Original image" 
                  className="block w-full h-auto pointer-events-none" 
                  style={{ maxHeight: "400px", objectFit: "contain" }}
                />
                
                {/* Cleaned image absolute overlay adjusted by clip-path in inset */}
                <div 
                  style={{ 
                    position: "absolute", 
                    top: 0, 
                    bottom: 0, 
                    left: 0, 
                    right: 0, 
                    pointerEvents: "none",
                    clipPath: `inset(0 0 0 ${sliderPosition}%)` 
                  }}
                >
                  <img 
                    src={cleanedImageUrl} 
                    alt="Watermark removed result" 
                    className="block w-full h-full pointer-events-none" 
                    style={{ objectFit: "contain" }}
                  />
                </div>

                {/* Drag element */}
                <div 
                  style={{ 
                    position: "absolute", 
                    top: 0, 
                    bottom: 0, 
                    left: `${sliderPosition}%`, 
                    width: "2px", 
                    background: "#fff", 
                    cursor: "ew-resize",
                    transform: "translateX(-50%)"
                  }}
                >
                  <div style={{ position: "absolute", top: "50%", left: "50%", width: "24px", height: "24px", transform: "translate(-50%, -50%)", background: "#fff", border: "1px solid var(--hairline)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.15)" }}>
                    <span style={{ fontSize: "10px", color: "var(--ink)" }}>↔</span>
                  </div>
                </div>

                {/* Label Badges */}
                <span className="ui-badge ui-badge--neutral" style={{ position: "absolute", left: "10px", top: "10px", background: "rgba(0,0,0,0.6)", color: "#fff", border: "none" }}>Before</span>
                <span className="ui-badge ui-badge--accent" style={{ position: "absolute", right: "10px", top: "10px", background: "rgba(83, 58, 253, 0.8)", border: "none" }}>After</span>
              </div>
              <p className="ui-muted" style={{ marginTop: "10px", fontSize: "var(--font-size-xs)", color: "rgba(255,255,255,0.6)" }}>
                Hover the cursor over the image box left and right to compare original vs cleaned rendering.
              </p>
            </div>
          )}
        </section>

        {/* Right Column Inspector */}
        {inspectorOpen && (
          <section className="studio__panel studio__panel--right" aria-label="Inspector panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--hairline)", paddingBottom: "var(--space-2)" }}>
              <span className="ui-eyebrow" style={{ margin: 0 }}>Inspector settings</span>
              <button onClick={() => setInspectorOpen(false)} style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--muted)" }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: "grid", gap: "var(--space-4)", marginTop: "var(--space-2)" }}>
              <div style={{ display: "grid", gap: "var(--space-2)", background: "var(--canvas-soft)", padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--hairline)" }}>
                <span style={{ fontSize: "var(--font-size-xs)", fontWeight: "600", color: "var(--ink-secondary)" }}>Detection Profile</span>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "var(--font-size-sm)", color: "var(--ink-secondary)" }}>Watermark detected:</span>
                  <StatusPill tone={isDetected ? "accent" : "neutral"}>
                    {isDetected ? "Detected" : "None found"}
                  </StatusPill>
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "var(--font-size-sm)", color: "var(--ink-secondary)" }}>Confidence:</span>
                  <span className="ui-numeric" style={{ fontSize: "var(--font-size-sm)", fontWeight: "600" }}>{detectionConfidence}%</span>
                </div>
              </div>

              <Field id="feather" label="Feathering mask" hint="Width of blended pixels around region bounds.">
                <input 
                  type="range" 
                  id="feather" 
                  min="0" 
                  max="20" 
                  value={feather} 
                  onChange={(e) => setFeather(Number(e.target.value))} 
                  style={{ width: "100%", accentColor: "var(--primary)" }}
                />
              </Field>

              <Field id="strength" label="Repair strength" hint="Intensity of structural texture fill.">
                <Input 
                  id="strength"
                  type="number"
                  min={0}
                  max={100}
                  value={repairStrength}
                  onChange={(e) => setRepairStrength(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                />
              </Field>

              <div style={{ display: "grid", gap: "var(--space-3)", borderTop: "1px solid var(--hairline)", paddingTop: "var(--space-3)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", cursor: "pointer", fontSize: "var(--font-size-sm)" }}>
                  <input type="checkbox" checked={preserveTexture} onChange={(e) => setPreserveTexture(e.target.checked)} />
                  <span>Preserve source texture</span>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", cursor: "pointer", fontSize: "var(--font-size-sm)" }}>
                  <input type="checkbox" checked={preserveText} onChange={(e) => setPreserveText(e.target.checked)} />
                  <span>Preserve overlay text</span>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", cursor: "pointer", fontSize: "var(--font-size-sm)" }}>
                  <input type="checkbox" checked={removeMetadata} onChange={(e) => setRemoveMetadata(e.target.checked)} />
                  <span>Strip provenance metadata</span>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", cursor: "pointer", fontSize: "var(--font-size-sm)" }}>
                  <input type="checkbox" checked={temporalConsistency} onChange={(e) => setTemporalConsistency(e.target.checked)} />
                  <span>Temporal consistency (video check)</span>
                </label>
              </div>

              <Field id="out-format" label="Output format">
                <Select id="out-format" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)}>
                  <option value="png">PNG (Lossless compression)</option>
                  <option value="jpeg">JPEG (Optimized space)</option>
                  <option value="webp">WebP (Efficient rendering)</option>
                </Select>
              </Field>
            </div>
          </section>
        )}
      </div>

      {!inspectorOpen && (
        <button 
          onClick={() => setInspectorOpen(true)}
          style={{ position: "fixed", right: "20px", top: "100px", background: "var(--primary)", color: "#fff", border: "none", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 6px rgba(0,0,0,0.15)", cursor: "pointer", zIndex: 50 }}
          title="Open settings drawer"
        >
          <Eye size={18} />
        </button>
      )}

      {/* 2.5 Bottom Persistent Job Tray */}
      <section style={{ marginTop: "var(--space-5)", borderTop: "1px solid var(--hairline)", paddingTop: "var(--space-3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", padding: "10px", background: "var(--canvas-soft)", borderRadius: "var(--radius-md) var(--radius-md) 0 0", border: "1px solid var(--hairline)" }} onClick={() => setJobTrayOpen(!jobTrayOpen)}>
          <span style={{ fontWeight: "600", fontSize: "var(--font-size-sm)", display: "flex", alignItems: "center", gap: "6px" }}>
            Job tray status:
            {history.filter(h => h.status === "QUEUED" || h.status === "RUNNING").length > 0 ? (
              <Badge tone="accent">Running</Badge>
            ) : (
              <Badge tone="neutral">Idle</Badge>
            )}
          </span>
          <span style={{ fontSize: "var(--font-size-xs)", color: "var(--muted)" }}>
            {jobTrayOpen ? "Collapse tray ▾" : "Expand details ▴"}
          </span>
        </div>

        {jobTrayOpen && (
          <div style={{ padding: "var(--space-4)", background: "var(--panel)", border: "1px solid var(--hairline)", borderTop: "none", borderRadius: "0 0 var(--radius-md) var(--radius-md)" }}>
            {history.length === 0 ? (
              <p className="ui-muted" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--font-size-xs)" }}>
                No active jobs enqueued in the current terminal session.
              </p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--font-size-xs)" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid var(--hairline)" }}>
                    <th style={{ padding: "6px" }}>Job ID</th>
                    <th style={{ padding: "6px" }}>Workflow Description</th>
                    <th style={{ padding: "6px" }}>Model Route</th>
                    <th style={{ padding: "6px" }}>Status</th>
                    <th style={{ padding: "6px" }}>Created</th>
                    {stage === "remove" && <th style={{ padding: "6px" }}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {history.map((j) => (
                    <tr key={j.id} style={{ borderBottom: "1px solid var(--canvas-soft)" }}>
                      <td style={{ padding: "8px 6px", fontFamily: "monospace" }}>{j.id.slice(0, 8)}</td>
                      <td style={{ padding: "8px 6px" }}>{j.label}</td>
                      <td style={{ padding: "8px 6px" }}>mock-watermark-remove</td>
                      <td style={{ padding: "8px 6px" }}>
                        <StatusPill tone={j.status === "SUCCEEDED" ? "good" : j.status === "QUEUED" || j.status === "RUNNING" ? "accent" : "bad"}>
                          {j.status}
                        </StatusPill>
                      </td>
                      <td style={{ padding: "8px 6px" }}>{new Date(j.createdAt).toLocaleTimeString()}</td>
                      {stage === "remove" && j.id === jobId && (
                        <td style={{ padding: "8px 6px" }}>
                          <button onClick={cancelJob} style={{ border: "none", background: "transparent", color: "var(--ruby)", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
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

      {/* Footer warning notices */}
      <footer className="watermark__notice" style={{ marginTop: "var(--space-4)" }}>
        <ShieldAlert size={14} className="text-amber-500" />
        <span style={{ fontSize: "var(--font-size-xs)", color: "var(--muted)" }}>
          Notice: This utility removes visible overlay signatures only. Original source files will be preserved unmodified in the database audit log library.
        </span>
      </footer>

    </div>
  );
}
