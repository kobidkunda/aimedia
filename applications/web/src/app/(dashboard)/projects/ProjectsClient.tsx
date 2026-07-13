"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button, Card, Field, Input, Table } from "@iss/ui";

interface ProjectRow {
  id: string;
  name: string;
  updatedAt: string;
  assetCount: number;
  jobCount: number;
}

interface ProjectsClientProps {
  initialProjects: ProjectRow[];
  userId: string;
}

export default function ProjectsClient({ initialProjects, userId }: ProjectsClientProps) {
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!projectName.trim()) {
      setError("Project name cannot be empty.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: projectName.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create project");
      }

      const newProj: ProjectRow = {
        id: data.project.id,
        name: data.project.name,
        updatedAt: new Date(data.project.createdAt).toISOString(),
        assetCount: 0,
        jobCount: 0,
      };

      setProjects([newProj, ...projects]);
      setSuccess("Project created successfully.");
      setProjectName("");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Project Name",
      render: (row: ProjectRow) => (
        <Link href={"/projects/" + row.id} style={{ fontWeight: "bold", textDecoration: "underline" }}>
          {row.name}
        </Link>
      )
    },
    { key: "assets", header: "Assets Mapped", render: (row: ProjectRow) => row.assetCount, align: "end" as const },
    { key: "jobs", header: "Creative Jobs", render: (row: ProjectRow) => row.jobCount, align: "end" as const },
    { key: "updated", header: "Last Updated", render: (row: ProjectRow) => new Date(row.updatedAt).toLocaleString() },
  ];

  return (
    <div className="grid two">
      <Card>
        <h2>Active production scopes</h2>
        {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
        {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

        <Table
          caption="Current creative workspaces"
          columns={columns}
          rows={projects}
          rowKey={(row) => row.id}
        />
      </Card>

      <Card>
        <h2>Create Creative Project</h2>
        <form onSubmit={handleCreate} className="generation-form">
          <Field id="projectName" label="Project campaign name" required hint="Organize generations and campaign brand kits">
            <Input
              id="projectName"
              name="projectName"
              type="text"
              required
              placeholder="e.g. Q3 Social Video Campaign, Winter Outerwear Launch"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </Field>

          <div style={{ marginTop: "1.5rem" }}>
            <Button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Creating..." : "Create Project"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
