import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogPost, blogPosts } from '@/data/blog-posts';
import { ConversionBand } from '@/components/marketing/ConversionBand';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteName, siteUrl } from '@/lib/seo';

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return { title: `${post.title} | Kalpivo Journal`, description: post.description };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.description, datePublished: post.publishedAt, author: { '@type': 'Organization', name: siteName }, publisher: { '@type': 'Organization', name: siteName }, mainEntityOfPage: new URL(`/blog/${post.slug}`, siteUrl).toString() }} />
      <article className="articlePage">
        <header className="articlePage__header">
          <Link href="/blog" className="ui-btn ui-btn--link ui-btn--sm">Kalpivo journal</Link>
          <span className="ui-eyebrow">{post.category}</span>
          <h1 className="ui-display-xl">{post.title}</h1>
          <p className="ui-subtitle">{post.description}</p>
          <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
        </header>
        <div className="articlePage__body">
          {post.sections.map((section) => <section key={section.heading}><h2 className="ui-display-md">{section.heading}</h2><p className="ui-body">{section.body}</p></section>)}
        </div>
      </article>
      <ConversionBand cream title="Put the workflow into practice." primaryCta={{ label: 'Start creating', href: '/signup' }} secondaryCta={{ label: 'Browse templates', href: '/templates' }} />
    </>
  );
}
