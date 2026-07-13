"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface ModerationCaseListItem {
  id: string;
  kind: string;
  status: string;
  reason: string | null;
  createdAt: string;
  subjectEmail?: string | null;
}

interface ModerationClientProps {
  initialCases: ModerationCaseListItem[];
  actorId: string;
}

export default function ModerationClient({ initialCases, actorId }: ModerationClientProps) {
  const [cases, setCases] = useState<ModerationCaseListItem[]>(initialCases);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState("PROMPT");
  const [reason, setReason] = useState("");

  const handleUpdateStatus = async (caseId: string, newStatus: string) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/moderation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          id: caseId,
          status: newStatus,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update case status");
      }
      setCases(cases.map(c => c.id === caseId ? { ...c, status: newStatus } : c));
      setSuccess(`Successfully set case status to ${newStatus}.`);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Target user email is required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          email: email.trim(),
          kind,
          reason: reason.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to flag user");
      }

      const newCase: ModerationCaseListItem = {
        id: data.case.id,
        kind: data.case.kind,
        status: data.case.status,
        reason: data.case.reason,
        createdAt: data.case.createdAt,
        subjectEmail: email.trim(),
      };

      setCases([newCase, ...cases]);
      setSuccess(`Successfully opened safety case for ${email.trim()}.`);
      setEmail("");
      setReason("");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "kind", header: "Kind", render: (row: ModerationCaseListItem) => <Badge tone="info">{row.kind}</Badge> },
    { key: "email", header: "Subject", render: (row: ModerationCaseListItem) => row.subjectEmail || "N/A" },
    { key: "reason", header: "Reason", render: (row: ModerationCaseListItem) => row.reason || "-" },
    { key: "created", header: "Reported At", render: (row: ModerationCaseListItem) => new Date(row.createdAt).toLocaleString() },
    {
      key: "status",
      header: "Status",
      render: (row: ModerationCaseListItem) => {
        const toneMap: Record<string, "good" | "neutral" | "warn" | "accent"> = {
          PENDING: "neutral",
          APPROVED: "good",
          REJECTED: "warn",
          ESCALATED: "accent",
        };
        return <Badge tone={toneMap[row.status] || "neutral"}>{row.status}</Badge>;
      }
    },
    {
      key: "actions",
      header: "Actions",
      align: "end" as const,
      render: (row: ModerationCaseListItem) => (
        <div style={{ display: "flex", gap: "0.25rem", justifyContent: "flex-end" }}>
          {row.status === "PENDING" && (
            <>
              <Button onClick={() => handleUpdateStatus(row.id, "APPROVED")} disabled={loading} size="sm" variant="secondary">
                Approve
              </Button>
              <Button onClick={() => handleUpdateStatus(row.id, "REJECTED")} disabled={loading} size="sm" variant="danger">
                Reject
              </Button>
            </>
          )}
          {row.status !== "ESCALATED" && row.status !== "APPROVED" && row.status !== "REJECTED" && (
            <Button onClick={() => handleUpdateStatus(row.id, "ESCALATED")} disabled={loading} size="sm" variant="ghost">
              Escalate
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="grid two">
      <Card>
        <h2>Quarantine & Moderation Cases</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

        <Table
          caption="Pending and reviewed safety items"
          columns={columns}
          rows={cases}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>Flag Account / Content</h2>
        <form onSubmit={handleSubmit} className="generation-form">
          <Field id="email" label="Subject User Email" required>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="e.g. client@iss.media"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field id="kind" label="Flagged Category" required>
            <Select
              id="kind"
              name="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="PROMPT">Abusive/NSFW Prompt Generation</option>
              <option value="ASSET">Malicious Asset Upload</option>
              <option value="ACCOUNT">Policy Violation / Spam Account</option>
              <option value="IP_ABUSE">Multiple concurrent logins/IP rotation</option>
            </Select>
          </Field>

          <Field id="reason" label="Flag Explanation / Evidence flag" required>
            <Input
              id="reason"
              name="reason"
              type="text"
              required
              placeholder="Specify keywords or patterns..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Flagging..." : "File Review Case"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
