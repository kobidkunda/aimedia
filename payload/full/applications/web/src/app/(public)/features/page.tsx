'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function FeaturesPage() {
  const features = [
    {
      icon: '🎬',
      title: 'Cinematic Text-to-Video Engine',
      desc: 'Synthesize 60fps high-definition video clips with consistent spatial lighting, physics, and camera control.',
      badge: 'PRO ENGINE',
      color: 'cyan' as const,
    },
    {
      icon: '⚡',
      title: 'Distributed BullMQ Workers',
      desc: 'Scale rendering pipelines effortlessly with Redis-backed BullMQ queues that process jobs in parallel with sub-second latency.',
      badge: 'INFRASTRUCTURE',
      color: 'purple' as const,
    },
    {
      icon: '🧠',
      title: 'Model Zoo & LoRA Fine-Tuning',
      desc: 'Plug in custom trained weights, LoRAs, and ControlNets for brand-consistent product visuals and character designs.',
      badge: 'AI MODELS',
      color: 'emerald' as const,
    },
    {
      icon: '🖼️',
      title: '4K AI Image Upscaling & Inpainting',
      desc: 'Enhance image fidelity, remove background elements, or perform zero-shot object replacement seamlessly.',
      badge: 'IMAGE STUDIO',
      color: 'amber' as const,
    },
    {
      icon: '🎙️',
      title: 'Spatial Audio & Voice Cloning',
      desc: 'Generate voiceovers with natural inflection and sync ambient soundscapes to video scene transitions.',
      badge: 'AUDIO ENGINE',
      color: 'rose' as const,
    },
    {
      icon: '🛡️',
      title: 'Enterprise Security & Isolation',
      desc: 'SOC2-compliant workspace data isolation, RBAC role permissions, and private dedicated GPU node clusters.',
      badge: 'ENTERPRISE',
      color: 'slate' as const,
    },
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Header */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <Badge variant="purple" size="md" pulse>
          STUDIO CAPABILITIES
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          Everything You Need to Build <span className="text-gradient-cyan">AI Media</span>
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed">
          From multi-GPU rendering queues to custom LoRA fine-tuning and 4K video exports.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((item) => (
          <Card
            key={item.title}
            variant="glass"
            glow
            glowColor={item.color === 'purple' || item.color === 'emerald' || item.color === 'amber'
              ? item.color
              : 'cyan'}
            className="p-8 space-y-4 glass-panel-hover flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl shadow-inner">
                  {item.icon}
                </div>
                <Badge variant={item.color} size="sm">
                  {item.badge}
                </Badge>
              </div>

              <h3 className="text-xl font-bold text-slate-100">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>

            <div className="pt-4 border-t border-slate-800/60">
              <Link href="/app" className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                Try in Studio →
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Bottom CTA Banner */}
      <div className="glass-panel p-10 rounded-3xl border border-purple-500/30 text-center space-y-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold text-slate-100">
          Ready to Experience the Kalpivo AI Studio?
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Start building custom workflows, training models, and generating media right away.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/signup">
            <Button variant="gradient" size="lg">
              Get Started Free
            </Button>
          </Link>
          <Link href="/app/design-system">
            <Button variant="glass" size="lg">
              Explore Design Guide
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
