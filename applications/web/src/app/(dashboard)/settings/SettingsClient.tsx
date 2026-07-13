"use client";

import React, { useState } from "react";
import { Button, Card, Field, Input } from "@iss/ui";

interface SettingsClientProps {
  userId: string;
  initialName: string | null;
  initialEmail: string;
}

export default function SettingsClient({ userId, initialName, initialEmail }: SettingsClientProps) {
  const [name, setName] = useState(initialName || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: name.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile settings");
      }
      setSuccess("Profile settings successfully saved.");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: "600px" }}>
      <h2>Personal Profile Settings</h2>
      {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
      {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

      <form onSubmit={handleSubmit} className="generation-form">
        <Field id="email" label="Email Address (Login ID)" hint="Your login identity cannot be changed from this console">
          <Input
            id="email"
            name="email"
            type="text"
            readOnly
            disabled
            value={initialEmail}
          />
        </Field>

        <Field id="name" label="Public Display Name" required hint="Used on invoices, campaigns, and workspace comments">
          <Input
            id="name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Jane Doe"
          />
        </Field>

        <div style={{ marginTop: "1.5rem" }}>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving settings..." : "Save Profile Settings"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
