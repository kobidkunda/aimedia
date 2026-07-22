"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface ModelListItem {
  id: string;
  providerId: string;
  providerName: string;
  name: string;
  capability: string;
  creditCost: number;
  enabled: boolean;
  grossMarginMinor?: number;
}

interface ProviderOption {
  id: string;
  name: string;
}

interface ModelsClientProps {
  initialModels: ModelListItem[];
  providers: ProviderOption[];
  actorId: string;
}

export default function ModelsClient({ initialModels, providers, actorId }: ModelsClientProps) {
  const [models, setModels] = useState<ModelListItem[]>(initialModels);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [providerId, setProviderId] = useState(providers[0]?.id || "");
  const [name, setName] = useState("");
  const [capability, setCapability] = useState("text-generation");
  const [creditCost, setCreditCost] = useState("10");
  const [providerCostMinor, setProviderCostMinor] = useState("50");
  const [infraCostMinor, setInfraCostMinor] = useState("10");
  const [creditValueMinor, setCreditValueMinor] = useState("10");
  const [minimumMarginMinor, setMinimumMarginMinor] = useState("20");
  const [marginOverride, setMarginOverride] = useState(false);

  const handleToggle = async (model: ModelListItem) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/models", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          id: model.id,
          enabled: !model.enabled,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update model status");
      }
      setModels(models.map(m => m.id === model.id ? { ...m, enabled: !m.enabled } : m));
      setSuccess(`Successfully ${!model.enabled ? "enabled" : "disabled"} ${model.name}.`);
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

    if (!providerId) {
      setError("Please register or select a provider first.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          providerId,
          name: name.trim(),
          capability: capability.trim(),
          creditCost: parseInt(creditCost, 10),
          providerCostMinor: parseInt(providerCostMinor, 10),
          infraCostMinor: parseInt(infraCostMinor, 10),
          creditValueMinor: parseInt(creditValueMinor, 10),
          minimumMarginMinor: parseInt(minimumMarginMinor, 10),
          marginOverride,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create model");
      }

      // Re-map provider name
      const providerObj = providers.find(p => p.id === providerId);
      const newModel: ModelListItem = {
        ...data.model,
        providerName: providerObj ? providerObj.name : "Unknown",
      };

      setModels([newModel, ...models]);
      setSuccess(`Successfully registered model ${newModel.name}.`);
      setName("");
      setMarginOverride(false);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "name", header: "Model Name", render: (row: ModelListItem) => <strong>{row.name}</strong> },
    { key: "provider", header: "Provider", render: (row: ModelListItem) => <Badge tone="info">{row.providerName}</Badge> },
    { key: "capability", header: "Capability", render: (row: ModelListItem) => row.capability },
    { key: "creditCost", header: "Cost (Credits)", render: (row: ModelListItem) => row.creditCost, align: "end" as const },
    { key: "margin", header: "Gross Margin", render: (row: ModelListItem) => row.grossMarginMinor !== undefined ? `${row.grossMarginMinor}m` : "-", align: "end" as const },
    {
      key: "status",
      header: "Status",
      render: (row: ModelListItem) => (
        <Badge tone={row.enabled ? "good" : "neutral"}>{row.enabled ? "Enabled" : "Disabled"}</Badge>
      )
    },
    {
      key: "actions",
      header: "Actions",
      align: "end" as const,
      render: (row: ModelListItem) => (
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
        <h2>Available AI Models</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

        <Table
          caption="Current AI models mapped to providers"
          columns={columns}
          rows={models}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>Register New Model</h2>
        <form onSubmit={handleSubmit} className="generation-form">
          <Field id="providerId" label="Mapped Provider" required>
            <Select
              id="providerId"
              name="providerId"
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}
            >
              {providers.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </Field>

          <Field id="name" label="Model Name" required>
            <Input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. gpt-4o, claude-3-5-sonnet"
            />
          </Field>

          <Field id="capability" label="Capability Type" required>
            <Input
              id="capability"
              name="capability"
              type="text"
              required
              value={capability}
              onChange={(e) => setCapability(e.target.value)}
              placeholder="e.g. text-generation, text-to-image"
            />
          </Field>

          <div className="grid two">
            <Field id="creditCost" label="Credit Cost" required>
              <Input
                id="creditCost"
                name="creditCost"
                type="number"
                min="1"
                required
                value={creditCost}
                onChange={(e) => setCreditCost(e.target.value)}
              />
            </Field>

            <Field id="creditValueMinor" label="Credit Value (Minor)" required hint="Valuation of 1 credit">
              <Input
                id="creditValueMinor"
                name="creditValueMinor"
                type="number"
                min="1"
                required
                value={creditValueMinor}
                onChange={(e) => setCreditValueMinor(e.target.value)}
              />
            </Field>
          </div>

          <div className="grid three">
            <Field id="providerCostMinor" label="Provider Cost" required hint="Cost charged by API">
              <Input
                id="providerCostMinor"
                name="providerCostMinor"
                type="number"
                min="0"
                required
                value={providerCostMinor}
                onChange={(e) => setProviderCostMinor(e.target.value)}
              />
            </Field>

            <Field id="infraCostMinor" label="Infra Cost" required hint="Server overhead">
              <Input
                id="infraCostMinor"
                name="infraCostMinor"
                type="number"
                min="0"
                required
                value={infraCostMinor}
                onChange={(e) => setInfraCostMinor(e.target.value)}
              />
            </Field>

            <Field id="minimumMarginMinor" label="Min Margin Floor" required hint="Target margin threshold">
              <Input
                id="minimumMarginMinor"
                name="minimumMarginMinor"
                type="number"
                min="0"
                required
                value={minimumMarginMinor}
                onChange={(e) => setMinimumMarginMinor(e.target.value)}
              />
            </Field>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <label className="checkbox-row" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={marginOverride}
                onChange={(e) => setMarginOverride(e.target.checked)}
              />
              <span>Allow Margin Override (Force Enable despite low margin floor)</span>
            </label>
          </div>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Registering..." : "Add Model"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
