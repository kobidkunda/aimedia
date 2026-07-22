import Link from 'next/link';
import { Box, FileText, Image as ImageIcon, Scissors, Send, Sparkles, Wand2 } from 'lucide-react';

const STEPS: Array<{ id: string; title: string; detail: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'brief', title: 'Brief', detail: 'Define product, audience and goals.', icon: FileText },
  { id: 'concept', title: 'Concepts', detail: 'Multiple concept directions in one click.', icon: Sparkles },
  { id: 'storyboard', title: 'Storyboard', detail: 'Scene cards, copy and length per scene.', icon: ImageIcon },
  { id: 'generate', title: 'Generate', detail: 'Per-scene regeneration with brand locks.', icon: Wand2 },
  { id: 'edit', title: 'Edit', detail: 'Refine in the native editor.', icon: Scissors },
  { id: 'export', title: 'Export', detail: 'Send to ad networks, channels or downloads.', icon: Send },
];

export function ProductWorkflowDemo() {
  return (
    <section className="productWorkflow">
      <header>
        <span className="ui-eyebrow">Product advertisement workflow</span>
        <h2 className="ui-display-md">From product to platform-ready campaign in one calm flow.</h2>
        <p className="ui-muted">Each step is reviewable. Regenerate a single scene without rerunning the whole campaign.</p>
      </header>
      <ol className="productWorkflow__steps">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <li key={s.id} className="ui-card ui-card--md">
              <span className="productWorkflow__index ui-numeric" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <Icon size={20} aria-hidden="true" />
              <h3 className="ui-title">{s.title}</h3>
              <p className="ui-muted">{s.detail}</p>
            </li>
          );
        })}
      </ol>
      <Link href="/app/create/product-ad" className="ui-btn ui-btn--primary ui-btn--md productWorkflow__cta">
        <Box size={15} aria-hidden="true" /> Try the product ad builder
      </Link>
    </section>
  );
}
