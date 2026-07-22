import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
export const metadata: Metadata = { title: 'Privacy Policy | Kalpivo', description: 'How Kalpivo handles account, workspace, billing, support and usage data.' };
export default function PrivacyPage() { return <LegalPage eyebrow="Legal" title="Privacy policy" intro="How Kalpivo handles account, workspace, billing, support and usage data." updated="2026-07-14" sections={[
  { heading: 'Data we process', body: <p>Account details, workspace membership, projects, jobs, assets, billing records, support messages and security logs required to operate the service.</p> },
  { heading: 'Creative content', body: <p>Prompts and customer media are processed to provide requested features. Do not submit secrets or content you do not have the right to use.</p> },
  { heading: 'Storage and retention', body: <p>Permanent data is stored in PostgreSQL and object storage. Redis is used only for ephemeral queues, cache, locks, rate limits and temporary state. Retention follows workspace settings and legal obligations.</p> },
  { heading: 'Analytics', body: <p>Product analytics must not include prompts or customer media. Event data is limited to workflow actions needed to understand reliability and conversion.</p> },
  { heading: 'Your choices', body: <p>You may request access, correction or deletion through the contact page, subject to identity verification and applicable obligations.</p> },
]} />; }
