export interface LogoStripProps {
  title?: string;
  logos: string[];
}

/** LogoStrip — text-based customer/partner logos (no fabricated logotypes). */
export function LogoStrip({ title = 'Trusted by teams shipping premium media', logos }: LogoStripProps) {
  return (
    <section className="logoStrip">
      <div className="logoStrip__inner">
        <span className="ui-eyebrow ui-eyebrow--muted">{title}</span>
        <ul className="logoStrip__logos">
          {logos.map((logo) => (
            <li key={logo} className="logoStrip__logo">
              {logo}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
