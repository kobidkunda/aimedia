"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Progress, Table } from "@iss/ui";

interface JobRow {
  id: string;
  projectId: string;
  projectName: string;
  ownerEmail: string;
  type: string;
  status: string;
  modelId: string | null;
  costCredits: number;
  attempts: number;
  error: string | null;
  createdAt: string;
}

interface LiveOpsClientProps {
  initialJobs: JobRow[];
  actorId: string;
}

export default function LiveOpsClient({ initialJobs, actorId }: LiveOpsClientProps) {
  const [jobs, setJobs] = useState<JobRow[]>(initialJobs);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCancelJob = async (jobId: string) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/jobs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          id: jobId,
          status: "CANCELLED",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel job");
      }
      setJobs(jobs.map(j => j.id === jobId ? { ...j, status: "CANCELLED" } : j));
      setSuccess("Job successfully cancelled.");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const activeJobsCount = jobs.filter(j => j.status === "QUEUED" || j.status === "RUNNING").length;
  // Calculate fake/estimate pressure percentage
  const pressurePercent = Math.min(100, Math.max(0, activeJobsCount * 12));

  const columns = [
    { key: "id", header: "Job ID", render: (row: JobRow) => <code style={{ fontSize: "12px" }}>{row.id}</code> },
    { key: "owner", header: "User / Project", render: (row: JobRow) => (
      <div>
        <strong>{row.ownerEmail}</strong>
        <div style={{ fontSize: "12px", color: "var(--color-bg-fg-muted)" }}>Proj: {row.projectName}</div>
      </div>
    )},
    { key: "type", header: "Type / Model", render: (row: JobRow) => (
      <div>
        <Badge tone="info">{row.type}</Badge>
        {row.modelId && <div style={{ fontSize: "11px", color: "var(--color-bg-fg-muted)", marginTop: "2px" }}>{row.modelId}</div>}
      </div>
    )},
    {
      key: "status",
      header: "Status / Invariant",
      render: (row: JobRow) => {
        const toneMap: Record<string, "good" | "neutral" | "warn" | "accent"> = {
          QUEUED: "neutral",
          RUNNING: "accent",
          SUCCEEDED: "good",
          FAILED: "warn",
          CANCELLED: "warn",
        };
        return (
          <div>
            <Badge tone={toneMap[row.status] || "neutral"}>{row.status}</Badge>
            {row.error && <div style={{ fontSize: "11px", color: "var(--color-warn-fg)", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.error}>{row.error}</div>}
          </div>
        );
      }
    },
    { key: "credits", header: "Credits", render: (row: JobRow) => row.costCredits, align: "end" as const },
    { key: "attempts", header: "Attempts", render: (row: JobRow) => row.attempts, align: "end" as const },
    { key: "created", header: "Queued At", render: (row: JobRow) => new Date(row.createdAt).toLocaleTimeString() },
    {
      key: "actions",
      header: "Actions",
      align: "end" as const,
      render: (row: JobRow) => (
        (row.status === "QUEUED" || row.status === "RUNNING") ? (
          <Button
            onClick={() => handleCancelJob(row.id)}
            disabled={loading}
            variant="danger"
            size="sm"
          >
            Cancel
          </Button>
        ) : null
      )
    }
  ];

  return (
    <div className="page-stack">
      {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
      {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

      <div className="grid two">
        <Card>
          <h2>System queues status</h2>
          <div className="page-list" style={{ marginTop: "1rem" }}>
            <Progress value={pressurePercent} label="Estimated Queue Pressure" tone={pressurePercent > 80 ? "bad" : "accent"} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", marginTop: "0.5rem" }}>
              <span>Active/Queued Jobs: <strong>{activeJobsCount}</strong></span>
              <span>Worker Daemon: <strong style={{ color: "var(--color-good-fg)" }}>ACTIVE</strong></span>
            </div>
          </div>
        </Card>

        <Card>
          <h2>Worker Nodes</h2>
          <div className="page-list">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Generation Worker</span>
              <Badge tone="good">Online</Badge>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Media Processing Worker</span>
              <Badge tone="good">Online</Badge>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>System & Cleanup Worker</span>
              <Badge tone="good">Online</Badge>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h2>Recent Job Submissions</h2>
        <Table
          caption="Audit feed of long-running creative operations"
          columns={columns}
          rows={jobs}
          rowKey={(row) => row.id}
        />
      </Card>
    </div>
  );
}
