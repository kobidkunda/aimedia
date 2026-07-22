import { WatermarkWorkflow } from '@/components/creation/WatermarkWorkflow';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Remove visible watermark · Kalpivo' };

export default function WatermarkPage() {
  return (
    <div data-analytics-id="page-watermark-workflow">
      <WatermarkWorkflow />
    </div>
  );
}
