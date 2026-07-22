import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
export const metadata: Metadata = { title: 'Acceptable Use Policy | Kalpivo', description: 'Rules for safe and lawful use of Kalpivo.' };
export default function AcceptableUsePage() { return <LegalPage eyebrow="Legal" title="Acceptable use policy" intro="Rules that keep Kalpivo safe, lawful and useful." updated="2026-07-14" sections={[
  { heading: 'Lawful use', body: <p>Do not use Kalpivo to create, store or distribute unlawful content or to facilitate illegal activity.</p> },
  { heading: 'Rights and consent', body: <p>Do not use protected brands, copyrighted media, personal likenesses or customer data without the rights and consent required for your use.</p> },
  { heading: 'Abuse and harm', body: <p>Do not create deceptive impersonation, non-consensual intimate content, targeted harassment, exploitation or instructions for physical harm.</p> },
  { heading: 'Security', body: <p>Do not probe, disrupt, bypass limits, access another workspace or misuse API credentials.</p> },
  { heading: 'Enforcement', body: <p>Kalpivo may limit, suspend or remove access when necessary to investigate or stop abuse, with appeal paths where appropriate.</p> },
]} />; }
