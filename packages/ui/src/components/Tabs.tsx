'use client';

import React, { useId, useState, useRef, type ReactNode } from 'react';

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
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledItems = items.filter((it) => !it.disabled);
    const currentIndex = enabledItems.findIndex((it) => it.id === activeItem?.id);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % enabledItems.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = enabledItems.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    const nextItem = enabledItems[nextIndex];
    if (nextItem) {
      setActive(nextItem.id);
      // Find index within the original list to trigger focus
      const originalIndex = items.findIndex((it) => it.id === nextItem.id);
      tabsRef.current[originalIndex]?.focus();
    }
  };

  return (
    <div className={cx('ui-tabs', className)} onKeyDown={handleKeyDown}>
      <div role="tablist" aria-label={ariaLabel} className="ui-tabs__list">
        {items.map((it, idx) => {
          const selected = it.id === activeItem?.id;
          return (
            <button
              key={it.id}
              ref={(el) => {
                tabsRef.current[idx] = el;
              }}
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
