import type { ReactNode } from 'react';

export interface FAQItem {
  q: string;
  a: ReactNode;
}

export interface FAQSectionProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  items: FAQItem[];
}

/**
 * FAQSection — accessible disclosure accordion built on native <details>,
 * so it works without JavaScript and exposes content to assistive tech.
 */
export function FAQSection({ id, eyebrow, title, items }: FAQSectionProps) {
  return (
    <section id={id} className="faqSection">
      <div className="faqSection__inner">
        {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
        {title && <h2 className="ui-display-md">{title}</h2>}
        <div className="faqSection__list">
          {items.map((item) => (
            <details key={item.q} className="faqItem">
              <summary className="faqItem__summary">
                {item.q}
                <span className="faqItem__icon" aria-hidden="true" />
              </summary>
              <div className="faqItem__answer ui-body">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
