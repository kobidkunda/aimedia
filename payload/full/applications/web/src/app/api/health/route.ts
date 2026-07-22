import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { objectExists } from '@iss/storage';

async function checkDb(): Promise<boolean> {
  try { await prisma.$queryRaw`SELECT 1`; return true; } catch { return false; }
}

async function checkStorage(): Promise<boolean> {
  try {
    await objectExists('uploads', '__health__');
    return true;
  } catch { return false; }
}

export async function GET(request: Request): Promise<NextResponse> {
  let full = false;
  try {
    if (request && request.url) {
      const url = new URL(request.url);
      full = url.searchParams.get('full') === '1';
    }
  } catch { /* ignore malformed URLs in tests */ }

  const db = await checkDb();

  let storage: boolean | undefined;
  if (full) {
    storage = await checkStorage();
  }

  const ok = db && (storage !== false);
  return NextResponse.json(
    {
      ok,
      service: 'web',
      ts: new Date().toISOString(),
      checks: { db, ...(full ? { storage } : {}) },
    },
    { status: ok ? 200 : 503 },
  );
}
