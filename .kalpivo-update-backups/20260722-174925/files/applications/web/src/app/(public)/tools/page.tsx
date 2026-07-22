import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Image, Megaphone, Mic, Scissors, Video, Wand2 } from 'lucide-react';
import { PageHero } from '@/components/marketing/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteDescription, siteUrl } from '@/lib/seo';

export const metadata: Metadata = { title: 'AI Media Tools | Kalpivo', description: 'Product ads, image generation, video generation, image editing, clip joining, voiceover and watermark workflows.' };

const tools = [
  ['Product ad generator', '/product-ad-generator', Megaphone, 'Turn a product into a storyboard, scenes and platform exports.'],
  ['AI video generator', '/ai-video-generator', Video, 'Generate from text or images with motion controls and model choice.'],
  ['AI image editor', '/ai-image-editor', Wand2, 'Mask, remove, replace, expand, upscale and animate.'],
  ['Image studio', '/signup?intent=image', Image, 'Create campaign-ready stills with brand and product locks.'],
  ['Clip joiner', '/signup?intent=joiner', Scissors, 'Join scenes, normalize transitions and prepare final exports.'],
  ['Voiceover', '/signup?intent=voiceover', Mic, 'Create multilingual voice tracks with clear credit estimates.'],
] as const;

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Kalpivo AI Media Tools', applicationCategory: 'MultimediaApplication', operatingSystem: 'Web', description: siteDescription, url: new URL('/tools', siteUrl).toString() }} />
      <PageHero eyebrow="AI media tools" title="Start with the tool. Keep the whole project connected." subtitle="Every tool shares your products, brands, assets, jobs, review history and exports." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Explore features', href: '/features' }} asset="ast1" />
      <section className="band"><div className="band__inner"><div className="solutionGrid">{tools.map(([title, href, Icon, body]) => <Link key={title} href={href} className="solutionCard ui-card ui-card--md"><Icon size={22} aria-hidden="true" /><h2 className="ui-title">{title}</h2><p className="ui-muted">{body}</p><span className="ui-btn ui-btn--link ui-btn--sm">Open <ArrowRight size={14} aria-hidden="true" /></span></Link>)}</div></div></section>
    </>
  );
}
