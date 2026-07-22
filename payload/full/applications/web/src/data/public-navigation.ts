export interface PublicNavigationItem {
  label: string;
  href: string;
}

export const publicNavigation = [
  { label: 'Product', href: '/features' },
  { label: 'Solutions', href: '/solutions' },
  { label: 'Models', href: '/models' },
  { label: 'Templates', href: '/templates' },
  { label: 'Tools', href: '/tools' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Resources', href: '/resources' },
] as const;
