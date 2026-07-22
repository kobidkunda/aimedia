import { NextResponse } from 'next/server';

import { requireAdmin } from '@iss/auth';
import { collectServiceStatus } from '@/lib/service-status';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function aggregateOk(summary: Record<string, number>): boolean {
  return (summary.down ?? 0) === 0;
}

export async function GET(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin(request);
  } catch (err) {
    const status = err && typeof err === 'object' && 'status' in err ? Number((err as { status: number }).status) : 401;
    return NextResponse.json({ error: 'forbidden' }, { status: status === 200 ? 401 : status });
  }

  const report = await collectServiceStatus({ webApiBaseUrl: new URL(request.url).origin });
  return NextResponse.json({ ok: aggregateOk(report.summary), report }, { status: aggregateOk(report.summary) ? 200 : 503 });
}
