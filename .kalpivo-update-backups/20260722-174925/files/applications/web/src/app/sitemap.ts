import type { MetadataRoute } from 'next';
import { publicPages } from '@/data/public-pages';
import { blogPosts } from '@/data/blog-posts';
import { siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...publicPages.map((page) => ({
      url: new URL(page.path, siteUrl).toString(),
      lastModified: now,
      changeFrequency: page.path === '/' ? ('weekly' as const) : ('monthly' as const),
      priority: page.path === '/' ? 1 : page.path === '/pricing' ? 0.9 : 0.7,
    })),
    ...blogPosts.map((post) => ({
      url: new URL(`/blog/${post.slug}`, siteUrl).toString(),
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ];
}
