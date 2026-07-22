import type { Metadata } from 'next';
import { PageHero } from '@/components/marketing/PageHero';
import { BeforeAfter } from '@/components/marketing/BeforeAfter';
import { FeatureProductAsset } from '@/components/marketing/assets/FeatureProductAsset';
import { FAQSection } from '@/components/marketing/FAQSection';
import { ConversionBand } from '@/components/marketing/ConversionBand';

export const metadata: Metadata = { title: 'AI Image Editor | Kalpivo', description: 'Mask, remove, replace, expand, change backgrounds, generate variations, upscale and animate images.' };

export default function AIImageEditorPage() {
  return (
    <>
      <PageHero eyebrow="AI image editor" title="Change the image without rebuilding it." subtitle="Mask an object, remove it, replace it, expand the scene, change the background, generate variations, upscale or animate." primaryCta={{ label: 'Edit an image', href: '/signup?intent=image-edit' }} secondaryCta={{ label: 'See the workflow', href: '#tools' }} asset="ast4" priority />
      <section id="tools" className="band">
        <div className="band__inner band__inner--three">
          {['Mask object', 'Remove object', 'Replace object', 'Expand scene', 'Change background', 'Generate variations', 'Upscale result', 'Animate image'].map((title) => <article key={title} className="ui-card ui-card--md"><h2 className="ui-title">{title}</h2><p className="ui-muted">Select the area, describe the intended change and review the result before it replaces anything.</p></article>)}
        </div>
      </section>
      <section className="band band--cream">
        <div className="band__inner band__inner--two">
          <BeforeAfter before={<div className="beforeAfterSample beforeAfterSample--before">Original scene</div>} after={<div className="beforeAfterSample beforeAfterSample--after">Edited scene</div>} caption="A keyboard-accessible comparison control can be added when real paired media is available." />
          <FeatureProductAsset asset="ast4" align="right" />
        </div>
      </section>
      <FAQSection title="Image-editing questions" items={[
        { q: 'Does editing overwrite the original?', a: 'No. The original stays in your project and every edit creates a new version.' },
        { q: 'Can I preserve a product or person?', a: 'Yes. Use brand, product and character locks to protect important visual details.' },
        { q: 'Can I animate the edited result?', a: 'Yes. Send the selected version into the video workflow as a first frame.' },
      ]} />
      <ConversionBand cream title="Start with the image you already have." primaryCta={{ label: 'Open the editor', href: '/signup?intent=image-edit' }} secondaryCta={{ label: 'Explore video', href: '/ai-video-generator' }} />
    </>
  );
}
