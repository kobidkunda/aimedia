import { Readable } from 'node:stream';

import PDFDocument from 'pdfkit';

export type InvoiceLine = {
  description: string;
  quantity: number;
  unitAmountMinor: number;
  taxAmountMinor: number;
};

export interface InvoiceMeta {
  number: string;
  financialYear: string;
  sequence: number;
  amountMinor: number;
  taxMinor: number;
  currency: string;
  customerName?: string;
  customerEmail?: string;
  customerAddress?: string;
  companyName: string;
  companyAddress?: string;
  companyGstin?: string;
  companyEmail?: string;
  notes?: string;
  issuedAt: Date;
}

export function invoiceTotalMinor(lines: InvoiceLine[]): number {
  return lines.reduce((total, line) => {
    return total + line.quantity * line.unitAmountMinor + line.taxAmountMinor;
  }, 0);
}

export function formatInvoiceNumber(financialYear: string, sequence: number): string {
  if (!/^\d{4}-\d{2}$/.test(financialYear)) {
    throw new Error('financialYear must use YYYY-YY format');
  }

  return `ISS-${financialYear}-${sequence.toString().padStart(6, '0')}`;
}

function formatMinor(minor: number, currency: string): string {
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '';
  return `${symbol}${(minor / 100).toFixed(2)} ${currency}`;
}

/**
 * Renders a plain, professional PDF invoice to a buffer. No external template
 * service is required; all layout is generated from the structured inputs.
 */
export async function renderInvoicePdf(meta: InvoiceMeta, lines: InvoiceLine[]): Promise<Buffer> {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const chunks: Buffer[] = [];

  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  const finished = new Promise<Buffer>((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(20).text(meta.companyName, { align: 'left' });
  if (meta.companyAddress) {
    doc.fontSize(10).text(meta.companyAddress);
  }
  if (meta.companyGstin) {
    doc.fontSize(10).text(`GSTIN: ${meta.companyGstin}`);
  }
  if (meta.companyEmail) {
    doc.fontSize(10).text(`Email: ${meta.companyEmail}`);
  }

  doc.moveDown(2);
  doc.fontSize(16).text('TAX INVOICE', { align: 'right' });
  doc.fontSize(10).text(`Invoice No: ${meta.number}`, { align: 'right' });
  doc.fontSize(10).text(`Date: ${meta.issuedAt.toISOString().slice(0, 10)}`, { align: 'right' });
  doc.fontSize(10).text(`Financial Year: ${meta.financialYear}`, { align: 'right' });

  doc.moveDown(2);
  doc.fontSize(12).text('Billed To:');
  doc.fontSize(10).text(meta.customerName ?? 'Customer');
  if (meta.customerEmail) doc.fontSize(10).text(meta.customerEmail);
  if (meta.customerAddress) doc.fontSize(10).text(meta.customerAddress);

  doc.moveDown(2);
  const tableTop = doc.y;
  doc.fontSize(10).text('Description', 50, tableTop);
  doc.text('Qty', 300, tableTop, { width: 50, align: 'right' });
  doc.text('Amount', 360, tableTop, { width: 90, align: 'right' });
  doc.text('Tax', 460, tableTop, { width: 80, align: 'right' });
  doc.moveDown();
  doc.strokeColor('#999999').lineWidth(0.5).moveTo(50, doc.y).lineTo(540, doc.y).stroke();
  doc.moveDown(0.5);

  for (const line of lines) {
    const y = doc.y;
    doc.fontSize(10).text(line.description, 50, y);
    doc.text(String(line.quantity), 300, y, { width: 50, align: 'right' });
    doc.text(formatMinor(line.quantity * line.unitAmountMinor, meta.currency), 360, y, {
      width: 90,
      align: 'right',
    });
    doc.text(formatMinor(line.taxAmountMinor, meta.currency), 460, y, { width: 80, align: 'right' });
    doc.moveDown();
  }

  doc.moveDown();
  doc.strokeColor('#999999').lineWidth(0.5).moveTo(50, doc.y).lineTo(540, doc.y).stroke();
  doc.moveDown();
  doc.fontSize(11).text(`Total Tax: ${formatMinor(meta.taxMinor, meta.currency)}`, { align: 'right' });
  doc.fontSize(12).text(`Total Due: ${formatMinor(meta.amountMinor, meta.currency)}`, { align: 'right' });

  if (meta.notes) {
    doc.moveDown(2);
    doc.fontSize(10).text(`Notes: ${meta.notes}`);
  }

  doc.end();

  return finished;
}

export function toPdfReadableStream(pdf: Buffer): Readable {
  return Readable.from(pdf);
}
