export type PreviewSurface = 'frontend' | 'user' | 'admin';

export type PreviewScreen = {
  key: string;
  route: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  referenceImage: string;
  heroAsset?: string;
  primaryAction: string;
  secondaryAction?: string;
  metrics: Array<{ label: string; value: string; delta?: string; tone?: 'blue' | 'violet' | 'pink' | 'orange' | 'green' }>;
  sections: Array<{
    title: string;
    copy?: string;
    items: Array<{ title: string; meta?: string; value?: string; image?: string; status?: string }>;
  }>;
};

const media = '/kalpivo-v2/media';

export const FRONTEND_SCREENS: Record<string, PreviewScreen> = {
  home: {
    key: 'home', route: '/', title: 'One product image. An entire campaign.', eyebrow: 'AI creative platform',
    subtitle: 'Generate product images, short videos, voiceovers and ads from one connected creative workspace.',
    referenceImage: '/design-reference/frontend/01-homepage.png', heroAsset: `${media}/creative-workspace-marketing-landscape.webp`,
    primaryAction: 'Start creating free', secondaryAction: 'See how it works',
    metrics: [
      { label: 'First result', value: '38 sec', delta: 'median', tone: 'blue' },
      { label: 'Creative formats', value: '12+', tone: 'violet' },
      { label: 'Export channels', value: '8', tone: 'pink' },
      { label: 'Workspace uptime', value: '99.95%', tone: 'green' },
    ],
    sections: [
      { title: 'What do you want to create today?', items: [
        { title: 'Sell a product', meta: 'Product images and campaigns' }, { title: 'Animate an image', meta: 'Still image to video' },
        { title: 'Create a social video', meta: 'Short-form creative' }, { title: 'Build a campaign', meta: 'Multi-format ads' },
        { title: 'Remove a watermark', meta: 'Owned media cleanup' },
      ] },
      { title: 'From idea to impact', items: [
        { title: 'Generate', meta: 'Images, video, voice' }, { title: 'Refine', meta: 'Edit and enhance' },
        { title: 'Organize', meta: 'Projects and assets' }, { title: 'Collaborate', meta: 'Review and approve' }, { title: 'Export', meta: 'Channel-ready output' },
      ] },
    ],
  },
  features: {
    key: 'features', route: '/features', title: 'Everything you need to create, refine and launch.', eyebrow: 'Connected creative system',
    subtitle: 'A complete creation workflow with model access, generation, editing, organization, collaboration and measurement.',
    referenceImage: '/design-reference/frontend/02-features.png', heroAsset: `${media}/creative-workspace-marketing-card.webp`,
    primaryAction: 'Start creating free', secondaryAction: 'See features in action',
    metrics: [{ label: 'Creators and brands', value: '10K+', tone: 'violet' }, { label: 'Platform uptime', value: '99.9%', tone: 'green' }, { label: 'Workflow stages', value: '6', tone: 'blue' }],
    sections: [{ title: 'Made for modern creators and teams', items: [
      { title: 'Create', meta: 'Images, videos, voiceovers and ads' }, { title: 'Refine', meta: 'Edit, enhance and transform' },
      { title: 'Organize', meta: 'Assets, folders and version history' }, { title: 'Collaborate', meta: 'Comments, approvals and roles' },
      { title: 'Export', meta: 'Multiple formats and platforms' }, { title: 'Measure', meta: 'Performance and credit insights' },
    ] }],
  },
  'product-ads': {
    key: 'product-ads', route: '/product-ads', title: 'Turn product photographs into complete campaigns.', eyebrow: 'Product advertisement builder',
    subtitle: 'Move from product reference and audience to concept, storyboard, generated scenes, edits and multi-format export.',
    referenceImage: '/design-reference/frontend/03-product-ads.png', heroAsset: `${media}/campaign-builder-marketing-landscape.webp`,
    primaryAction: 'Build my product campaign', secondaryAction: 'See it in action',
    metrics: [{ label: 'Campaign stages', value: '7', tone: 'violet' }, { label: 'Brand locks', value: '3', tone: 'blue' }, { label: 'Export formats', value: '5+', tone: 'orange' }],
    sections: [{ title: 'Every step. AI-powered. Human-perfect.', items: [
      { title: 'Identity Lock', meta: 'Protect logos, colors and fonts' }, { title: 'Packaging Accuracy', meta: 'Preserve label details' },
      { title: 'Campaign Concepts', meta: 'Audience-aware directions' }, { title: 'Storyboard Control', meta: 'Review scenes before generation' },
      { title: 'Scene Regeneration', meta: 'Replace only what needs work' }, { title: 'Multi-format Exports', meta: 'One campaign, every channel' },
    ] }],
  },
  models: {
    key: 'models', route: '/models', title: 'Choose the right model for the right creative job.', eyebrow: 'AI model catalog',
    subtitle: 'Compare text, image, video and voice models by use case, quality, speed, supported inputs and expected credit cost.',
    referenceImage: '/design-reference/frontend/04-models.png', heroAsset: `${media}/model-cubes-landscape.webp`,
    primaryAction: 'Recommend the best model', secondaryAction: 'Compare all models',
    metrics: [{ label: 'Text models', value: '12', tone: 'violet' }, { label: 'Image models', value: '14', tone: 'pink' }, { label: 'Video models', value: '9', tone: 'orange' }, { label: 'Voice models', value: '8', tone: 'blue' }],
    sections: [{ title: 'Model categories', items: [
      { title: 'Text models', meta: 'Write, summarize, reason and translate' }, { title: 'Image models', meta: 'Generate, edit and enhance' },
      { title: 'Video models', meta: 'Create, animate and edit' }, { title: 'Voice models', meta: 'Generate and localize audio' },
    ] }],
  },
  templates: {
    key: 'templates', route: '/templates', title: 'Start faster with high-converting creative templates.', eyebrow: 'Template marketplace',
    subtitle: 'Professionally structured workflows for ecommerce, FMCG, reels, ads, stories and product launches.',
    referenceImage: '/design-reference/frontend/05-templates.png', heroAsset: `${media}/radiant-glow-serum-landscape.webp`,
    primaryAction: 'Start creating free', secondaryAction: 'Explore templates',
    metrics: [{ label: 'Template categories', value: '6', tone: 'violet' }, { label: 'Output ratios', value: '5', tone: 'pink' }, { label: 'Average setup', value: '< 2 min', tone: 'green' }],
    sections: [{ title: 'Trending templates', items: [
      { title: 'Glow Product Ad', image: `${media}/radiant-glow-serum-portrait.webp`, meta: 'Skincare · 9:16' },
      { title: 'Summer Collection', image: `${media}/summer-collection-square.webp`, meta: 'Ecommerce · 1:1' },
      { title: 'Morning Boost Reel', image: `${media}/case-coffee-thumb.webp`, meta: 'FMCG · Reel' },
      { title: 'Smart Product Launch', image: `${media}/case-headphones-thumb.webp`, meta: 'Consumer tech · Ad' },
    ] }],
  },
  tools: {
    key: 'tools', route: '/tools', title: 'A complete toolkit for modern creative teams.', eyebrow: 'AI creative tools',
    subtitle: 'Edit, enhance, convert and create without leaving the Kalpivo workspace.',
    referenceImage: '/design-reference/frontend/06-tools.png', heroAsset: `${media}/creative-toolbox-landscape.webp`,
    primaryAction: 'Start creating free', secondaryAction: 'Explore all tools',
    metrics: [{ label: 'Video tools', value: '8', tone: 'pink' }, { label: 'Image tools', value: '9', tone: 'violet' }, { label: 'Audio tools', value: '5', tone: 'blue' }, { label: 'Conversion tools', value: '7', tone: 'orange' }],
    sections: [{ title: 'Tool categories', items: [
      { title: 'Video tools', meta: 'Join, caption, enhance and convert' }, { title: 'Image tools', meta: 'Animate, remove backgrounds and upscale' },
      { title: 'Audio tools', meta: 'Voiceover, enhance and convert' }, { title: 'Watermark tools', meta: 'Protect or clean owned media' },
      { title: 'Conversion tools', meta: 'Prepare media for every platform' },
    ] }],
  },
  pricing: {
    key: 'pricing', route: '/pricing', title: 'Choose how often you create.', eyebrow: 'Transparent pricing',
    subtitle: 'Plans scale with monthly creative volume, model access, export quality, team seats and API usage.',
    referenceImage: '/design-reference/frontend/07-pricing.png', heroAsset: `${media}/pricing-k-cube-landscape.webp`,
    primaryAction: 'Start free', secondaryAction: 'Contact sales',
    metrics: [{ label: 'Free', value: '$0', tone: 'blue' }, { label: 'Creator', value: '$19', tone: 'violet' }, { label: 'Pro', value: '$29', tone: 'pink' }, { label: 'Agency', value: '$79', tone: 'orange' }],
    sections: [{ title: 'Plans that grow with you', items: [
      { title: 'Free', meta: 'Try the core workflow', value: '20 credits' }, { title: 'Creator', meta: 'For solo creators', value: '200 credits' },
      { title: 'Pro', meta: 'For growing teams', value: '1,000 credits', status: 'Most popular' }, { title: 'Agency', meta: 'For high-volume teams', value: '5,000 credits' },
      { title: 'Enterprise', meta: 'Custom security and volume', value: 'Custom' },
    ] }],
  },
  ecommerce: {
    key: 'ecommerce', route: '/solutions/ecommerce', title: 'Create ecommerce visuals and campaigns at scale.', eyebrow: 'Made for ecommerce teams',
    subtitle: 'Generate product photos, marketplace images, social ads and seasonal campaigns for every channel.',
    referenceImage: '/design-reference/frontend/08-ecommerce-solution.png', heroAsset: `${media}/ecommerce-workspace-landscape.webp`,
    primaryAction: 'Start ecommerce workflow', secondaryAction: 'See how it works',
    metrics: [{ label: 'Time saved', value: '80%', tone: 'blue' }, { label: 'More assets', value: '10×', tone: 'pink' }, { label: 'Faster launch', value: '3×', tone: 'orange' }],
    sections: [{ title: 'End-to-end ecommerce visual workflow', items: [
      { title: 'Product photos', meta: 'Studio-quality scenes' }, { title: 'Marketplaces', meta: 'Amazon and Shopify-ready' },
      { title: 'Social ads', meta: 'Scroll-stopping formats' }, { title: 'Seasonal campaigns', meta: 'Launch collections faster' },
      { title: 'Localization', meta: 'Adapt visuals and language' },
    ] }],
  },
  customers: {
    key: 'customers', route: '/customers', title: 'Real results from brands and creative teams.', eyebrow: 'Customers and case studies',
    subtitle: 'Show the before-and-after workflow, verified time savings, costs and output growth.',
    referenceImage: '/design-reference/frontend/09-customers-case-studies.png', heroAsset: `${media}/case-skincare-portrait.webp`,
    primaryAction: 'View customer stories', secondaryAction: 'Recreate a workflow',
    metrics: [{ label: 'Average time saved', value: '71%', tone: 'blue' }, { label: 'Average lower cost', value: '55%', tone: 'violet' }, { label: 'Average more output', value: '2.6×', tone: 'pink' }],
    sections: [{ title: 'Stories by industry', items: [
      { title: 'Lumina Skincare', image: `${media}/case-skincare-thumb.webp`, meta: 'Beauty · 3.1× more output' },
      { title: 'Northlane', image: `${media}/case-sneaker-thumb.webp`, meta: 'Fashion · 2.4× more output' },
      { title: 'Brewpoint', image: `${media}/case-coffee-thumb.webp`, meta: 'Food and beverage · 2.0× more output' },
      { title: 'Sonicore', image: `${media}/case-headphones-thumb.webp`, meta: 'Consumer tech · 2.6× more output' },
    ] }],
  },
  enterprise: {
    key: 'enterprise', route: '/enterprise', title: 'Enterprise-grade AI creative infrastructure.', eyebrow: 'Enterprise ready',
    subtitle: 'Govern models, data, workflows, teams and distribution with security, observability and dedicated support.',
    referenceImage: '/design-reference/frontend/10-enterprise.png', heroAsset: `${media}/enterprise-architecture-landscape.webp`,
    primaryAction: 'Request a demo', secondaryAction: 'Explore security',
    metrics: [{ label: 'Uptime SLA', value: '99.9%', tone: 'green' }, { label: 'Access control', value: 'SSO + SCIM', tone: 'violet' }, { label: 'Audit history', value: 'Complete', tone: 'blue' }],
    sections: [{ title: 'Built for how enterprises create', items: [
      { title: 'SSO and SCIM', meta: 'Provision secure access' }, { title: 'Role-based access', meta: 'Granular permissions' },
      { title: 'Audit logs', meta: 'Track every important action' }, { title: 'Private storage', meta: 'Encrypted storage options' },
      { title: 'Volume pricing', meta: 'Flexible commercial terms' }, { title: 'Dedicated support', meta: 'Operational partnership' },
    ] }],
  },
};

