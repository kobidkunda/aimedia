import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/marketing/PageHero';

export const metadata: Metadata = {
  title: 'Kalpivo Journal — AI Media Production',
  description: 'Practical articles about AI media workflows, product advertising, video generation, editing, collaboration and trust.',
};

const posts = [
  { slug: 'product-image-to-campaign', category: 'Workflow', title: 'From one product image to a complete campaign', excerpt: 'How to structure a product brief, lock details, storyboard scenes and export every channel format.', date: '2026-07-10' },
  { slug: 'choose-video-model', category: 'Models', title: 'How to choose an AI video model without guessing', excerpt: 'A practical way to balance quality, speed, motion control and credit cost.', date: '2026-07-03' },
  { slug: 'review-ai-media', category: 'Collaboration', title: 'A better review loop for AI-generated media', excerpt: 'Keep comments, approvals, versions and exports connected to the scene they refer to.', date: '2026-06-26' },
] as const;

export default function BlogPage() {
  return (
    <>
      <PageHero
        eyebrow="Kalpivo journal"
        title="Ideas for making AI media useful in real production."
        subtitle="Practical, specific guidance for creative teams — no invented benchmarks and no generic AI hype."
        primaryCta={{ label: 'Read the latest', href: '/blog/product-image-to-campaign' }}
        secondaryCta={{ label: 'Browse resources', href: '/resources' }}
        asset="ast7"
      />
      <section className="band">
        <div className="band__inner">
          <div className="blogGrid">
            {posts.map((post) => (
              <article key={post.slug} className="blogCard ui-card ui-card--md">
                <span className="ui-eyebrow ui-eyebrow--muted">{post.category}</span>
                <h2 className="ui-title"><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
                <p className="ui-muted">{post.excerpt}</p>
                <footer><time dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</time><Link href={`/blog/${post.slug}`} className="ui-btn ui-btn--link ui-btn--sm">Read article <ArrowRight size={14} aria-hidden="true" /></Link></footer>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
