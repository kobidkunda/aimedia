'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CreditCard, LogOut, Settings, User } from 'lucide-react';

export interface AccountMenuProps {
  initials?: string;
}

export function AccountMenu({ initials = 'AM' }: AccountMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="accountMenu">
      <button
        type="button"
        className="accountMenu__trigger"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="accountMenu__avatar" aria-hidden="true">{initials}</span>
      </button>
      {open && (
        <div className="accountMenu__panel" role="dialog" aria-label="Account">
          <header>
            <span className="accountMenu__avatar accountMenu__avatar--lg" aria-hidden="true">{initials}</span>
            <div>
              <strong>Alex Morgan</strong>
              <span className="ui-muted">alex@studio.com</span>
            </div>
          </header>
          <ul>
            <li>
              <Link href="/app/settings" className="accountMenu__item" onClick={() => setOpen(false)}>
                <User size={15} /> Profile
              </Link>
            </li>
            <li>
              <Link href="/app/settings" className="accountMenu__item" onClick={() => setOpen(false)}>
                <Settings size={15} /> Settings
              </Link>
            </li>
            <li>
              <Link href="/app/billing" className="accountMenu__item" onClick={() => setOpen(false)}>
                <CreditCard size={15} /> Billing
              </Link>
            </li>
          </ul>
          <hr className="ui-menu__separator" />
          <button type="button" className="accountMenu__item accountMenu__item--danger">
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
