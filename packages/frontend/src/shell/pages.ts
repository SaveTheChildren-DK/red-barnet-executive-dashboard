import {
  BarChart3,
  FileSignature,
  Gift,
  HandCoins,
  HeartHandshake,
  Palette,
  Receipt,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { brandGuidelinesViewers } from './access';

export interface DashboardPage {
  /** URL segment, used as `#/<slug>`. */
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Short label under the icon in the navigation rail. */
  railLabel?: string;
  /** When set, only these emails see the page and its navigation entry. */
  allowedEmails?: readonly string[];
  /** True once the page's data and visuals are validated and signed off. */
  verified?: boolean;
}

export interface NavCategory {
  id: string;
  title: string;
  icon: LucideIcon;
  pages: readonly DashboardPage[];
}

/** Add new executive dashboard categories and subpages here; the navigation and routing follow. */
export const navCategories: readonly NavCategory[] = [
  {
    id: 'donors',
    title: 'Donors',
    icon: Users,
    pages: [
      {
        slug: 'regular-donors',
        title: 'Regular donors',
        description: 'Monthly and recurring supporters.',
        icon: HeartHandshake,
      },
      {
        slug: 'ad-hoc-donors',
        title: 'Ad-hoc donors',
        description: 'One-off and occasional supporters.',
        icon: Gift,
      },
    ],
  },
  {
    id: 'donations',
    title: 'Donations',
    icon: HandCoins,
    pages: [
      {
        slug: 'single-donations',
        title: 'Single donations',
        description: 'One-time gifts across all channels.',
        icon: Receipt,
        verified: true,
      },
      {
        slug: 'agreement-donations',
        title: 'Agreement donations',
        description: 'Donations from recurring agreements.',
        icon: FileSignature,
      },
    ],
  },
];

export const dashboardPages: readonly DashboardPage[] = navCategories.flatMap((c) => c.pages);

export function findCategory(slug: string): NavCategory | undefined {
  return navCategories.find((c) => c.pages.some((p) => p.slug === slug));
}

/** Restricted pages, shown in their own navigation group. */
export const adminPages: readonly DashboardPage[] = [
  {
    slug: 'brand-guidelines',
    title: 'Brand guidelines',
    railLabel: 'Brand',
    description: 'Logos, colors and fonts used in this app.',
    icon: Palette,
    allowedEmails: brandGuidelinesViewers,
  },
  {
    slug: 'data-visualisation-guidelines',
    title: 'Data visualisation guidelines',
    railLabel: 'Visual',
    description: 'Rules for charts, numbers and labels.',
    icon: BarChart3,
    allowedEmails: brandGuidelinesViewers,
  },
];

export const defaultPage = dashboardPages[0];

export function findPage(slug: string): DashboardPage | undefined {
  return [...dashboardPages, ...adminPages].find((page) => page.slug === slug);
}
