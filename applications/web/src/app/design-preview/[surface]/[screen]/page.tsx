import { KalpivoDesignPreview } from '@/components/kalpivo-v2/KalpivoDesignPreview';

export default async function PreviewPage({ params }: { params: Promise<{ surface: string; screen: string }> }) {
  const { surface, screen } = await params;
  return <KalpivoDesignPreview surface={surface} screen={screen} />;
}
