import { notFound } from 'next/navigation';
import { getPreviewScreen } from '@/data/kalpivo-v2-preview-data';
import { AdminScreen } from './AdminScreen';
import { PublicScreen } from './PublicScreen';
import { ReferenceToolbar } from './ReferenceToolbar';
import { WorkspaceScreen } from './WorkspaceScreen';

export function KalpivoDesignPreview({ surface, screen }: { surface: string; screen: string }) {
  const config = getPreviewScreen(surface, screen);
  if (!config) notFound();

  const content =
    surface === 'frontend' ? (
      <PublicScreen screen={config} />
    ) : surface === 'user' ? (
      <WorkspaceScreen screen={config} />
    ) : (
      <AdminScreen screen={config} />
    );

  return (
    <>
      <ReferenceToolbar surface={surface} screen={config} />
      {content}
    </>
  );
}
