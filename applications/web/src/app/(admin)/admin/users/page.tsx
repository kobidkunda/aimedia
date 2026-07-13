import prisma from "@iss/db";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";
import UsersClient from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await requireAdminPageUser("/admin/users");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });

  const serializedUsers = users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Users"
        title="User accounts and operations"
        description="Search customers, verify emails, inspect sessions and apply audited credit adjustments."
        analyticsId="page-admin-users"
      />
      <UsersClient initialUsers={serializedUsers} actorId={user.id} />
    </div>
  );
}
