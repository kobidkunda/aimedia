"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Card, CardSection, Field, Input, Textarea } from "@iss/ui";

export interface HumanRoutingRow {
  id: string;
  projectName: string | null;
  ownerId: string;
  capability: string;
  routingMode: string;
  routingStatus: string | null;
  humanNotes: string | null;
  moderationCaseId: string | null;
  moderationReason: string | null;
  createdAt: string;
}

function routingTone(mode: string): "info" | "warn" | "good" | "neutral" {
  if (mode === "HUMAN_ONLY") return "warn";
  if (mode === "AI_FALLBACK_TO_HUMAN") return "warn";
  if (mode === "AI_WITH_HUMAN_REVIEW") return "info";
  return "neutral";
}

function statusLabel(status: string | null): string {
  switch (status) {
    case "AWAITING_HUMAN":
      return "Awaiting human";
    case "PENDING_HUMAN_REVIEW":
      return "Pending review";
    default:
      return status ?? "Unknown";
  }
}

export default function HumanRoutingClient({ initialRows, actorId }: { initialRows: HumanRoutingRow[]; actorId: string }) {
  const [rows, setRows] = useState<HumanRoutingRow[]>(initialRows);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pending = useMemo(() => rows.filter((r) => r.routingStatus === "AWAITING_HUMAN" || r.routingStatus === "PENDING_HUMAN_REVIEW"), [rows]);

  const resolve = async (row: HumanRoutingRow) => {
    setWorkingId(row.id);
    setError("");
    setSuccess("");
    if (!outputUrl.trim()) {
      setError("At least one output URL is required to resolve a human-routed job.");
      setWorkingId(null);
      return;
    }
    try {
      const response = await fetch("/api/admin/routing/human/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          jobId: row.id,
          outputUrls: outputUrl.split(/\s+/).map((u) => u.trim()).filter(Boolean),
          notes: notes.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to resolve job");
      setRows(rows.filter((r) => r.id !== row.id));
      setExpanded(null);
      setOutputUrl("");
      setNotes("");
      setSuccess(`Resolved job ${row.id.slice(0, 8)} and settled the credit reservation.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resolve job");
    } finally {
      setWorkingId(null);
    }
  };

  const cancel = async (row: HumanRoutingRow) => {
    setWorkingId(row.id);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/jobs/${row.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actorId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to cancel job");
      setRows(rows.filter((r) => r.id !== row.id));
      setSuccess(`Cancelled job ${row.id.slice(0, 8)} and released the reservation.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel job");
    } finally {
      setWorkingId(null);
    }
  };

  if (pending.length === 0) {
    return (
      <div className="ui-page-state">
        <p className="ui-muted">No jobs are currently waiting on a human operator.</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      {error ? (
        <div className="ui-page-state ui-page-state--error" role="alert">
          <p className="ui-muted">{error}</p>
        </div>
      ) : null}
      {success ? <div className="ui-callout ui-callout--good">{success}</div> : null}

      {pending.map((row) => {
        const isOpen = expanded === row.id;
        return (
          <Card key={row.id} data-analytics-id={`human-routing-${row.id}`}>
            <CardSection>
              <div className="adminRoutingRow__head">
                <div>
                  <div className="adminRoutingRow__id">{row.id}</div>
                  <div className="ui-muted">
                    {row.projectName ?? "Unassigned"} · {row.capability} · {new Date(row.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="adminRoutingRow__badges">
                  <Badge tone={routingTone(row.routingMode)}>{row.routingMode}</Badge>
                  <Badge tone="warn">{statusLabel(row.routingStatus)}</Badge>
                </div>
              </div>

              {row.moderationReason ? (
                <p className="ui-muted" style={{ marginTop: "12px" }}>{row.moderationReason}</p>
              ) : null}
              {row.humanNotes ? (
                <p className="ui-muted" style={{ marginTop: "8px" }}>Operator note: {row.humanNotes}</p>
              ) : null}

              <div className="adminRoutingRow__actions">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setExpanded(isOpen ? null : row.id)}
                >
                  {isOpen ? "Close" : "Resolve"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={workingId === row.id}
                  onClick={() => cancel(row)}
                >
                  Cancel & release
                </Button>
              </div>

              {isOpen ? (
                <div className="adminRoutingRow__form" style={{ marginTop: "16px", display: "grid", gap: "12px" }}>
                  <Field id="human-routing-output" label="Replacement output URLs (one per line or space separated)">
                    <Textarea
                      value={outputUrl}
                      onChange={(e) => setOutputUrl(e.target.value)}
                      placeholder="https://cdn.example.com/asset-1.mp4"
                      rows={3}
                    />
                  </Field>
                  <Field id="human-routing-notes" label="Operator notes (optional)">
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Approved after manual QA pass"
                    />
                  </Field>
                  <div>
                    <Button size="sm" disabled={workingId === row.id} onClick={() => resolve(row)}>
                      Complete job
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardSection>
          </Card>
        );
      })}
    </div>
  );
}
