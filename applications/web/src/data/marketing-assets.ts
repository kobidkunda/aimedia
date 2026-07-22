/**
 * Central manifest for the generated product visuals (`ast1`–`ast10`).
 *
 * Every public page references these records instead of hard-coding paths, so
 * the PNG source, optimized WebP/AVIF variants, dimensions, and alt text stay
 * in one place. The PNG is the fallback; `next/image` serves AVIF/WebP.
 */

export type MarketingAssetId =
  | 'ast1'
  | 'ast2'
  | 'ast3'
  | 'ast4'
  | 'ast5'
  | 'ast6'
  | 'ast7'
  | 'ast8'
  | 'ast9'
  | 'ast10';

export type MarketingAssetTheme = 'light' | 'dark';
export type MobilePosition = 'top' | 'bottom';

export interface MarketingAssetRecord {
  id: MarketingAssetId;
  /** Public path to the original PNG fallback. */
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Primary route that owns this visual. */
  primaryRoute: string;
  /** Preload (true) only for above-the-fold heroes; the rest are lazy. */
  priority: boolean;
  theme: MarketingAssetTheme;
  mobilePosition: MobilePosition;
}

const ASSET_WIDTH = 1448;
const ASSET_HEIGHT = 1086;
const base = '/assets/marketing';

export const marketingAssets = {
  ast1: {
    id: 'ast1',
    src: `${base}/ast1.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'AI media creation workspace showing video generation, assets, styles, outputs and job progress',
    caption: 'One connected workspace for the whole campaign.',
    primaryRoute: '/',
    priority: true,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast2: {
    id: 'ast2',
    src: `${base}/ast2.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Product advertisement workflow: upload a product, confirm details, storyboard scenes and export every format',
    caption: 'From one product image to a complete advertisement.',
    primaryRoute: '/product-ad-generator',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast3: {
    id: 'ast3',
    src: `${base}/ast3.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'AI video generation studio with model selection, motion controls and generated variations',
    caption: 'Professional video generation without complicated tools.',
    primaryRoute: '/ai-video-generator',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast4: {
    id: 'ast4',
    src: `${base}/ast4.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'AI image editor with mask, replace, erase, adjustment and variation controls',
    caption: 'Edit with simple instructions, not complex software.',
    primaryRoute: '/ai-image-editor',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast5: {
    id: 'ast5',
    src: `${base}/ast5.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Template discovery library with categories, credit estimates and a use-template action',
    caption: 'Start faster with ready-to-customize templates.',
    primaryRoute: '/templates',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast6: {
    id: 'ast6',
    src: `${base}/ast6.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Plan comparison table comparing Free, Creator, Pro, Agency and Enterprise tiers',
    caption: 'Pick the plan that matches the work.',
    primaryRoute: '/pricing',
    priority: false,
    theme: 'light',
    mobilePosition: 'bottom',
  },
  ast7: {
    id: 'ast7',
    src: `${base}/ast7.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Analytics dashboard showing campaign results, credit efficiency, downloads and team output',
    caption: 'Measure business impact with real platform data.',
    primaryRoute: '/solutions/agencies',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast8: {
    id: 'ast8',
    src: `${base}/ast8.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Integrations map connecting storage, ecommerce, social, publishing and notifications',
    caption: 'Connect your complete workflow.',
    primaryRoute: '/integrations',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast9: {
    id: 'ast9',
    src: `${base}/ast9.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Security control centre showing roles, permissions, audit logs and compliant storage',
    caption: 'Governance and security teams can trust.',
    primaryRoute: '/trust',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
  ast10: {
    id: 'ast10',
    src: `${base}/ast10.png`,
    width: ASSET_WIDTH,
    height: ASSET_HEIGHT,
    alt: 'Collaboration workspace showing comments, approvals, shared scenes and timeline editing',
    caption: 'Create, review and approve together.',
    primaryRoute: '/features/collaboration',
    priority: false,
    theme: 'dark',
    mobilePosition: 'bottom',
  },
} satisfies Record<MarketingAssetId, MarketingAssetRecord>;

export type MarketingAssetMap = typeof marketingAssets;

export function getMarketingAsset(id: MarketingAssetId): MarketingAssetRecord {
  return marketingAssets[id];
}
