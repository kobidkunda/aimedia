'use client';

import Link from 'next/link';
import { useState } from 'react';

import { HeroProductAsset } from '@/components/marketing/assets/HeroProductAsset';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const workflows = [
  {
    id: 'image',
    label: 'Product image',
    title: 'Turn a product into a complete visual system.',
    copy: 'Generate clean packshots, scene variations, brand-safe edits, and campaign-ready layouts without handing work between disconnected tools.',
    color: 'violet',
  },
  {
    id: 'video',
    label: 'Video',
    title: 'Move from a visual direction to approved video.',
    copy: 'Choose a model, direct motion, review variations, and keep every decision connected to the project and its assets.',
    color: 'magenta',
  },
  {
    id: 'campaign',
    label: 'Campaign',
    title: 'Build a campaign, not another loose file.',
    copy: 'Use one product source to create concepts, storyboards, ad variants, exports, and a record your team can review.',
    color: 'orange',
  },
] as const;

export default function HomePage() {
  const [activeWorkflow, setActiveWorkflow] = useState<(typeof workflows)[number]['id']>('image');
  const active = workflows.find((workflow) => workflow.id === activeWorkflow) ?? workflows[0];

  return (
    <div className="kalpivoHome">
      <section className="kalpivoHome__hero">
        <div className="kalpivoHome__heroCopy">
          <Badge variant="purple" size="md">Every model. Every creative. One platform.</Badge>
          <h1>From model access to commercial creative output.</h1>
          <p>
            Kalpivo connects AI models, product images, videos, and ad generation in one practical workspace for teams that need to make useful work move.
          </p>
          <div className="kalpivoHome__heroActions">
            <Link href="/signup"><Button variant="gradient" size="lg">Start creating</Button></Link>
            <Link href="/product-ad-generator"><Button variant="secondary" size="lg">Explore product ads</Button></Link>
          </div>
          <dl className="kalpivoHome__heroProof">
            <div><dt>Model access</dt><dd>Compare, direct, and use the right capability.</dd></div>
            <div><dt>Creative flow</dt><dd>Keep assets, prompts, output, and approvals connected.</dd></div>
          </dl>
        </div>
        <div className="kalpivoHome__heroVisual">
          <HeroProductAsset
            asset="ast1"
            priority
            alt="Kalpivo creative workspace with a product media generation workflow"
            proofBadge="Built for outcomes, not experiments"
          />
        </div>
      </section>

      <section className="kalpivoHome__workflow" aria-labelledby="workflow-title">
        <div className="kalpivoHome__sectionHeading">
          <Badge variant="cyan" size="sm">One connected workflow</Badge>
          <h2 id="workflow-title">Pick the outcome. Keep the context.</h2>
          <p>Creation has a different rhythm when your model, source asset, project history, and export are part of the same working surface.</p>
        </div>
        <div className="kalpivoHome__workflowGrid">
          <div className="kalpivoHome__workflowTabs" role="tablist" aria-label="Creative workflows">
            {workflows.map((workflow) => (
              <button
                key={workflow.id}
                type="button"
                role="tab"
                aria-selected={activeWorkflow === workflow.id}
                className={activeWorkflow === workflow.id ? 'is-active' : undefined}
                onClick={() => setActiveWorkflow(workflow.id)}
              >
                <span>{workflow.label}</span>
                <strong>{workflow.title}</strong>
              </button>
            ))}
          </div>
          <Card variant="solid" className={`kalpivoHome__workflowPanel kalpivoHome__workflowPanel--${active.color}`}>
            <span className="kalpivoHome__workflowKicker">{active.label}</span>
            <h3>{active.title}</h3>
            <p>{active.copy}</p>
            <div className="kalpivoHome__flowSteps" aria-label={`${active.label} workflow`}>
              <span>Choose</span><span>Direct</span><span>Refine</span><span>Export</span>
            </div>
            <Link href="/app/create"><Button variant="primary">Open studio</Button></Link>
          </Card>
        </div>
      </section>

      <section className="kalpivoHome__featureBand">
        <div className="kalpivoHome__sectionHeading kalpivoHome__sectionHeading--left">
          <Badge variant="amber" size="sm">Built for real teams</Badge>
          <h2>Creative range without operational fog.</h2>
        </div>
        <div className="kalpivoHome__featureGrid">
          <Card variant="interactive" className="kalpivoHome__feature kalpivoHome__feature--api">
            <span>Models and API</span>
            <h3>A clear path from capability to production use.</h3>
            <p>Evaluate model choices with explicit settings, costs, and project context.</p>
          </Card>
          <Card variant="interactive" className="kalpivoHome__feature kalpivoHome__feature--studio">
            <span>Images and video</span>
            <h3>Generate, refine, and organize without losing the source.</h3>
            <p>Turn a rough direction into a coordinated set of visual materials.</p>
          </Card>
          <Card variant="interactive" className="kalpivoHome__feature kalpivoHome__feature--ads">
            <span>Ads and campaigns</span>
            <h3>Connect product detail to concepts, scenes, and exports.</h3>
            <p>Keep the commercial brief visible from first prompt through final delivery.</p>
          </Card>
        </div>
      </section>

      <section className="kalpivoHome__conversion">
        <div>
          <Badge variant="purple" size="sm">Ready when the work is</Badge>
          <h2>Make the next useful creative, then build on it.</h2>
          <p>Start with a model, an image, or a brief. Kalpivo keeps the path forward visible.</p>
        </div>
        <Link href="/signup"><Button variant="gradient" size="lg">Create your first project</Button></Link>
      </section>
    </div>
  );
}
