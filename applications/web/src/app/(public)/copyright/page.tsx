import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
export const metadata: Metadata = { title: 'Copyright Policy | Kalpivo', description: 'Copyright complaints and counter-notice process for Kalpivo.' };
export default function CopyrightPage() { return <LegalPage eyebrow="Legal" title="Copyright policy" intro="How to report material you believe infringes your copyright." updated="2026-07-14" sections={[
  { heading: 'Submit a notice', body: <p>Identify the copyrighted work, the allegedly infringing material, its location, your contact information and a good-faith statement. Submit through the contact page.</p> },
  { heading: 'Counter-notice', body: <p>Affected users may provide a counter-notice when they believe material was removed by mistake or misidentification.</p> },
  { heading: 'Repeat infringement', body: <p>Accounts repeatedly associated with valid infringement notices may be restricted or terminated where appropriate.</p> },
]} />; }
