export type InvoiceLine = {
  description: string;
  quantity: number;
  unitAmountMinor: number;
  taxAmountMinor: number;
};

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
