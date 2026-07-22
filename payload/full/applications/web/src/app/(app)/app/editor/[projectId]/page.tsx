import { EditorShell } from '@/components/shells/EditorShell';
import { EditorWorkspace } from '@/components/creation/EditorWorkspace';
import { requirePageUser } from '@/lib/page-auth';
import { getProjectDetail } from '@/lib/route-data';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Editor · Kalpivo' };

export default async function EditorPage({ params }: { params: Promise<{ projectId: string }> }) {
  const user = await requirePageUser('/app');
  const { projectId } = await params;
  const project = await getProjectDetail(user.id, projectId);
  if (!project) notFound();
  return (
    <EditorShell projectName={project.name} saveState="saved">
      <EditorWorkspace project={project} />
    </EditorShell>
  );
}
