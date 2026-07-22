import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminHumanRouting } from '@/lib/route-data';
import HumanRoutingClient from './HumanRoutingClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Human routing · Kalpivo Admin' };

export default async function AdminHumanRoutingPage() {
  const user = await requireAdminPageUser('/admin/routing/human');
  const jobs = await getAdminHumanRouting();
  const serialized = jobs.map((job) => ({
    id: job.id,
    projectName: job.projectName,
    ownerId: job.ownerId,
    capability: job.capability,
    routingMode: job.routingMode,
    routingStatus: job.routingStatus,
    humanNotes: job.humanNotes,
    moderationCaseId: job.moderationCaseId,
    moderationReason: job.moderationReason,
    createdAt: job.createdAt.toISOString(),
  }));
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Human routing queue"
      subtitle="Campaign scenes routed to operators for creation, fallback, or review. Resolve to ingest the deliverable and settle credits."
    >
      <HumanRoutingClient initialRows={serialized} actorId={user.id} />
    </AdminPage>
  );
}
