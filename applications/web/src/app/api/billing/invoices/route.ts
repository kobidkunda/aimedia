import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';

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

function nextInvoiceNumber(latestNumber: string | undefined, year = invoiceYear()): string {
  const latestSequence = latestNumber?.match(/(\d+)$/)?.[1];
  const next = latestSequence ? Number(latestSequence) + 1 : 1;

  return `${INVOICE_PREFIX}-${year}-${String(next).padStart(4, '0')}`;
}

function serializeInvoice(invoice: {
  id: string;
  userId: string;
  number: string;
  amountMinor: number;
  currency: string;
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
    pdfStorageKey: invoice.pdfStorageKey,
    metadata: invoice.metadata,
    createdAt: invoice.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const userId = requiredString(url.searchParams.get('userId'));

    const invoices = await prisma.invoice.findMany({
      ...(userId ? { where: { userId } } : {}),
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ invoices: invoices.map(serializeInvoice) });
  } catch (error) {
    console.error('invoices_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load invoices.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const userId = requiredString(body.userId);
    const amountMinor = requiredPositiveInt(body.amountMinor);
    const currency = requiredString(body.currency)?.toUpperCase();
    const lines = Array.isArray(body.lines) ? body.lines : [];

    if (!userId || !amountMinor || !currency || lines.length === 0) {
      return NextResponse.json({ error: 'userId, amountMinor, currency, and lines are required.' }, { status: 400 });
    }

    const invoice = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const latest = await tx.invoice.findMany({
        where: { number: { startsWith: `${INVOICE_PREFIX}-${invoiceYear()}-` } },
        orderBy: { number: 'desc' },
        take: 1,
      });

      return tx.invoice.create({
        data: {
          userId,
          number: nextInvoiceNumber(latest[0]?.number),
          amountMinor,
          currency,
          metadata: { lines },
        },
      });
    });

    return NextResponse.json({ invoice: serializeInvoice(invoice) }, { status: 201 });
  } catch (error) {
    console.error('invoice_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create invoice.' }, { status: 500 });
  }
}
