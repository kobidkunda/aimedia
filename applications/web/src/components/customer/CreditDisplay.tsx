import { Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';

export interface CreditDisplayProps {
  /** Current available credits. */
  available?: number;
  /** Reserved (in-flight) credits. */
  reserved?: number;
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
 * contextual tone (good / low / empty) and a reserved-credits secondary
 * line. Numbers always use tabular figures for stable alignment.
 */
export function CreditDisplay({
  available = 240,
  reserved = 12,
  compact = false,
  hideLink = false,
  className,
  style,
}: CreditDisplayProps) {
  const t = tone(available);
  const classes = ['ui-credit', `ui-credit--${t}`, className].filter(Boolean).join(' ');

  if (compact) {
    return (
      <span className={classes} style={style} aria-label={`${available} credits available`}>
        <Sparkles size={14} aria-hidden="true" />
        <span className="ui-credit__value">{available.toLocaleString()}</span>
      </span>
    );
  }

  return (
    <div className="creditDisplay" style={style}>
      <div className={classes}>
        <Sparkles size={14} aria-hidden="true" />
        <span className="ui-credit__value">{available.toLocaleString()}</span>
        <span className="ui-muted">credits</span>
      </div>
      {reserved > 0 && (
        <span className="ui-muted creditDisplay__reserved">
          {reserved.toLocaleString()} reserved
        </span>
      )}
      {!hideLink && (
        <a className="ui-btn ui-btn--link ui-btn--sm" href="/app/billing">
          Manage plan
        </a>
      )}
    </div>
  );
}
