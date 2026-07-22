'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  const plans = [
    {
      name: 'Starter',
      desc: 'Ideal for independent creators and prompt engineers starting out.',
      monthlyPrice: 19,
      annualPrice: 15,
      credits: '2,500 credits / mo',
      badge: null,
      glow: false,
      features: [
        'Text-to-Image & Image-to-Video Synthesis',
        'Standard Generation Queue Speed',
        '720p HD Render Export Resolution',
        'Up to 3 Concurrent Parallel Jobs',
        'Community Discord Support',
      ],
      cta: 'Start Free Trial',
      variant: 'glass' as const,
    },
    {
      name: 'Pro Studio',
      desc: 'For professional digital artists, agencies, and high-volume teams.',
      monthlyPrice: 49,
      annualPrice: 39,
      credits: '10,000 credits / mo',
      badge: 'MOST POPULAR',
      glow: true,
      features: [
        '4K UHD Video & 60fps Rendering',
        'High-Priority BullMQ Queue Routing',
        'Custom LoRA Model Training (5 Models)',
        'Up to 15 Concurrent Parallel Jobs',
        'API Access & SDK Integration',
        'Dedicated 24/7 Priority Support',
      ],
      cta: 'Get Pro Access',
      variant: 'gradient-border' as const,
    },
    {
      name: 'Enterprise Cluster',
      desc: 'Custom dedicated GPU nodes and tailored SLA for large organizations.',
      monthlyPrice: 199,
      annualPrice: 159,
      credits: '50,000+ credits / mo',
      badge: 'DEDICATED GPU',
      glow: false,
      features: [
        'Unlimited Dedicated GPU Nodes',
        'Zero Queue Latency (Instant Dispatch)',
        'Custom Fine-Tuned Weights & ControlNets',
        'Unlimited Parallel Concurrency',
        'Custom On-Premises or Private Cloud',
        'Dedicated Solutions Architect & SLA',
      ],
      cta: 'Contact Enterprise Sales',
      variant: 'glass' as const,
    },
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Header Section */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <Badge variant="cyan" size="md" pulse>
          FLEXIBLE PLANS
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          Simple, Transparent <span className="text-gradient-cyan">Pricing</span>
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed">
          Choose the right plan for your studio. Scale credits seamlessly as your media production grows.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="inline-flex items-center gap-3 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800/80">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-5 py-2 rounded-xl text-xs font-mono transition-all ${
              billingCycle === 'monthly'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`px-5 py-2 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 ${
              billingCycle === 'annual'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Annual Billing
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {plans.map((plan) => {
          const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;

          return (
            <Card
              key={plan.name}
              variant={plan.variant}
              glow={plan.glow}
              glowColor="cyan"
              className="flex flex-col justify-between p-8 space-y-8 glass-panel-hover"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-100">{plan.name}</h3>
                  {plan.badge && (
                    <Badge variant="cyan" size="sm" pulse={plan.glow}>
                      {plan.badge}
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{plan.desc}</p>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-100">${price}</span>
                    <span className="text-xs text-slate-400 font-mono">/ month</span>
                  </div>
                  <div className="text-xs font-mono text-cyan-400">{plan.credits}</div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800/80">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    What&apos;s Included:
                  </span>
                  <ul className="space-y-2 text-xs text-slate-400">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <span className="text-cyan-400 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6">
                <Link href="/signup">
                  <Button
                    variant={plan.glow ? 'gradient' : 'glass'}
                    size="lg"
                    className="w-full text-sm font-semibold"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* FAQ Accordion Section */}
      <div className="pt-16 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Badge variant="purple" size="sm">
            FREQUENTLY ASKED QUESTIONS
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
            Got Questions? We&apos;ve Got Answers.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="glass" className="p-6 space-y-2">
            <h3 className="text-sm font-bold text-slate-200">How do generation credits work?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              1 credit generates 1 standard 1080p image. High-fps 4K video synthesis or batch jobs consume credits proportional to rendering time.
            </p>
          </Card>

          <Card variant="glass" className="p-6 space-y-2">
            <h3 className="text-sm font-bold text-slate-200">Can I upgrade or downgrade anytime?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Yes, you can upgrade your plan at any moment. Unused credits roll over and your new quota is instantly assigned to your BullMQ worker queue.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
