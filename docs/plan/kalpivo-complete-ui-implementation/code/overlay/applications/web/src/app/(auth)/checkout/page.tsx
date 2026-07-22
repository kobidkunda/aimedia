import type { Metadata } from 'next';
import { CheckoutClient } from './CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout · Kalpivo',
  description: 'Transparent plan checkout. No setup fees, cancel anytime.',
};

const PLANS: Record<string, { id: string; name: string; price: number; cadence: 'month' | 'year'; credits: number; features: string[] }> = {
  starter: { id: 'starter', name: 'Starter', price: 0, cadence: 'month', credits: 80, features: ['80 starter credits', '1 workspace', 'Standard models', 'Community support'] },
  growth: { id: 'growth', name: 'Growth', price: 49, cadence: 'month', credits: 1000, features: ['1,000 credits / month', 'Brand kits', 'Priority generation', 'Email support'] },
  scale: { id: 'scale', name: 'Scale', price: 199, cadence: 'month', credits: 5000, features: ['5,000 credits / month', 'Premium models', 'Team workspaces', 'Priority support + SLA'] },
};

export default function CheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<{ plan?: string; cadence?: 'month' | 'year'; coupon?: string }>;
}) {
  return <CheckoutClient plans={PLANS} />;
}
