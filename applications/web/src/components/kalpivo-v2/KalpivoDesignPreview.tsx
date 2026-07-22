import { notFound } from 'next/navigation';
import { getPreviewScreen } from '@/data/kalpivo-v2-preview-data';
import { AdminScreen } from './AdminScreen';
import { PublicScreen } from './PublicScreen';
import { WorkspaceScreen } from './WorkspaceScreen';

export function KalpivoDesignPreview({ surface, screen }: { surface: string; screen: string }) {
  const config = getPreviewScreen(surface, screen);
  if (!config) notFound();
  if (surface === 'frontend') return <PublicScreen screen={config} />;
  if (surface === 'user') return <WorkspaceScreen screen={config} />;
  return <AdminScreen screen={config} />;
}
