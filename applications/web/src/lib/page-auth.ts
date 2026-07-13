import 'server-only';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@iss/auth';

export type PageUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

async function currentPathHint(): Promise<string> {
  return '/dashboard';
}

export async function getPageUser(): Promise<PageUser | null> {
  const allCookies = await cookies();
  const cookieHeader = allCookies.getAll().map((c) => `${c.name}=${c.value}`).join('; ');
  const reqHeaders = await headers();
  const finalHeaders = new Headers(reqHeaders);
  if (cookieHeader) {
    finalHeaders.set('cookie', cookieHeader);
  }
  const session = await auth.api.getSession({
    headers: finalHeaders,
  });

  if (!session?.user) return null;
  const user = session.user as { id: string; email: string; name?: string | null; role?: string };

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    role: user.role ?? 'USER',
  };
}

export async function requirePageUser(returnTo?: string): Promise<PageUser> {
  const user = await getPageUser();
  if (!user) {
    const target = encodeURIComponent(returnTo ?? await currentPathHint());
    redirect(`/login?returnTo=${target}`);
  }
  return user;
}

export async function requireAdminPageUser(returnTo = '/admin'): Promise<PageUser> {
  const user = await requirePageUser(returnTo);
  if (user.role !== 'ADMIN' && user.role !== 'super-admin') {
    redirect('/dashboard?denied=admin');
  }
  return user;
}
