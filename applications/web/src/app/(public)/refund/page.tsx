import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
export const metadata: Metadata = { title: 'Refund Policy | Kalpivo', description: 'Kalpivo refund eligibility, cancellation and credit treatment.' };
export default function RefundPage() { return <LegalPage eyebrow="Legal" title="Refund policy" intro="How cancellation, duplicate charges, service failures and refund requests are handled." updated="2026-07-14" sections={[
  { heading: 'Cancellation', body: <p>Cancel before renewal to prevent the next charge. Access continues through the end of the current paid period.</p> },
  { heading: 'Duplicate or incorrect charges', body: <p>Contact support with the invoice or payment identifier. Do not send full card details.</p> },
  { heading: 'Service failure', body: <p>When a verified platform failure consumes credits without delivering a usable result, support may restore credits or approve another remedy after review.</p> },
  { heading: 'Refund requests', body: <p>Eligibility depends on purchase type, usage, region and payment method. Submit requests promptly through support with the account and invoice identifiers.</p> },
]} />; }
