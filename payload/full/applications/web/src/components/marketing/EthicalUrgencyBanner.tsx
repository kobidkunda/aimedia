export interface EthicalUrgencyBannerProps {
  message: string;
  /** Server-provided expiry timestamp. */
  expiresAt: string;
  cta?: { label: string; href: string };
}

export function EthicalUrgencyBanner({ message, expiresAt, cta }: EthicalUrgencyBannerProps) {
  return (
    <aside className="ethicalUrgency" role="status" data-expires={expiresAt}>
      <span className="ui-eyebrow ui-eyebrow--inverse">Time-bound</span>
      <p>{message}</p>
      <time dateTime={expiresAt} className="ui-numeric">
        {new Date(expiresAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
      </time>
      {cta && (
        <a className="ui-btn ui-btn--inverse ui-btn--sm" href={cta.href}>
          {cta.label}
        </a>
      )}
    </aside>
  );
}
