"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface TicketRow {
  id: string;
  subject: string;
  body: string;
  status: string;
  priority: string;
  createdAt: string;
}

interface HelpClientProps {
  initialTickets: TicketRow[];
  userId: string;
}

export default function HelpClient({ initialTickets, userId }: HelpClientProps) {
  const [tickets, setTickets] = useState<TicketRow[]>(initialTickets);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState("NORMAL");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!subject.trim() || !body.trim()) {
      setError("Subject and ticket description are required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          subject: subject.trim(),
          body: body.trim(),
          priority,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit ticket");
      }

      const newTicket: TicketRow = {
        id: data.ticket.id,
        subject: data.ticket.subject,
        body: data.ticket.body,
        status: data.ticket.status,
        priority: data.ticket.priority,
        createdAt: data.ticket.createdAt,
      };

      setTickets([newTicket, ...tickets]);
      setSuccess("Your support ticket has been submitted successfully. A support agent will review it shortly.");
      setSubject("");
      setBody("");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "subject", header: "Subject", render: (row: TicketRow) => <strong>{row.subject}</strong> },
    {
      key: "status",
      header: "Status",
      render: (row: TicketRow) => {
        const toneMap: Record<string, "good" | "neutral" | "warn" | "accent"> = {
          OPEN: "neutral",
          PENDING: "accent",
          RESOLVED: "good",
          CLOSED: "neutral",
        };
        return <Badge tone={toneMap[row.status] || "neutral"}>{row.status}</Badge>;
      }
    },
    {
      key: "priority",
      header: "Priority",
      render: (row: TicketRow) => {
        const toneMap: Record<string, "good" | "neutral" | "warn" | "accent"> = {
          LOW: "neutral",
          NORMAL: "neutral",
          HIGH: "accent",
          URGENT: "warn",
        };
        return <Badge tone={toneMap[row.priority] || "neutral"}>{row.priority}</Badge>;
      }
    },
    { key: "created", header: "Submitted At", render: (row: TicketRow) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="grid two">
      <Card>
        <h2>My Support Tickets</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

        <Table
          caption="Creative support requests"
          columns={columns}
          rows={tickets}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>File New Support Request</h2>
        <form onSubmit={handleSubmit} className="generation-form">
          <Field id="subject" label="Subject / Incident summary" required>
            <Input
              id="subject"
              name="subject"
              type="text"
              required
              placeholder="e.g. Failed billing payment, queue processing delay"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </Field>

          <Field id="body" label="Detailed explanation" required hint="Provide job counts or transaction IDs if applicable">
            <Input
              id="body"
              name="body"
              type="text"
              required
              placeholder="Explain the problem or request step-by-step..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>

          <Field id="priority" label="Urgency priority" required>
            <Select
              id="priority"
              name="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="LOW">Low - General Question</option>
              <option value="NORMAL">Normal - Standard Issue</option>
              <option value="HIGH">High - Affects workflow</option>
              <option value="URGENT">Urgent - System blocking issue</option>
            </Select>
          </Field>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
