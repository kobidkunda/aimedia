export interface BlogPost {
  slug: string;
  category: string;
  title: string;
  description: string;
  publishedAt: string;
  sections: Array<{ heading: string; body: string }>;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'product-image-to-campaign',
    category: 'Workflow',
    title: 'From one product image to a complete campaign',
    description: 'How to structure a product brief, protect product details, storyboard scenes and export channel variants.',
    publishedAt: '2026-07-10',
    sections: [
      { heading: 'Start with product truth', body: 'List the packaging, logos, geometry, colours and approved copy that must not change. Treat these as generation constraints, not suggestions.' },
      { heading: 'Review the storyboard first', body: 'Agree on the narrative and scene purpose before spending credits on final video. Weak ideas are cheaper to fix as text and thumbnails.' },
      { heading: 'Regenerate at scene level', body: 'When one scene misses, keep the approved scenes and rerun only the problem. This preserves review decisions and credit efficiency.' },
    ],
  },
  {
    slug: 'choose-video-model',
    category: 'Models',
    title: 'How to choose an AI video model without guessing',
    description: 'A practical way to balance quality, speed, motion control and credit cost.',
    publishedAt: '2026-07-03',
    sections: [
      { heading: 'Define what matters most', body: 'A fast concept model and a premium final model solve different problems. Decide whether the current run is exploration or final production.' },
      { heading: 'Test motion, not just the first frame', body: 'A strong still does not prove stable motion. Review camera behaviour, subject consistency and the final frame.' },
      { heading: 'Use estimates before generation', body: 'Compare credit cost with duration and retry risk. The cheapest single run is not always the cheapest finished scene.' },
    ],
  },
  {
    slug: 'review-ai-media',
    category: 'Collaboration',
    title: 'A better review loop for AI-generated media',
    description: 'Keep comments, approvals, versions and exports connected to the scene they refer to.',
    publishedAt: '2026-06-26',
    sections: [
      { heading: 'Comment in context', body: 'Attach feedback to the scene or timeline position instead of sending a detached message that everyone must interpret.' },
      { heading: 'Separate approval from preference', body: 'Record whether a reviewer is approving, requesting a required change or suggesting an optional alternative.' },
      { heading: 'Export only approved versions', body: 'Keep version history and export controls together so an older or unreviewed asset does not ship by accident.' },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
