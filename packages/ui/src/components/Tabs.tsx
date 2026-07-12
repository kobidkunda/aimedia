'use client';

import { useId, useState, type ReactNode } from 'react';

import { cx } from '../utils/cx';

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  defaultId?: string;
  ariaLabel?: string;
  className?: string;
}

export function Tabs({ items, defaultId, ariaLabel, className }: TabsProps) {
  const baseId = useId();
  const [active, setActive] = useState(defaultId ?? items[0]?.id);
  const activeItem = items.find((it) => it.id === active) ?? items[0];

  return (
    <div className={cx('ui-tabs', className)}>
      <div role="tablist" aria-label={ariaLabel} className="ui-tabs__list">
        {items.map((it) => {
          const selected = it.id === activeItem?.id;
          return (
            <button
              key={it.id}
              role="tab"
              type="button"
              id={`${baseId}-tab-${it.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${it.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={it.disabled}
              className={cx('ui-tabs__tab', selected && 'ui-tabs__tab--active')}
              onClick={() => setActive(it.id)}
            >
              {it.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel-${activeItem?.id}`}
        aria-labelledby={`${baseId}-tab-${activeItem?.id}`}
        className="ui-tabs__panel"
      >
        {activeItem?.content}
      </div>
    </div>
  );
}