const userBase = (key: string, route: string, title: string, eyebrow: string, subtitle: string, ref: string, primaryAction: string, sections: PreviewScreen['sections'], metrics: PreviewScreen['metrics'], heroAsset?: string): PreviewScreen => ({
  key, route, title, eyebrow, subtitle, referenceImage: ref, heroAsset, primaryAction, metrics, sections,
});

export const USER_SCREENS: Record<string, PreviewScreen> = {
  home: userBase('home', '/app', 'Create faster. Launch smarter.', 'Good morning, Alex', 'Your creative work, active jobs, credits and next best actions in one operational home.', '/design-reference/user-dashboard/01-home.png', 'Start creating', [
    { title: 'Quick create', items: [{ title: 'Product image' }, { title: 'AI video' }, { title: 'Voiceover' }, { title: 'Ad campaign' }, { title: 'Remove watermark' }] },
    { title: 'Recent projects', items: [{ title: 'Radiant Glow Campaign', status: 'In progress' }, { title: 'Summer Collection Ads', status: 'Ready' }, { title: 'Minimalist Product Shots', status: 'Completed' }] },
  ], [{ label: 'Available credits', value: '8,450', tone: 'blue' }, { label: 'Active jobs', value: '3', tone: 'pink' }, { label: 'Projects', value: '48', tone: 'violet' }, { label: 'Brand kit', value: '85%', tone: 'orange' }], `${media}/radiant-glow-serum-landscape.webp`),
  create: userBase('create', '/app/create', 'What do you want to create today?', 'Create hub', 'Choose a task, workflow or prompt and see estimated time and credits before starting.', '/design-reference/user-dashboard/02-create-hub.png', 'Describe what to create', [
    { title: 'Creation tools', items: [{ title: 'Product image', value: '10 credits' }, { title: 'AI video', value: '20 credits' }, { title: 'Voiceover', value: '5 credits' }, { title: 'Ad campaign', value: '60 credits' }, { title: 'Clip joiner', value: '10 credits' }, { title: 'Upscale', value: '10 credits' }] },
    { title: 'Popular workflows', items: [{ title: 'Product image + video + voiceover', value: '65 credits' }, { title: 'Clean + upscale + animate', value: '40 credits' }] },
  ], [{ label: 'In queue', value: '4', tone: 'orange' }, { label: 'Processing', value: '2', tone: 'blue' }, { label: 'Completed', value: '6', tone: 'green' }], `${media}/radiant-glow-serum-landscape.webp`),
  projects: userBase('projects', '/app/projects', 'Projects', 'Workspace library', 'Browse campaigns, active work, approvals and exports with a detail drawer that preserves context.', '/design-reference/user-dashboard/03-projects.png', 'New project', [
    { title: 'Project grid', items: [{ title: 'Radiant Glow Campaign', status: 'In progress', image: `${media}/radiant-glow-serum-landscape.webp` }, { title: 'Summer Collection Ads', status: 'Ready to review', image: `${media}/summer-collection-landscape.webp` }, { title: 'Minimalist Product Shots', status: 'Completed', image: `${media}/hydrating-cream-landscape.webp` }, { title: 'TikTok Ad Series', status: 'In progress', image: `${media}/lifestyle-portrait-square.webp` }] },
  ], [{ label: 'Total projects', value: '48', tone: 'blue' }, { label: 'Active jobs', value: '7', tone: 'pink' }, { label: 'Ready exports', value: '23', tone: 'orange' }, { label: 'Storage used', value: '62%', tone: 'violet' }]),
  assets: userBase('assets', '/app/assets', 'Assets', 'Digital asset management', 'Organize uploaded, generated and edited images, videos and audio with folders, filters and provenance.', '/design-reference/user-dashboard/04-assets.png', 'Upload', [
    { title: 'Asset library', items: [{ title: 'Radiant Glow Serum', image: `${media}/radiant-glow-serum-landscape.webp`, meta: 'Image · FLUX Pro' }, { title: 'Summer Collection', image: `${media}/summer-collection-landscape.webp`, meta: 'Image · FLUX Pro' }, { title: 'Hydrating Cream', image: `${media}/hydrating-cream-landscape.webp`, meta: 'Image · FLUX Pro' }, { title: 'Lifestyle Portrait', image: `${media}/lifestyle-portrait-square.webp`, meta: 'Image · RealVisXL' }, { title: 'Sunlit Serum', image: `${media}/sunlit-serum-landscape.webp`, meta: 'Image · RealVisXL' }] },
  ], [{ label: 'Total assets', value: '4,286', tone: 'violet' }, { label: 'Storage used', value: '128.6 GB', tone: 'blue' }, { label: 'Favorites', value: '312', tone: 'pink' }, { label: 'Recent uploads', value: '24', tone: 'orange' }]),
  'image-studio': userBase('image-studio', '/app/create/image', 'Image Studio', 'AI image generation', 'Prompt, reference images, model settings, cost estimates, versions and post-generation actions.', '/design-reference/user-dashboard/05-image-studio.png', 'Generate image', [
    { title: 'Generation settings', items: [{ title: 'Prompt', meta: 'Luxury skincare product on a natural stone pedestal' }, { title: 'Model', value: 'Kalpivo Image Pro' }, { title: 'Aspect ratio', value: '1:1' }, { title: 'Output count', value: '2' }, { title: 'Estimated cost', value: '20 credits' }] },
    { title: 'Generation history', items: [{ title: 'Version 2.1', status: 'Current', image: `${media}/radiant-glow-serum-square.webp` }, { title: 'Version 2.0', image: `${media}/sunlit-serum-square.webp` }] },
  ], [{ label: 'Credits', value: '1,250', tone: 'blue' }, { label: 'Versions', value: '4', tone: 'violet' }], `${media}/radiant-glow-serum-portrait.webp`),
  'video-studio': userBase('video-studio', '/app/create/video', 'Video Studio', 'AI-powered video creation', 'Create text-to-video, image-to-video and product video scenes with a storyboard and timeline.', '/design-reference/user-dashboard/06-video-studio.png', 'Generate clip', [
    { title: 'Storyboard', items: [{ title: 'Wide hero shot', value: '5s' }, { title: 'Product beauty shot', value: '10s', status: 'Selected' }, { title: 'Macro dropper close-up', value: '8s' }, { title: '360° product rotation', value: '6s' }, { title: 'End frame', value: '7s' }] },
    { title: 'Render settings', items: [{ title: 'Quality', value: '1080p' }, { title: 'Frame rate', value: '30 FPS' }, { title: 'Codec', value: 'H.264' }, { title: 'Estimated credits', value: '120' }] },
  ], [{ label: 'Total duration', value: '36s', tone: 'violet' }, { label: 'Scenes', value: '5', tone: 'pink' }, { label: 'Credits', value: '120', tone: 'orange' }], `${media}/radiant-glow-serum-landscape.webp`),
  'product-ad': userBase('product-ad', '/app/create/product-ad', 'Product Ad Builder', 'Campaign workflow', 'Create a brand-safe advertisement from product, audience and concept through storyboard, generation and export.', '/design-reference/user-dashboard/07-product-ad-builder.png', 'Generate all scenes', [
    { title: 'Campaign details', items: [{ title: 'Audience', value: 'Women, 25–45' }, { title: 'Goal', value: 'Increase purchases' }, { title: 'Key message', value: 'Reveal your natural glow' }, { title: 'Tone', value: 'Premium and trustworthy' }] },
    { title: 'Storyboard', items: [{ title: 'Hook shot', value: '0:04' }, { title: 'Key benefits', value: '0:05' }, { title: 'In action', value: '0:06' }, { title: 'Call to action', value: '0:04' }] },
  ], [{ label: 'Scenes', value: '4', tone: 'violet' }, { label: 'Total duration', value: '19s', tone: 'pink' }, { label: 'Estimated credits', value: '480', tone: 'orange' }], `${media}/selected-product-panel-square.webp`),
  templates: userBase('templates', '/app/templates', 'Templates', 'Workspace templates', 'Select proven creative workflows and preview required inputs, brand compatibility and outputs.', '/design-reference/user-dashboard/08-templates.png', 'Use template', [
    { title: 'Recommended for you', items: [{ title: 'Radiant Glow Campaign', image: `${media}/radiant-glow-serum-portrait.webp`, value: '320 credits' }, { title: 'Morning Boost Reels', image: `${media}/case-coffee-thumb.webp`, value: '280 credits' }, { title: 'Smart Performance Ad', image: `${media}/case-headphones-thumb.webp`, value: '350 credits' }, { title: 'Skincare Story Set', image: `${media}/hydrating-cream-square.webp`, value: '240 credits' }] },
  ], [{ label: 'Saved templates', value: '18', tone: 'violet' }, { label: 'Brand compatible', value: '92%', tone: 'green' }, { label: 'Average uplift', value: '+28%', tone: 'pink' }]),
  analytics: userBase('analytics', '/app/analytics', 'Analytics', 'Creative performance', 'Measure creation volume, campaign outcomes, channel distribution, credit efficiency and recommended actions.', '/design-reference/user-dashboard/09-analytics.png', 'Export report', [
    { title: 'Recent campaign performance', items: [{ title: 'Radiant Glow Campaign', value: '+72%', status: 'Live' }, { title: 'Summer Collection Ads', value: '+58%', status: 'Live' }, { title: 'Minimalist Product Shots', value: '+41%', status: 'Completed' }, { title: 'TikTok Ad Series', value: '+36%', status: 'Completed' }] },
    { title: 'Top templates', items: [{ title: 'Skincare Promo', value: '+78%' }, { title: 'Minimalist Product', value: '+64%' }, { title: 'Summer Collection', value: '+57%' }] },
  ], [{ label: 'Images created', value: '1,245', delta: '+28%', tone: 'blue' }, { label: 'Videos created', value: '128', delta: '+18%', tone: 'violet' }, { label: 'Campaigns launched', value: '32', delta: '+33%', tone: 'orange' }, { label: 'Engagement lift', value: '+47%', tone: 'pink' }]),
  billing: userBase('billing', '/app/billing', 'Billing & Credits', 'Plan and usage', 'Manage subscription, available and reserved credits, payment method, invoices and usage forecast.', '/design-reference/user-dashboard/10-billing.png', 'Buy more credits', [
    { title: 'Plans', items: [{ title: 'Starter', value: '$0' }, { title: 'Pro', value: '$29', status: 'Current plan' }, { title: 'Team', value: '$99' }, { title: 'Enterprise', value: 'Custom' }] },
    { title: 'Recent invoices', items: [{ title: 'INV-2025-0432', value: '$29.00', status: 'Paid' }, { title: 'INV-2025-0332', value: '$29.00', status: 'Paid' }, { title: 'INV-2025-0232', value: '$29.00', status: 'Paid' }] },
  ], [{ label: 'Monthly credits', value: '1,000', tone: 'violet' }, { label: 'Available credits', value: '624', tone: 'blue' }, { label: 'Reserved credits', value: '126', tone: 'orange' }, { label: 'Forecast usage', value: '812', tone: 'pink' }]),
};

