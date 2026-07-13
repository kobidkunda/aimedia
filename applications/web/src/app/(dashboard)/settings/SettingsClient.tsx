"use client";

import React, { useState, useEffect } from "react";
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

  // OpenAI Integration states
  const [providerEnabled, setProviderEnabled] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [hasCredential, setHasCredential] = useState(false);
  const [integrationLoading, setIntegrationLoading] = useState(false);
  const [integrationSuccess, setIntegrationSuccess] = useState("");
  const [integrationError, setIntegrationError] = useState("");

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

  useEffect(() => {
    const fetchOpenAISettings = async () => {
      try {
        const res = await fetch("/api/settings/openai");
        if (res.ok) {
          const data = await res.json();
          if (data.provider) {
            setProviderEnabled(data.provider.enabled);
            setBaseUrl(data.provider.baseUrl || "");
            setHasCredential(data.provider.hasCredential);
          }
        }
      } catch (err) {
        console.error("failed to load openai provider settings", err);
      }
    };
    fetchOpenAISettings();
  }, []);

  const handleSaveIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIntegrationLoading(true);
    setIntegrationSuccess("");
    setIntegrationError("");

    try {
      const res = await fetch("/api/settings/openai", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: baseUrl.trim() || null,
          apiKey: apiKey.trim() || undefined,
          enabled: providerEnabled,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update integration settings.");
      }

      setIntegrationSuccess("OpenAI API settings successfully saved.");
      if (data.provider) {
        setProviderEnabled(data.provider.enabled);
        setBaseUrl(data.provider.baseUrl || "");
        setHasCredential(data.provider.hasCredential);
        setApiKey("");
      }
    } catch (err: any) {
      setIntegrationError(err.message || "An error occurred");
    } finally {
      setIntegrationLoading(false);
    }
  };

  return (
    <>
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

      <Card style={{ maxWidth: "600px", marginTop: "2rem" }}>
        <h2>OpenAI Integration Settings</h2>
        {integrationError && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{integrationError}</div>}
        {integrationSuccess && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{integrationSuccess}</div>}

        <form onSubmit={handleSaveIntegration} className="generation-form">
          <Field id="openai-url" label="OpenAI API Base Endpoint" hint="Mock server runs on http://127.0.0.1:4000/v1">
            <Input
              id="openai-url"
              name="baseUrl"
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="e.g. http://127.0.0.1:4000/v1"
            />
          </Field>

          <Field id="openai-key" label="OpenAI API Key" hint={hasCredential ? "API Key is set. Enter a new key to overwrite it." : "Provide an API key to authenticate requests."}>
            <Input
              id="openai-key"
              name="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasCredential ? "••••••••••••••••" : "Enter API key"}
            />
          </Field>

          <div style={{ marginTop: "1rem" }}>
            <label className="checkbox-row" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={providerEnabled}
                onChange={(e) => setProviderEnabled(e.target.checked)}
              />
              <span>Enable OpenAI Provider for generations</span>
            </label>
          </div>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={integrationLoading}>
              {integrationLoading ? "Saving settings..." : "Save OpenAI Settings"}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}