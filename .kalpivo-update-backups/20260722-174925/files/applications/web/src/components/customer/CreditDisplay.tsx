'use client';

import { Sparkles } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';

export interface CreditDisplayProps {
  /** Current available credits. */
  available?: number;
  /** Compact variant renders an inline pill; full variant is a card. */
  compact?: boolean;
  /** When true, suppresses the link to the billing page. */
  hideLink?: boolean;
  className?: string;
  style?: CSSProperties;
}

function tone(available?: number): 'good' | 'low' | 'empty' {
  if (available === undefined) return 'good';
  if (available <= 0) return 'empty';
  if (available < 50) return 'low';
  return 'good';
}

/**
 * CreditDisplay renders the customer's available credit balance with a
 * contextual tone (good / low / empty). When no value is supplied, it loads
 * the authenticated workspace balance and leaves the state unavailable on
 * failure rather than rendering an invented number.
 */
export function CreditDisplay({
  available: availableProp,
  compact = false,
  hideLink = false,
  className,
  style,
}: CreditDisplayProps) {
  const [available, setAvailable] = useState<number | undefined>(availableProp);

  useEffect(() => {
    if (availableProp !== undefined) {
      setAvailable(availableProp);
      return;
    }

    let cancelled = false;
    const loadBalance = async () => {
      try {
        const workspacesResponse = await fetch('/api/workspaces');
        if (!workspacesResponse.ok) return;
        const workspaces = await workspacesResponse.json() as { workspaces?: Array<{ id?: string }> };
        const workspaceId = workspaces.workspaces?.[0]?.id;
        if (!workspaceId) return;

        const balanceResponse = await fetch(`/api/billing/credits?workspaceId=${encodeURIComponent(workspaceId)}`);
        if (!balanceResponse.ok) return;
        const balance = await balanceResponse.json() as { balance?: unknown };
        if (!cancelled && typeof balance.balance === 'number') {
          setAvailable(balance.balance);
        }
      } catch {
        // Leave the value unavailable rather than presenting an invented balance.
      }
    };

    void loadBalance();
    return () => {
      cancelled = true;
    };
  }, [availableProp]);

  const t = tone(available);
  const classes = ['ui-credit', `ui-credit--${t}`, className].filter(Boolean).join(' ');
  const label = available === undefined ? 'Credit balance unavailable' : `${available} credits available`;

  if (compact) {
    return (
      <span className={classes} style={style} aria-label={label} aria-live="polite">
        <Sparkles size={14} aria-hidden="true" />
        <span className="ui-credit__value">{available === undefined ? '—' : available.toLocaleString()}</span>
      </span>
    );
  }

  return (
    <div className="creditDisplay" style={style}>
      <div className={classes} aria-live="polite">
        <Sparkles size={14} aria-hidden="true" />
        <span className="ui-credit__value">{available === undefined ? '—' : available.toLocaleString()}</span>
        <span className="ui-muted">credits</span>
      </div>
      {!hideLink && (
        <a className="ui-btn ui-btn--link ui-btn--sm" href="/app/billing">
          Manage plan
        </a>
      )}
    </div>
  );
}
