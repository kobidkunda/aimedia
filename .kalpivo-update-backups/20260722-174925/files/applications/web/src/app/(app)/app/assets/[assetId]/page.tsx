import Link from 'next/link';
import { ArrowLeft, Download, ExternalLink, Eye, FileAudio, FileImage, FileText, FileVideo, Hash, History, Layers, Trash2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Asset, AssetTag, AssetVersion, Job, Project } from '@prisma/client';
import { prisma } from '@iss/db';
import { requirePageUser } from '@/lib/page-auth';

export const dynamic = 'force-dynamic';

type AssetDetail = Asset & {
  project: Pick<Project, 'id' | 'name'>;
  parentAsset: Pick<Asset, 'id' | 'kind'> | null;
  derivedAssets: Array<Pick<Asset, 'id' | 'kind' | 'createdAt'>>;
  versions: Array<Pick<AssetVersion, 'id' | 'version' | 'createdAt'>>;
  tags: Array<Pick<AssetTag, 'id' | 'label'>>;
  jobs: Array<Pick<Job, 'id' | 'status' | 'createdAt' | 'type'>>;
};

async function loadAssetDetail(userId: string, assetId: string): Promise<AssetDetail | null> {
  return prisma.asset.findFirst({
    where: { id: assetId, project: { ownerId: userId }, deletedAt: null },
    include: {
      project: { select: { id: true, name: true } },
      parentAsset: { select: { id: true, kind: true } },
      derivedAssets: {
        where: { deletedAt: null },
        select: { id: true, kind: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 12,
      },
      versions: {
        select: { id: true, version: true, createdAt: true },
        orderBy: { version: 'desc' },
        take: 10,
      },
      tags: { select: { id: true, label: true } },
      jobs: {
        select: { id: true, status: true, createdAt: true, type: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  }) as Promise<AssetDetail | null>;
}

const KIND_ICON: Record<string, typeof FileImage> = {
  IMAGE: FileImage,
  VIDEO: FileVideo,
  AUDIO: FileAudio,
  DOCUMENT: FileText,
};

function bytesToHuman(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let value = bytes;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export default async function AssetDetailPage({ params }: { params: Promise<{ assetId: string }> }) {
  const user = await requirePageUser('/app');
  const { assetId } = await params;
  const asset = await loadAssetDetail(user.id, assetId);
  if (!asset) {
    notFound();
  }
  return <AssetDetailView asset={asset} />;
}

function AssetDetailView({ asset }: { asset: AssetDetail }) {
  const KindIcon = KIND_ICON[asset.kind] ?? FileImage;
  const isPreviewable = asset.kind === 'IMAGE' || asset.kind === 'VIDEO';
  const meta = (asset.metadata ?? {}) as Record<string, unknown>;

  return (
    <div className="assetDetail" data-analytics-id="page-asset-detail">
      <header className="assetDetail__head">
        <div>
          <Link href="/app/assets" className="ui-link assetDetail__back">
            <ArrowLeft size={14} aria-hidden="true" /> Back to assets
          </Link>
          <span className="ui-eyebrow">{asset.kind}</span>
          <h1 className="ui-display-md">{asset.purpose?.trim() || asset.kind.toLowerCase()}</h1>
          <p className="ui-muted">
            Created {asset.createdAt.toLocaleString()} · {bytesToHuman(asset.bytes)} · {asset.mimeType}
            {asset.width && asset.height ? ` · ${asset.width} × ${asset.height}` : ''}
            {asset.durationMs ? ` · ${(asset.durationMs / 1000).toFixed(1)}s` : ''}
          </p>
        </div>
        <div className="assetDetail__actions">
          <a className="ui-btn ui-btn--secondary ui-btn--md" href={`/api/assets/${asset.id}?download=1`}>
            <Download size={14} aria-hidden="true" /> Download
          </a>
          <Link href={`/app/projects/${asset.project.id}`} className="ui-btn ui-btn--ghost ui-btn--md">
            <ExternalLink size={14} aria-hidden="true" /> Open project
          </Link>
        </div>
      </header>

      <div className="assetDetail__grid">
        <section className="ui-card assetDetail__preview" aria-label="Asset preview">
          {isPreviewable ? (
            asset.kind === 'IMAGE' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/assets/${asset.id}`}
                alt={asset.purpose ?? asset.kind}
                className="assetDetail__media"
              />
            ) : (
              <video
                src={`/api/assets/${asset.id}`}
                controls
                className="assetDetail__media"
                poster={asset.posterAssetId ? `/api/assets/${asset.posterAssetId}` : undefined}
              />
            )
          ) : (
            <div className="assetDetail__placeholder">
              <KindIcon size={48} aria-hidden="true" />
              <span>{asset.mimeType || 'Unknown type'}</span>
            </div>
          )}
        </section>

        <aside className="assetDetail__meta">
          <article className="ui-card">
            <h2 className="ui-title">Details</h2>
            <dl className="assetDetail__list">
              <div><dt><Hash size={12} aria-hidden="true" /> Storage key</dt><dd className="ui-mono">{asset.storageKey}</dd></div>
              <div><dt><Eye size={12} aria-hidden="true" /> Status</dt><dd>{asset.status}</dd></div>
              <div><dt><Layers size={12} aria-hidden="true" /> Lineage</dt><dd>{asset.lineageStatus}</dd></div>
              {asset.parentAsset ? (
                <div>
                  <dt><History size={12} aria-hidden="true" /> Parent</dt>
                  <dd>
                    <Link href={`/app/assets/${asset.parentAsset.id}`}>{asset.parentAsset.kind}</Link>
                  </dd>
                </div>
              ) : null}
              {asset.checksum ? (
                <div><dt>Checksum</dt><dd className="ui-mono">{asset.checksum.slice(0, 16)}…</dd></div>
              ) : null}
            </dl>
          </article>

          {asset.tags.length > 0 ? (
            <article className="ui-card">
              <h2 className="ui-title">Tags</h2>
              <ul className="assetDetail__tags">
                {asset.tags.map((t) => (
                  <li key={t.id} className="ui-badge ui-badge--neutral">{t.label}</li>
                ))}
              </ul>
            </article>
          ) : null}

          {Object.keys(meta).length > 0 ? (
            <article className="ui-card">
              <h2 className="ui-title">Metadata</h2>
              <dl className="assetDetail__list">
                {Object.entries(meta).slice(0, 12).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd className="ui-mono">{typeof v === 'string' ? v : JSON.stringify(v)}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ) : null}
        </aside>
      </div>

      {asset.versions.length > 1 ? (
        <section className="ui-card">
          <h2 className="ui-title">Versions</h2>
          <table className="ui-table">
            <thead>
              <tr>
                <th>Version</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {asset.versions.map((v) => (
                <tr key={v.id}>
                  <td>v{v.version}</td>
                  <td>{v.createdAt.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {asset.derivedAssets.length > 0 ? (
        <section className="ui-card">
          <h2 className="ui-title">Derived assets</h2>
          <ul className="assetDetail__derived">
            {asset.derivedAssets.map((d) => (
              <li key={d.id}>
                <Link href={`/app/assets/${d.id}`} className="ui-link">
                  {d.kind} · {d.createdAt.toLocaleString()}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {asset.jobs.length > 0 ? (
        <section className="ui-card">
          <h2 className="ui-title">Producing jobs</h2>
          <ul className="assetDetail__jobs">
            {asset.jobs.map((j) => (
              <li key={j.id}>
                <span className="ui-badge ui-badge--neutral">{j.status}</span>
                <span>{j.type}</span>
                <span className="ui-muted">{j.createdAt.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="assetDetail__foot">
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--md" aria-label="Delete asset">
          <Trash2 size={14} aria-hidden="true" /> Delete asset
        </button>
        <span className="ui-muted">Stored for project <strong>{asset.project.name}</strong></span>
      </footer>
    </div>
  );
}
