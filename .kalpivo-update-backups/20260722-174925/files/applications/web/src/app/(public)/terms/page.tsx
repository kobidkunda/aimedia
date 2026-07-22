import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
export const metadata: Metadata = { title: 'Terms of Service | Kalpivo', description: 'Terms for using the Kalpivo AI media platform.' };
export default function TermsPage() { return <LegalPage eyebrow="Legal" title="Terms of service" intro="The terms that apply when you create an account or use Kalpivo." updated="2026-07-14" sections={[
  { heading: 'Your account', body: <p>You are responsible for accurate account information, protecting credentials and activity performed through your workspace.</p> },
  { heading: 'Your content', body: <p>You retain rights you hold in submitted content. You grant Kalpivo the limited rights needed to process, store and deliver the service.</p> },
  { heading: 'Generated output', body: <p>Output may be similar to material generated for others and can require human review. You are responsible for rights clearance, claims and final publishing decisions.</p> },
  { heading: 'Credits and billing', body: <p>Prices, renewal terms, credit expiry and plan limits are shown before purchase. Cancellation stops future renewal and access continues through the paid period.</p> },
  { heading: 'Service changes', body: <p>Models, providers and features may change. Material changes to paid terms will be communicated through the service or account contact.</p> },
]} />; }
