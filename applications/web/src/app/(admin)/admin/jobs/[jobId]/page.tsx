import { notFound } from 'next/navigation';
import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminJobDetail } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Job detail · Kalpivo Admin' };

export default async function AdminJobDetailPage({ params }: { params: Promise<{ jobId: string }> }) {
  await requireAdminPageUser('/admin/jobs');
  const { jobId } = await params;
  const job = await getAdminJobDetail(jobId);
  if (!job) notFound();
  return (
    <AdminPage
      eyebrow="AI operations"
      title={`Job ${job.id}`}
      subtitle={`${job.status} · ${job.costCredits} credits · ${job.createdAt.toLocaleString()}`}
    >
      <pre className="adminPage__json">{JSON.stringify(job, null, 2)}</pre>
    </AdminPage>
  );
}
