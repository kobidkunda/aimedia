import Link from 'next/link';
import type { ReactNode } from 'react';
import { BriefcaseBusiness } from 'lucide-react';

export interface CaseStudyCardProps {
  slug: string;
  customer: string;
  quote: string;
  metric: { value: string; label: string };
  industry: string;
  visual?: ReactNode;
}

export function CaseStudyCard({ slug, customer, quote, metric, industry, visual }: CaseStudyCardProps) {
  return (
    <Link href={`/customers/${slug}`} className="caseStudyCard ui-card ui-card--md">
      <div className="caseStudyCard__visual">{visual ?? <div className="caseStudyCard__fallback"><BriefcaseBusiness size={24} aria-hidden="true" /><span>Customer workflow</span></div>}</div>
      <span className="ui-eyebrow ui-eyebrow--muted">{industry}</span>
      <h3 className="ui-title">{customer}</h3>
      <p className="ui-body">"{quote}"</p>
      <div className="caseStudyCard__metric">
        <strong className="ui-numeric">{metric.value}</strong>
        <span className="ui-muted">{metric.label}</span>
      </div>
    </Link>
  );
}
