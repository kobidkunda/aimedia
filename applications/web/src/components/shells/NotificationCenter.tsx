'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bell, Check } from 'lucide-react';

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  href: string;
  unread?: boolean;
}

export interface NotificationCenterProps {
  items?: NotificationItem[];
}

const DEFAULT_ITEMS: NotificationItem[] = [
  { id: '1', title: 'Product hero video is ready', detail: 'Open in editor', href: '/app/exports', unread: true },
  { id: '2', title: 'New brand-safe model available', detail: 'Review in models', href: '/app/create/image', unread: true },
  { id: '3', title: 'Invoice paid', detail: 'Receipt attached', href: '/app/billing' },
];

export function NotificationCenter({ items = DEFAULT_ITEMS }: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const unread = items.filter((i) => i.unread).length;

  return (
    <div className="notificationCenter">
      <button
        type="button"
        className="ui-icon-btn ui-icon-btn--ghost"
        aria-label={`Notifications (${unread} unread)`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={18} />
        {unread > 0 && <span className="notificationCenter__dot" aria-hidden="true" />}
      </button>
      {open && (
        <div className="notificationCenter__panel" role="dialog" aria-label="Notifications">
          <header>
            <strong>Notifications</strong>
            <button type="button" className="ui-btn ui-btn--link ui-btn--sm">
              <Check size={14} /> Mark all read
            </button>
          </header>
          <ul>
            {items.length === 0 && <li className="ui-muted">No notifications yet.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <Link href={n.href} className="notificationCenter__item" onClick={() => setOpen(false)}>
                  <span aria-hidden="true">{n.unread ? <span className="notificationCenter__unread" /> : null}</span>
                  <strong>{n.title}</strong>
                  <span className="ui-muted">{n.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
          <hr className="ui-menu__separator" />
          <Link href="/app/notifications" className="ui-btn ui-btn--link ui-btn--sm" onClick={() => setOpen(false)}>
            See all
          </Link>
        </div>
      )}
    </div>
  );
}
