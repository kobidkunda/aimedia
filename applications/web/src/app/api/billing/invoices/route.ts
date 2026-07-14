import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { apiScopedError, requireScopedCapability, resolveApiUser } from '../../../../lib/api-auth';

const INVOICE_PREFIX = 'ISS';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function requiredPositiveInt(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function invoiceYear(now = new Date()): number {
  return now.getUTCFullYear();
}

function financialYear(now = new Date()): string {
  const year = now.getUTCFullYear();
  const startsInCurrentYear = now.getUTCMonth() >= 3;
  const start = startsInCurrentYear ? year : year - 1;
  const end = String((start + 1) % 100).padStart(2, '0');
  return `${start}-${end}`;
}

function nextInvoiceNumber(latestNumber: string | undefined, year = invoiceYear()): { number: string; sequence: number } {
  const latestSequence = latestNumber?.match(/(\d+)$/)?.[1];
  const sequence = latestSequence ? Number(latestSequence) + 1 : 1;

  return { number: `${INVOICE_PREFIX}-${year}-${String(sequence).padStart(4, '0')}`, sequence };
}

function serializeInvoice(invoice: {
  id: string;
  userId: string;
  number: string;
  amountMinor: number;
  currency: string;
  status: string;
  financialYear: string;
  sequence: number;
  pdfStorageKey: string | null;
  metadata: unknown;
  createdAt: Date;
}) {
  return {
    id: invoice.id,
    userId: invoice.userId,
    number: invoice.number,
    amountMinor: invoice.amountMinor,
    currency: invoice.currency,
    status: invoice.status,
    financialYear: invoice.financialYear,
    sequence: invoice.sequence,
    pdfStorageKey: invoice.pdfStorageKey,
    metadata: invoice.metadata,
    createdAt: invoice.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    const workspaceId = requiredString(url.searchParams.get('workspaceId'));
    const userId = requiredString(url.searchParams.get('userId')) ?? user.id;
    if (!workspaceId) return NextResponse.json({ error: 'workspaceId is required.' }, { status: 400 });
    await requireScopedCapability(user.id, workspaceId, 'billing.read');

    const invoices = await prisma.invoice.findMany({
      where: { userId, workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ invoices: invoices.map(serializeInvoice) });
  } catch (error) {
    return apiScopedError(error, 'Unable to load invoices.');
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const userId = requiredString(body.userId);
    const workspaceId = requiredString(body.workspaceId);
    const amountMinor = requiredPositiveInt(body.amountMinor);
    const currency = requiredString(body.currency)?.toUpperCase();
    const lines = Array.isArray(body.lines) ? body.lines : [];

    if (!workspaceId || !userId || !amountMinor || !currency || lines.length === 0) {
      return NextResponse.json({ error: 'workspaceId, userId, amountMinor, currency, and lines are required.' }, { status: 400 });
    }
    await requireScopedCapability(user.id, workspaceId, 'billing.manage');

    const invoice = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const year = invoiceYear();
      const fy = financialYear();
      const latest = await tx.invoice.findMany({
        where: { number: { startsWith: `${INVOICE_PREFIX}-${year}-` } },
        orderBy: { number: 'desc' },
        take: 1,
      });
      const next = nextInvoiceNumber(latest[0]?.number, year);

      return tx.invoice.create({
        data: {
          userId,
          workspaceId,
          number: next.number,
          financialYear: fy,
          sequence: next.sequence,
          amountMinor,
          taxMinor: 0,
          currency,
          metadata: { lines },
        },
      });
    });

    return NextResponse.json({ invoice: serializeInvoice(invoice) }, { status: 201 });
  } catch (error) {
    return apiScopedError(error, 'Unable to create invoice.');
  }
}
