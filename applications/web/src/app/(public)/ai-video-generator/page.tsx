import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { FeatureBand } from '@/components/marketing/FeatureBand';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';
import { ModelComparison, DEFAULT_MODELS } from '@/components/marketing/ModelComparison';

export const metadata: Metadata = { title: 'AI Video Generator | Kalpivo', description: 'Generate video from text or images with model choice, camera movement, motion controls, variations and editor handoff.' };

export default function AIVideoGeneratorPage() {
  return (
    <>
      <PageHero eyebrow="AI video generator" title="Professional AI video creation without complicated tools." subtitle="Generate from text or images, control first and last frames, choose the right model and send the result directly to the editor." primaryCta={{ label: 'Generate your first video', href: '/signup?intent=video' }} secondaryCta={{ label: 'Compare models', href: '#models' }} asset="ast3" priority />
      <FeatureBand eyebrow="Text-to-video" title="Describe the scene, motion and camera." body="Write the shot you want, choose duration and aspect ratio, then tune motion strength and negative prompts." bullets={['Camera movement and motion strength', 'Negative prompt and seeded variations', 'Scene-level regeneration']} asset="ast3" align="left" cream />
      <FeatureBand eyebrow="Image-to-video" title="Animate a still without losing the composition." body="Use a first frame, optional last frame and guided motion. Keep products and characters anchored while the scene moves." bullets={['First and last frame control', 'Subtle motion and composition locks', 'Extend clips or send to editor']} asset="ast4" />
      <section id="models" className="band band--inverse"><div className="band__inner"><ModelComparison models={DEFAULT_MODELS} /></div></section>
      <FAQSection title="Video-generation questions" items={[
        { q: 'How much does a video cost?', a: 'Credit use depends on model, duration, resolution and retries. The creation screen shows the estimate before you run.' },
        { q: 'Can I extend a generated clip?', a: 'Yes. Continue the clip while preserving the final frame as context, then refine it in the editor.' },
        { q: 'Can I use my own first and last frames?', a: 'Yes. Upload both frames when the selected model supports frame conditioning.' },
      ]} />
      <ConversionBand cream title="Generate the first scene today." body="Start with 80 free credits and see the estimate before every run." primaryCta={{ label: 'Generate video', href: '/signup?intent=video' }} secondaryCta={{ label: 'Compare plans', href: '/pricing' }} />
    </>
  );
}