const adminBase = (key: string, route: string, title: string, eyebrow: string, subtitle: string, ref: string, primaryAction: string, sections: PreviewScreen['sections'], metrics: PreviewScreen['metrics']): PreviewScreen => ({ key, route, title, eyebrow, subtitle, referenceImage: ref, primaryAction, metrics, sections });

export const ADMIN_SCREENS: Record<string, PreviewScreen> = {
  overview: adminBase('overview', '/admin', 'Admin Overview', 'Production operations', 'Real-time platform health, revenue, provider cost, queue pressure, failures and critical alerts.', '/design-reference/admin-dashboard/01-overview.png', 'Export', [
    { title: 'Provider health', items: [{ title: 'OpenAI', value: '412ms', status: 'Operational' }, { title: 'Anthropic', value: '362ms', status: 'Operational' }, { title: 'Google Vertex', value: '480ms', status: 'Operational' }, { title: 'AWS Bedrock', value: '688ms', status: 'Degraded' }] },
    { title: 'Critical alerts', items: [{ title: 'Provider outage', status: 'Critical' }, { title: 'High image error rate', status: 'Warning' }, { title: 'Credentials expiring', value: '5' }] },
  ], [{ label: 'Revenue MTD', value: '$487,892', delta: '+18.6%', tone: 'violet' }, { label: 'Provider cost', value: '$193,244', tone: 'pink' }, { label: 'Gross margin', value: '60.3%', tone: 'green' }, { label: 'Running jobs', value: '1,246', tone: 'blue' }, { label: 'Failed jobs', value: '23', tone: 'orange' }]),
  users: adminBase('users', '/admin/users', 'Users', 'Identity and account operations', 'Search, filter and inspect users, plans, credits, projects, risk, security and administrative actions.', '/design-reference/admin-dashboard/02-users.png', 'Invite user', [
    { title: 'User directory', items: [{ title: 'Sophia Carter', meta: 'Luxe Studio', value: '125,430 credits', status: 'Active' }, { title: 'Ethan Brooks', meta: 'Pliora', value: '32,500 credits', status: 'Active' }, { title: 'Isabella Nguyen', meta: 'Aurora Studio', value: '220,100 credits', status: 'Active' }, { title: 'James Taylor', meta: 'Reverie Studio', value: '16,880 credits', status: 'Suspended' }] },
    { title: 'Admin actions', items: [{ title: 'Impersonate user', meta: 'Read-only access' }, { title: 'Reset password' }, { title: 'Suspend user' }, { title: 'Delete user' }] },
  ], [{ label: 'Total users', value: '8,450', tone: 'blue' }, { label: 'Active users', value: '6,921', tone: 'violet' }, { label: 'New users', value: '342', tone: 'pink' }, { label: 'Total credits', value: '1.25M', tone: 'orange' }]),
  workspaces: adminBase('workspaces', '/admin/workspaces', 'Workspaces', 'Enterprise workspace operations', 'Monitor owners, members, seat utilization, shared credits, storage, SSO, health and expansion signals.', '/design-reference/admin-dashboard/03-workspaces.png', 'Create workspace', [
    { title: 'Workspace directory', items: [{ title: 'Glow Labs', value: '48 / 50 seats', status: 'At risk' }, { title: 'Nova Creative', value: '36 / 40 seats', status: 'Good' }, { title: 'Aether Brands', value: '64 / 75 seats', status: 'Good' }, { title: 'Lunar Studio', value: '20 / 25 seats', status: 'Attention' }] },
    { title: 'Growth signals', items: [{ title: 'Near seat limit', value: '48 / 50' }, { title: 'Near storage limit', value: '920 GB / 1 TB' }, { title: 'Frequent top-ups', value: '5' }, { title: 'Multi-brand behavior', value: '12 brands' }] },
  ], [{ label: 'Total workspaces', value: '48', tone: 'blue' }, { label: 'Enterprise accounts', value: '12', tone: 'violet' }, { label: 'Seats used', value: '1,246 / 1,500', tone: 'orange' }, { label: 'Storage consumed', value: '18.7 TB', tone: 'pink' }]),
  providers: adminBase('providers', '/admin/providers', 'Providers', 'AI provider operations', 'Manage credentials, limits, webhooks, queue depth, health, failover priority, latency and spend.', '/design-reference/admin-dashboard/04-providers.png', 'Add provider', [
    { title: 'Provider directory', items: [{ title: 'OpenAI', value: '712ms', status: 'Healthy' }, { title: 'Anthropic', value: '923ms', status: 'Healthy' }, { title: 'Google Vertex AI', value: '1,102ms', status: 'Healthy' }, { title: 'Azure OpenAI', value: '1,243ms', status: 'Degraded' }, { title: 'Replicate', value: '2,341ms', status: 'Healthy' }] },
    { title: 'Provider detail', items: [{ title: 'Spend (7 days)', value: '$15,482.73' }, { title: 'Success rate', value: '99.95%' }, { title: 'Requests', value: '24,782' }, { title: 'Errors', value: '12' }] },
  ], [{ label: 'Uptime', value: '99.98%', tone: 'green' }, { label: 'Avg latency', value: '842ms', tone: 'violet' }, { label: 'Spend today', value: '$4,782.64', tone: 'orange' }, { label: 'Credentials', value: '22 / 24', tone: 'blue' }, { label: 'Queue depth', value: '128', tone: 'pink' }]),
  models: adminBase('models', '/admin/models', 'Models', 'Model catalog and pricing', 'Manage provider mapping, capabilities, raw cost, customer credits, margin, request schemas and performance.', '/design-reference/admin-dashboard/05-models.png', 'Add model', [
    { title: 'Model catalog', items: [{ title: 'GPT-4o', meta: 'OpenAI · Text + Vision', value: '66.7% margin', status: 'Active' }, { title: 'Claude 3.5 Sonnet', meta: 'Anthropic · Text + Vision', value: '66.7% margin', status: 'Active' }, { title: 'Gemini 1.5 Pro', meta: 'Google · Text + Vision', value: '68.0% margin', status: 'Active' }, { title: 'Runway Gen-3', meta: 'Runway · Video', value: '57.1% margin', status: 'Active' }] },
    { title: 'Model detail', items: [{ title: 'Request schema' }, { title: 'Response mapping' }, { title: 'Pricing rule' }, { title: 'Supported inputs' }, { title: 'Performance history' }] },
  ], [{ label: 'Total models', value: '42', tone: 'blue' }, { label: 'Active models', value: '31', tone: 'green' }, { label: 'Average margin', value: '62.4%', tone: 'violet' }, { label: 'Total cost 30d', value: '$18,742', tone: 'pink' }, { label: 'Success rate', value: '98.7%', tone: 'orange' }]),
  routing: adminBase('routing', '/admin/routing', 'Routing AI', 'Intelligent model routing', 'Build readable routing rules with conditions, primary and fallback models, simulation, quality and cost evidence.', '/design-reference/admin-dashboard/06-routing.png', 'New rule', [
    { title: 'Active rules', items: [{ title: 'Product video · 9:16 · ≤10s · Pro', value: '99.1% success', status: 'Active' }, { title: 'Ad campaign video · ≤15s · Business+', value: '97.6% success', status: 'Active' }, { title: 'UGC video · ≤30s · Any plan', value: '96.8% success', status: 'Active' }, { title: 'Default catch-all', value: '94.2% success', status: 'Active' }] },
    { title: 'Model routing', items: [{ title: 'Primary', value: 'Orion 1.5 Pro' }, { title: 'Fallback', value: 'Nova 1.0' }, { title: 'Final fallback', value: 'Luna Lite' }, { title: 'Estimated cost', value: '$0.041' }] },
  ], [{ label: 'Total requests', value: '1.24M', tone: 'blue' }, { label: 'Success rate', value: '98.2%', tone: 'green' }, { label: 'Avg cost/request', value: '$0.038', tone: 'pink' }, { label: 'Savings', value: '$12,540', tone: 'violet' }, { label: 'Active rules', value: '24', tone: 'orange' }]),
  'jobs-queues': adminBase('jobs-queues', '/admin/jobs', 'Jobs & Queues', 'Generation operations', 'Inspect running, delayed and failed jobs, queues, workers, progress, output and retry evidence.', '/design-reference/admin-dashboard/07-jobs-queues.png', 'Refresh', [
    { title: 'Jobs', items: [{ title: 'Product Image Set', meta: 'Flux Pro · Replicate', value: '78%', status: 'Running' }, { title: 'AI Video Ad', meta: 'Pika 2.0 · Pika Labs', value: '35%', status: 'Running' }, { title: 'Voiceover Script', meta: 'GPT-4o · OpenAI', value: '100%', status: 'Completed' }, { title: 'Background Remove', meta: 'BRIA · Replicate', value: '0%', status: 'Queued' }] },
    { title: 'Workers', items: [{ title: 'worker-us-east-1', value: 'CPU 42%', status: 'Live' }, { title: 'worker-us-west-1', value: 'CPU 67%', status: 'Live' }, { title: 'worker-eu-central-1', value: 'CPU 36%', status: 'Live' }] },
  ], [{ label: 'Waiting', value: '128', tone: 'violet' }, { label: 'Active', value: '426', tone: 'green' }, { label: 'Delayed', value: '32', tone: 'orange' }, { label: 'Failed', value: '14', tone: 'pink' }, { label: 'Throughput', value: '1,246/hr', tone: 'blue' }]),
  revenue: adminBase('revenue', '/admin/plans', 'Plans, Billing & Revenue', 'Commercial operations', 'Understand recurring revenue, subscriptions, churn, payments, provider cost, margin and forecast.', '/design-reference/admin-dashboard/08-billing-revenue.png', 'View churn risks', [
    { title: 'Subscriptions', items: [{ title: 'Glow Labs', value: '$1,250 MRR', status: 'Active' }, { title: 'Aura Cosmetics', value: '$3,450 MRR', status: 'Active' }, { title: 'Pixel Perfect', value: '$590 MRR', status: 'Active' }, { title: 'Nimbus Studios', value: '$2,950 MRR', status: 'Past due' }] },
    { title: 'Payment and reconciliation', items: [{ title: 'Collected', value: '$232,540' }, { title: 'Pending', value: '$12,340' }, { title: 'Failed', value: '$3,240' }, { title: 'Refunds', value: '$2,840' }] },
  ], [{ label: 'MRR', value: '$248,540', tone: 'violet' }, { label: 'ARR', value: '$2,982,480', tone: 'blue' }, { label: 'Active subscriptions', value: '1,246', tone: 'green' }, { label: 'Churn risk MRR', value: '$18,430', tone: 'pink' }, { label: 'Gross margin', value: '78.6%', tone: 'orange' }]),
  trust: adminBase('trust', '/admin/moderation', 'Trust, Moderation & Support', 'Safety and customer operations', 'Review content, policy matches, user history, appeals and support context before taking audited actions.', '/design-reference/admin-dashboard/09-trust-moderation-support.png', 'Moderation settings', [
    { title: 'Moderation queue', items: [{ title: 'Product Promo Video', value: '28%', status: 'Low confidence' }, { title: 'AI Generated Ad Image', value: '45%', status: 'Medium' }, { title: 'Voiceover Script', value: '52%', status: 'Medium' }, { title: 'Campaign Video', value: '78%', status: 'High' }] },
    { title: 'Policy and actions', items: [{ title: 'Misinformation', value: '62%', status: 'High' }, { title: 'Medical claims', value: '45%', status: 'Medium' }, { title: 'Approve' }, { title: 'Quarantine' }, { title: 'Reject' }, { title: 'Escalate' }] },
  ], [{ label: 'Queue', value: '132', tone: 'orange' }, { label: 'High priority', value: '18', tone: 'pink' }, { label: 'Auto-handled', value: '94.2%', tone: 'green' }, { label: 'Appeals', value: '12', tone: 'violet' }]),
  infrastructure: adminBase('infrastructure', '/admin/infrastructure', 'Infrastructure, Security & Audit', 'Platform integrity', 'Monitor services, resources, incidents, deployments, security posture, backups, environments and audit events.', '/design-reference/admin-dashboard/10-infrastructure-security-audit.png', 'Download report', [
    { title: 'Platform services', items: [{ title: 'Web', value: 'CPU 18%', status: 'Healthy' }, { title: 'PostgreSQL', value: '2.1 GB', status: 'Healthy' }, { title: 'Redis', value: '256 MB', status: 'Healthy' }, { title: 'MinIO', value: '1.3 GB', status: 'Healthy' }, { title: 'Generation workers', value: '48 workers', status: 'Healthy' }, { title: 'Payment gateway', value: '210ms', status: 'Healthy' }] },
    { title: 'Security posture', items: [{ title: 'Suspicious sign-ins', value: '4' }, { title: 'MFA adoption', value: '78%' }, { title: 'Blocked IPs', value: '132' }, { title: 'Secret rotation', value: '92%' }, { title: 'Compliance tasks', value: '6 / 8' }] },
  ], [{ label: 'System health', value: 'Healthy', tone: 'green' }, { label: 'Services', value: '8 / 8', tone: 'blue' }, { label: 'Incidents 7d', value: '0', tone: 'green' }, { label: 'Deployments 7d', value: '5', tone: 'violet' }, { label: 'Uptime 30d', value: '99.98%', tone: 'pink' }]),
};

export const SCREEN_REGISTRY: Record<PreviewSurface, Record<string, PreviewScreen>> = {
  frontend: FRONTEND_SCREENS,
  user: USER_SCREENS,
  admin: ADMIN_SCREENS,
};

export function getPreviewScreen(surface: string, screen: string): PreviewScreen | null {
  if (surface !== 'frontend' && surface !== 'user' && surface !== 'admin') return null;
  return SCREEN_REGISTRY[surface][screen] ?? null;
}
