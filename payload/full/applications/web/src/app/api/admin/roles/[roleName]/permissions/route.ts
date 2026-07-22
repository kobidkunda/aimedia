import { NextResponse } from 'next/server';

import { replaceRolePermissions, workspaceCapabilitySet, type WorkspaceCapability } from '@iss/auth';

import { actorIdFrom, resolveAdminUser } from '../../../../../../lib/api-auth';

export async function PUT(request: Request, context: { params: Promise<{ roleName: string }> }) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((key) => key !== 'permissions')) {
      return NextResponse.json({ error: 'Body must contain only permissions.' }, { status: 400 });
    }
    const values = (body as { permissions?: unknown }).permissions;
    if (!Array.isArray(values) || !values.every((value) => typeof value === 'string' && workspaceCapabilitySet.has(value))) {
      return NextResponse.json({ error: 'permissions must contain valid workspace capabilities.' }, { status: 400 });
    }
    const { roleName } = await context.params;
    return NextResponse.json(await replaceRolePermissions({ actorId: actorIdFrom(admin), roleName, permissions: values as WorkspaceCapability[] }));
  } catch (error) {
    const status = typeof error === 'object' && error && 'status' in error && typeof error.status === 'number' ? error.status : 500;
    if (status === 500) console.error('role_permissions_replace_failed');
    return NextResponse.json({ error: status === 404 ? 'Security role not found.' : status === 400 ? 'Invalid permission replacement.' : 'Unable to replace role permissions.' }, { status });
  }
}
