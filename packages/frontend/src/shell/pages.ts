import { Gift, HandCoins, HeartHandshake, Palette, type LucideIcon } from 'lucide-react';

import { brandGuidelinesViewers } from './access';

export interface DashboardPage {
  /** URL segment, used as `#/<slug>`. */
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** When set, only these emails see the page and its navigation entry. */
  allowedEmails?: readonly string[];
}

/** Add new executive dashboard topics here; the navigation and routing follow. */
export const dashboardPages: readonly DashboardPage[] = [
  {
    slug: 'regular-donors',
    title: 'Regular donors',
    description: 'Monthly and recurring supporters.',
    icon: HeartHandshake,
  },
  {
    slug: 'donations',
    title: 'Donations',
    description: 'Giving across all channels.',
    icon: HandCoins,
  },
  {
    slug: 'ad-hoc-donors',
    title: 'Ad-hoc donors',
    description: 'One-off and occasional supporters.',
    icon: Gift,
  },
];

/** Restricted pages, shown in their own navigation group. */
export const adminPages: readonly DashboardPage[] = [
  {
    slug: 'brand-guidelines',
    title: 'Brand guidelines',
    description: 'Logos, colors and fonts used in this app.',
    icon: Palette,
    allowedEmails: brandGuidelinesViewers,
  },
];

export const defaultPage = dashboardPages[0];

export function findPage(slug: string): DashboardPage | undefined {
  return [...dashboardPages, ...adminPages].find((page) => page.slug === slug);
}
