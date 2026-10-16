import { Gift, HandCoins, HeartHandshake, type LucideIcon } from 'lucide-react';

export interface DashboardPage {
  /** URL segment, used as `#/<slug>`. */
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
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

export const defaultPage = dashboardPages[0];

export function findPage(slug: string): DashboardPage | undefined {
  return dashboardPages.find((page) => page.slug === slug);
}
