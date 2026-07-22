import type { ReactNode } from 'react';

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

export interface LegalPageProps {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}

export function LegalPage({ eyebrow, title, intro, updated, sections }: LegalPageProps) {
  return (
    <article className="legalPage">
      <header className="legalPage__header">
        <span className="ui-eyebrow">{eyebrow}</span>
        <h1 className="ui-display-xl">{title}</h1>
        <p className="ui-subtitle">{intro}</p>
        <p className="ui-muted">Last updated: <time dateTime={updated}>{new Date(updated).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time></p>
      </header>
      <div className="legalPage__body">
        {sections.map((section) => <section key={section.heading}><h2 className="ui-title">{section.heading}</h2><div className="ui-body">{section.body}</div></section>)}
      </div>
    </article>
  );
}
