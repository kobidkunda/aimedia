"use client";

import React, { useState, useEffect } from "react";
import { Button, Card, Field, Input, Select, Table, Badge } from "@iss/ui";

interface Project {
  id: string;
  name: string;
}

interface Job {
  id: string;
  projectId: string;
  type: string;
  status: string;
  modelId: string | null;
  prompt: string;
  output: any;
  error: string | null;
  costCredits: number;
  createdAt: string;
}

interface CreateStudioClientProps {
  userId: string;
}

const MODELS = [
  { id: "gpt-4o-mini", name: "gpt-4o-mini (Text Completion)", cost: 1, type: "Text" },
  { id: "dall-e-3", name: "dall-e-3 (Image Generation)", cost: 5, type: "Image" },
  { id: "mock-video-model", name: "mock-video-model (Video Generation)", cost: 20, type: "Video" },
];

export default function CreateStudioClient({ userId }: CreateStudioClientProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [projectLoading, setProjectLoading] = useState(false);

  const [modelId, setModelId] = useState("gpt-4o-mini");
  const [prompt, setPrompt] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedModel = MODELS.find(m => m.id === modelId) || { id: "gpt-4o-mini", name: "gpt-4o-mini (Text Completion)", cost: 1, type: "Text" };

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
        if (data.projects && data.projects.length > 0 && !selectedProjectId) {
          setSelectedProjectId(data.projects[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error("Failed to load jobs", err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchJobs();
  }, []);

  // Poll for job updates every 3 seconds if there are running or queued jobs
  useEffect(() => {
    const hasPendingJobs = jobs.some(j => j.status === "QUEUED" || j.status === "RUNNING");
    if (!hasPendingJobs) return;

    const timer = setInterval(() => {
      fetchJobs();
    }, 3000);

    return () => clearInterval(timer);
  }, [jobs]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    setProjectLoading(true);
    setError("");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newProjectName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create project");
      }
      setProjects([data.project, ...projects]);
      setSelectedProjectId(data.project.id);
      setNewProjectName("");
      setSuccess("Project \"" + data.project.name + "\" successfully created.");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setProjectLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedProjectId) {
      setError("Please select or create a project first.");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId,
          prompt: prompt.trim(),
          modelId: modelId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate generation");
      }

      setSuccess("Generation job successfully queued.");
      setPrompt("");
      fetchJobs();
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: "id", header: "Job ID", render: (row: Job) => <code style={{ fontSize: "0.85rem" }}>{row.id.slice(0, 8)}...</code> },
    { key: "modelId", header: "Model", render: (row: Job) => <strong>{row.modelId || "unknown"}</strong> },
    { key: "prompt", header: "Prompt", render: (row: Job) => <span style={{ fontSize: "0.9rem", color: "var(--color-fg-muted)" }}>{row.prompt}</span> },
    {
      key: "status",
      header: "Status",
      render: (row: Job) => {
        let tone: "good" | "warn" | "neutral" | "info" = "neutral";
        if (row.status === "SUCCEEDED") tone = "good";
        if (row.status === "FAILED") tone = "warn";
        if (row.status === "RUNNING") tone = "info";
        return <Badge tone={tone}>{row.status}</Badge>;
      }
    },
    { key: "costCredits", header: "Cost", render: (row: Job) => row.costCredits + " credits" },
    {
      key: "output",
      header: "Asset Output",
      render: (row: Job) => {
        if (row.status !== "SUCCEEDED" || !row.output) {
          return row.error ? (
            <span style={{ color: "var(--color-warn-fg)", fontSize: "0.85rem" }}>{row.error}</span>
          ) : (
            <span style={{ color: "var(--color-fg-muted)", fontSize: "0.85rem" }}>Processing...</span>
          );
        }

        const outputUrls = row.output.outputUrls || [];
        const isText = row.modelId === "gpt-4o-mini";
        const isVideo = row.modelId === "mock-video-model";

        if (isText) {
          return (
            <div style={{
              background: "var(--color-bg-subtle)", 
              padding: "0.5rem", 
              borderRadius: "4px", 
              fontSize: "0.85rem",
              whiteSpace: "pre-wrap",
              border: "1px solid var(--color-border)"
            }}>
              {outputUrls[0] || "No text returned"}
            </div>
          );
        }

        if (isVideo) {
          return (
            <video 
              src={outputUrls[0]} 
              controls 
              style={{ maxWidth: "240px", borderRadius: "4px", border: "1px solid var(--color-border)" }}
            />
          );
        }

        // Image output (DALL-E-3)
        return (
          <img 
            src={outputUrls[0]} 
            alt={row.prompt}
            style={{ maxWidth: "160px", borderRadius: "4px", border: "1px solid var(--color-border)" }}
          />
        );
      }
    }
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {error && <div className="error-message" style={{ color: "var(--color-warn-fg)" }} role="alert">{error}</div>}
      {success && <div className="success-message" style={{ color: "var(--color-good-fg)" }} role="status">{success}</div>}

      <div className="grid two" style={{ gap: "2rem", alignItems: "start" }}>
        {/* Creation Input Panel */}
        <Card>
          <h2>Start New Generation</h2>
          
          <form onSubmit={handleGenerate} className="generation-form">
            <Field id="project-select" label="Select Target Project" required>
              <Select
                id="project-select"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                disabled={projects.length === 0}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </Field>

            <Field id="model-select" label="Select Generation Model" required>
              <Select
                id="model-select"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </Select>
            </Field>

            <Field 
              id="prompt-input" 
              label="Creative Prompt" 
              required
              hint={"Cost capability: " + selectedModel.type + ". This generation will reserve " + selectedModel.cost + " credits."}
            >
              <Input
                id="prompt-input"
                name="prompt"
                type="text"
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. A gorgeous cyberpunk cityscape, or write a short story..."
              />
            </Field>

            <div style={{ marginTop: "1.5rem" }}>
              <Button type="submit" disabled={submitting || projects.length === 0} style={{ width: "100%" }}>
                {submitting ? "Queuing generation..." : "Generate (" + selectedModel.cost + " Credits)"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Project Setup Panel */}
        <Card>
          <h2>Project Administration</h2>
          <p style={{ color: "var(--color-fg-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
            Generations require a target project boundary. Create a new campaign or workspace project below.
          </p>

          <form onSubmit={handleCreateProject} className="generation-form">
            <Field id="new-project-name" label="New Project Name" required>
              <Input
                id="new-project-name"
                name="newProjectName"
                type="text"
                required
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="e.g. Q3 Summer Ads campaign"
              />
            </Field>

            <div style={{ marginTop: "1.5rem" }}>
              <Button type="submit" disabled={projectLoading} variant="secondary" style={{ width: "100%" }}>
                {projectLoading ? "Creating project..." : "Create Project"}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Creation Activity Table */}
      <Card>
        <h2>Recent Generations Activity</h2>
        {jobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-fg-muted)" }}>
            No generation jobs launched yet. Select a model and submit a prompt above.
          </div>
        ) : (
          <Table
            caption="History of AI creation workflows"
            columns={columns}
            rows={jobs}
            rowKey={(row) => row.id}
          />
        )}
      </Card>
    </div>
  );
}
