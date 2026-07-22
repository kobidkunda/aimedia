'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export interface StickyMobileCTAProps {
  label: string;
  href: string;
}

/**
 * StickyMobileCTA — a single persistent primary CTA that appears only on small
 * screens after the hero scrolls out of view. Honest, signup-aware destination.
 */
export function StickyMobileCTA({ label, href }: StickyMobileCTAProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > Math.min(window.innerHeight, 720));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`stickyMobileCTA${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <Link href={href} className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block">
        {label}
      </Link>
    </div>
  );
}
