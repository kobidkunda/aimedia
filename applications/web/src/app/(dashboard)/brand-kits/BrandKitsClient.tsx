"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface BrandKitRow {
  id: string;
  name: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  fontFamily: string | null;
  createdAt: string;
}

interface BrandKitsClientProps {
  initialKits: BrandKitRow[];
  userId: string;
}

export default function BrandKitsClient({ initialKits, userId }: BrandKitsClientProps) {
  const [kits, setKits] = useState<BrandKitRow[]>(initialKits);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#0f172a");
  const [secondaryColor, setSecondaryColor] = useState("#3b82f6");
  const [fontFamily, setFontFamily] = useState("Inter");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Brand kit name is required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/brand-kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: name.trim(),
          primaryColor,
          secondaryColor,
          fontFamily,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create brand kit");
      }

      const newKit: BrandKitRow = {
        id: data.kit.id,
        name: data.kit.name,
        primaryColor: data.kit.primaryColor,
        secondaryColor: data.kit.secondaryColor,
        fontFamily: data.kit.fontFamily,
        createdAt: data.kit.createdAt,
      };

      setKits([newKit, ...kits]);
      setSuccess(`Successfully created brand kit "${name}".`);
      setName("");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "name", header: "Kit Name", render: (row: BrandKitRow) => <strong>{row.name}</strong> },
    {
      key: "primary",
      header: "Primary Color",
      render: (row: BrandKitRow) => (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: row.primaryColor || "#ccc", border: "1px solid #ccc" }} />
          <code>{row.primaryColor || "-"}</code>
        </div>
      )
    },
    {
      key: "secondary",
      header: "Secondary Color",
      render: (row: BrandKitRow) => (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: row.secondaryColor || "#ccc", border: "1px solid #ccc" }} />
          <code>{row.secondaryColor || "-"}</code>
        </div>
      )
    },
    { key: "font", header: "Typography", render: (row: BrandKitRow) => row.fontFamily || "-" },
    { key: "created", header: "Created At", render: (row: BrandKitRow) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="grid two">
      <Card>
        <h2>My Brand Kits</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

        <Table
          caption="Configured brand guidelines"
          columns={columns}
          rows={kits}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>Register Brand Kit</h2>
        <form onSubmit={handleSubmit} className="generation-form">
          <Field id="name" label="Brand kit name" required hint="Choose a name for your campaign branding kit">
            <Input
              id="name"
              name="name"
              type="text"
              required
              placeholder="e.g. Corporate Guidelines, Summer Launch"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>

          <div className="grid two">
            <Field id="primary" label="Primary Theme Color" required>
              <Input
                id="primary"
                name="primary"
                type="color"
                required
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
              />
            </Field>

            <Field id="secondary" label="Secondary Color" required>
              <Input
                id="secondary"
                name="secondary"
                type="color"
                required
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
              />
            </Field>
          </div>

          <Field id="font" label="Font Family" required>
            <Select
              id="font"
              name="font"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
            >
              <option value="Inter">Inter Sans</option>
              <option value="Roboto">Roboto</option>
              <option value="Playfair Display">Playfair Display Serif</option>
              <option value="Fira Code">Fira Code Monospace</option>
            </Select>
          </Field>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Registering..." : "Add Brand Kit"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
