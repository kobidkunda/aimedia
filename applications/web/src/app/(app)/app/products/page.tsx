import { PackageCheck, Plus } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getProductsForUser, type ProductRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const user = await requirePageUser('/app');
  const products = await getProductsForUser(user.id).catch(() => [] as ProductRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-products">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Library</span>
          <h1 className="ui-display-md">Products</h1>
          <p className="ui-muted">Product shots, packaging, and SKU metadata. Locked identities travel with every generation.</p>
        </div>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} /> Add product
        </button>
      </header>
      {products.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><PackageCheck size={28} /></span>
          <h2 className="ui-title">No products yet</h2>
          <p className="ui-muted">Add a product to lock its identity into every generation, storyboard and export.</p>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {products.map((p) => (
            <li key={p.id} className="libraryPage__card ui-card">
              <div className="libraryPage__cardPreview" aria-hidden="true"><PackageCheck size={22} /></div>
              <header>
                <strong>{p.name}</strong>
                <span className="ui-muted">{p.sku ?? 'No SKU'}</span>
              </header>
              <p className="ui-muted">{p.note ?? 'No description yet'}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
