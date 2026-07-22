"use client";

import React, { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Table } from "@iss/ui";

interface UserListItem {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
}

interface UsersClientProps {
  initialUsers: UserListItem[];
  actorId: string;
}

export default function UsersClient({ initialUsers, actorId }: UsersClientProps) {
  const [users, setUsers] = useState<UserListItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create User form states
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("USER");

  // Adjust Credits form states
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [creditDelta, setCreditDelta] = useState("100");
  const [creditReason, setCreditReason] = useState("GRANT");
  const [creditNote, setCreditNote] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/admin/users?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to search users");
      }
      setUsers(data.users);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email is required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          email: email.trim(),
          name: name.trim() || undefined,
          role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create user");
      }
      setUsers([data.user, ...users]);
      setSuccess(`Successfully created user ${data.user.email}.`);
      setEmail("");
      setName("");
      setRole("USER");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setLoading(true);
    setError("");
    setSuccess("");

    const deltaInt = parseInt(creditDelta, 10);
    if (isNaN(deltaInt) || deltaInt === 0) {
      setError("Invalid credit delta value.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/credit-adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorId,
          userId: selectedUser.id,
          delta: deltaInt,
          reason: creditReason,
          note: creditNote.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to adjust credits");
      }
      setSuccess(`Successfully adjusted credits by ${deltaInt} for ${selectedUser.email}.`);
      setCreditDelta("100");
      setCreditNote("");
      setSelectedUser(null);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "name", header: "Name", render: (row: UserListItem) => row.name || "-" },
    { key: "email", header: "Email Address", render: (row: UserListItem) => <strong>{row.email}</strong> },
    { key: "role", header: "Role", render: (row: UserListItem) => <Badge tone={row.role === "ADMIN" ? "good" : "info"}>{row.role}</Badge> },
    { key: "created", header: "Joined", render: (row: UserListItem) => new Date(row.createdAt).toLocaleDateString() },
    {
      key: "actions",
      header: "Actions",
      align: "end" as const,
      render: (row: UserListItem) => (
        <Button
          onClick={() => setSelectedUser(row)}
          variant="secondary"
          size="sm"
        >
          Adjust Credits
        </Button>
      )
    }
  ];

  return (
    <div className="page-stack">
      {error && <div className="error-message" style={{ color: "var(--color-warn-fg)", margin: "1rem 0" }} role="alert">{error}</div>}
      {success && <div className="success-message" style={{ color: "var(--color-good-fg)", margin: "1rem 0" }} role="status">{success}</div>}

      <div className="grid two">
        <Card>
          <h2>Search User Accounts</h2>
          <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
            <Input
              id="search"
              name="search"
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1 }}
            />
            <Button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Button>
          </form>

          <Table
            caption="Registered customers and staff"
            columns={columns}
            rows={users}
            rowKey={(row) => row.id}
          />
        </Card>

        <div className="page-stack">
          {selectedUser && (
            <Card>
              <h2>Adjust Credits for {selectedUser.email}</h2>
              <form onSubmit={handleAdjustCredits} className="generation-form">
                <Field id="selected-user-email" label="Target Account">
                  <Input id="selected-user-email" type="text" readOnly value={selectedUser.email} />
                </Field>

                <Field id="delta" label="Credit Adjustment Delta" required hint="Use positive to add, negative to deduct">
                  <Input
                    id="delta"
                    name="delta"
                    type="number"
                    required
                    value={creditDelta}
                    onChange={(e) => setCreditDelta(e.target.value)}
                  />
                </Field>

                <Field id="reason" label="Adjustment Reason" required>
                  <Select
                    id="reason"
                    name="reason"
                    value={creditReason}
                    onChange={(e) => setCreditReason(e.target.value)}
                  >
                    <option value="GRANT">Welcome/Marketing Grant</option>
                    <option value="ADJUSTMENT">Staff Manual Adjustment</option>
                    <option value="REFUND">Job Execution Refund</option>
                    <option value="EXPIRY">Deduce / Expiry Plan Credits</option>
                  </Select>
                </Field>

                <Field id="note" label="Ledger & Audit Note" required>
                  <Input
                    id="note"
                    name="note"
                    type="text"
                    required
                    placeholder="Reason for change..."
                    value={creditNote}
                    onChange={(e) => setCreditNote(e.target.value)}
                  />
                </Field>

                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.5rem" }}>
                  <Button type="submit" disabled={loading} style={{ flex: 1 }}>
                    {loading ? "Updating..." : "Apply Adjustment"}
                  </Button>
                  <Button variant="ghost" onClick={() => setSelectedUser(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <Card>
            <h2>Create New User</h2>
            <form onSubmit={handleCreateUser} className="generation-form">
              <Field id="email" label="Email address" required>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@example.com"
                />
              </Field>

              <Field id="name" label="Full Name">
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                />
              </Field>

              <Field id="role" label="Account Role" required>
                <Select
                  id="role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="USER">Standard User (Customer)</option>
                  <option value="ADMIN">Administrator</option>
                  <option value="SUPPORT">Support Staff</option>
                </Select>
              </Field>

              <div style={{ marginTop: "1.5rem" }}>
                <Button type="submit" disabled={loading} style={{ width: "100%" }}>
                  {loading ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
