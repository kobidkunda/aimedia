import { ProductAdBuilder } from '@/components/creation/ProductAdBuilder';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Product advertisement builder · ISS' };

export default function ProductAdPage() {
  return (
    <div data-analytics-id="page-product-ad">
      <ProductAdBuilder />
    </div>
  );
}
