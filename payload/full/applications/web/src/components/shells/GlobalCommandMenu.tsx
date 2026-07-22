'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

interface CommandEntry {
  id: string;
  label: string;
  description?: string;
  href: string;
  group: string;
  shortcut?: string;
}

const COMMANDS: CommandEntry[] = [
  { id: 'create', label: 'Open create hub', group: 'Workspace', href: '/app/create', shortcut: 'C' },
  { id: 'projects', label: 'Open projects', group: 'Workspace', href: '/app/projects', shortcut: 'P' },
  { id: 'assets', label: 'Open assets', group: 'Workspace', href: '/app/assets', shortcut: 'A' },
  { id: 'billing', label: 'Open billing', group: 'Workspace', href: '/app/billing' },
  { id: 'help', label: 'Search the help center', group: 'Help', href: '/app/help' },
];

export interface GlobalCommandMenuProps {
  /** When provided, the menu can be opened imperatively from outside. */
  hotkey?: string;
}

export function GlobalCommandMenu({ hotkey = 'mod+k' }: GlobalCommandMenuProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()),
  );

  if (!open) return null;

  return (
    <div
      className="ui-overlay"
      role="dialog"
      aria-label="Command menu"
      onClick={() => setOpen(false)}
    >
      <div className="commandMenu" onClick={(e) => e.stopPropagation()}>
        <label className="commandMenu__search">
          <Search size={16} aria-hidden="true" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search..."
            aria-label="Command search"
          />
          <kbd>ESC</kbd>
        </label>
        <ul className="commandMenu__list">
          {filtered.length === 0 && <li className="ui-muted">No commands match.</li>}
          {filtered.map((c) => (
            <li key={c.id}>
              <Link href={c.href} className="commandMenu__item" onClick={() => setOpen(false)}>
                <span className="ui-muted">{c.group}</span>
                <strong>{c.label}</strong>
                {c.description && <span className="ui-muted">{c.description}</span>}
                {c.shortcut && <kbd>{c.shortcut}</kbd>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
