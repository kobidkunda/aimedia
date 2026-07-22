'use client';

import { useState } from 'react';
import { Building2, Check, ChevronsUpDown } from 'lucide-react';

export interface Workspace {
  id: string;
  name: string;
  plan?: string;
}

export interface WorkspaceSwitcherProps {
  workspaces?: Workspace[];
  currentId?: string;
}

const DEFAULT_WORKSPACES: Workspace[] = [
  { id: 'main', name: 'Kalpivo Studio', plan: 'Growth' },
  { id: 'agency', name: 'Brandlab Agency', plan: 'Scale' },
  { id: 'creator', name: 'Side projects', plan: 'Starter' },
];

export function WorkspaceSwitcher({
  workspaces = DEFAULT_WORKSPACES,
  currentId = 'main',
}: WorkspaceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0]!;

  return (
    <div className="workspaceSwitcher">
      <button
        type="button"
        className="workspaceSwitcher__trigger"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Building2 size={16} aria-hidden="true" />
        <span className="workspaceSwitcher__name">{current.name}</span>
        {current.plan && <span className="ui-plan-badge workspaceSwitcher__plan">{current.plan}</span>}
        <ChevronsUpDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="workspaceSwitcher__menu" role="dialog" aria-label="Workspaces">
          <ul>
            {workspaces.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  className="workspaceSwitcher__item"
                  onClick={() => setOpen(false)}
                >
                  <Building2 size={15} aria-hidden="true" />
                  <strong>{w.name}</strong>
                  {w.plan && <span className="ui-muted">{w.plan}</span>}
                  {w.id === currentId && <Check size={14} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
          <hr className="ui-menu__separator" />
          <button type="button" className="workspaceSwitcher__item workspaceSwitcher__item--new">
            + New workspace
          </button>
        </div>
      )}
    </div>
  );
}
