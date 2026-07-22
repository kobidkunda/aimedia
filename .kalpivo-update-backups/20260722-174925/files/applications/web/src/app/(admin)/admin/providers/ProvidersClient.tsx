"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface ProviderListItem {
  id: string;
  name: string;
  kind: string;
  enabled: boolean;
  baseUrl: string | null;
  hasCredential: boolean;
}

interface ProvidersClientProps {
  initialProviders: ProviderListItem[];
  actorId: string;
}

export default function ProvidersClient({ initialProviders, actorId }: ProvidersClientProps) {
  const [providers, setProviders] = useState<ProviderListItem[]>(initialProviders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [kind, setKind] = useState("IMAGE");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");

  const handleToggle = async (provider: ProviderListItem) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/providers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          id: provider.id,
          enabled: !provider.enabled,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update provider status");
      }
      setProviders(providers.map(p => p.id === provider.id ? { ...p, enabled: !p.enabled } : p));
      setSuccess(`Successfully ${!provider.enabled ? "enabled" : "disabled"} ${provider.name}.`);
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

    if (!name.trim()) {
      setError("Name is required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          name: name.trim(),
          kind,
          baseUrl: baseUrl.trim() || undefined,
          apiKey: apiKey.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create provider");
      }
      setProviders([data.provider, ...providers]);
      setSuccess(`Successfully created provider ${data.provider.name}.`);
      setName("");
      setBaseUrl("");
      setApiKey("");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "name", header: "Name", render: (row: ProviderListItem) => <strong>{row.name}</strong> },
    { key: "kind", header: "Kind", render: (row: ProviderListItem) => <Badge tone="info">{row.kind}</Badge> },
    { key: "baseUrl", header: "Base URL", render: (row: ProviderListItem) => row.baseUrl || "-" },
    { key: "hasCredential", header: "Credential?", render: (row: ProviderListItem) => row.hasCredential ? "Yes" : "No" },
    {
      key: "status",
      header: "Status",
      render: (row: ProviderListItem) => (
        <Badge tone={row.enabled ? "good" : "neutral"}>{row.enabled ? "Enabled" : "Disabled"}</Badge>
      )
    },
    {
      key: "actions",
      header: "Actions",
      align: "end" as const,
      render: (row: ProviderListItem) => (
        <Button
          onClick={() => handleToggle(row)}
          disabled={loading}
          variant="secondary"
          size="sm"
        >
          {row.enabled ? "Disable" : "Enable"}
        </Button>
      )
    }
  ];

  return (
    <div className="grid two">
      <Card>
        <h2>Registered Providers</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}
        
        <Table
          caption="Current system providers"
          columns={columns}
          rows={providers}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>Register New Provider</h2>
        <form onSubmit={handleSubmit} className="generation-form">
          <Field id="name" label="Provider Name" required>
            <Input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. OpenAI, Anthropic, Custom Video Adapter"
            />
          </Field>

          <Field id="kind" label="Integration Kind" required>
            <Select
              id="kind"
              name="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="IMAGE">Image Generator</option>
              <option value="VIDEO">Video Generator</option>
              <option value="LLM">Large Language Model</option>
              <option value="MEDIA">General Media</option>
              <option value="AUDIO">Audio Generator</option>
              <option value="UTILITY">Utility</option>
              <option value="WATERMARK">Watermark</option>
            </Select>
          </Field>

          <Field id="baseUrl" label="API Base URL" hint="Leave empty to use client or provider defaults">
            <Input
              id="baseUrl"
              name="baseUrl"
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="e.g. https://api.openai.com/v1"
            />
          </Field>

          <Field id="apiKey" label="API Secret Key" hint="Encrypted automatically in PostgreSQL using AES-256">
            <Input
              id="apiKey"
              name="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="••••••••••••••••"
            />
          </Field>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Registering..." : "Add Provider"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
