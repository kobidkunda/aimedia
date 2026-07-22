import { ImageStudio } from '@/components/creation/ImageStudio';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Image studio · Kalpivo' };

export default function ImageStudioPage() {
  return (
    <div data-analytics-id="page-image-studio">
      <ImageStudio />
    </div>
  );
}
