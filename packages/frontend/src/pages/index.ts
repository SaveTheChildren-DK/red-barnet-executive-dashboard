import type { ComponentType } from 'react';

import { AgreementDonationsDashboard } from './agreements/AgreementDonationsDashboard';
import { DataVisualisationGuidelines } from './DataVisualisationGuidelines';
import { RegularDonorsTrend } from './RegularDonorsTrend';
import { AdHocDonorsTrend, SingleDonationsTrend } from './RevenueTrend';

/** Page content by slug; pages not listed here keep an empty canvas. */
export const pageContent: Record<string, ComponentType> = {
  'regular-donors': RegularDonorsTrend,
  'ad-hoc-donors': AdHocDonorsTrend,
  'single-donations': SingleDonationsTrend,
  'agreement-donations': AgreementDonationsDashboard,
  'data-visualisation-guidelines': DataVisualisationGuidelines,
};

/** Dashboards that lay out their own cards instead of sitting in the single canvas card. */
export const barePages = new Set(['agreement-donations']);
