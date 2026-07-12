import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default function AdminPricingPage() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Pricing" title="Pricing rules and credit packages" description="Update subscription margins, grants, welcome incentives and promotional plans with audited changes." analyticsId="page-admin-pricing" />
      <Card><EmptyState title="No pricing edits in progress" description="Margin-protected model pricing and package controls continue through billing stages." /></Card>
      <StateGrid />
    </div>
  );
}
