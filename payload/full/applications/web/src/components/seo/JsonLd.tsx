export interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

/** Safely renders structured data supplied by trusted server-side code. */
export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
