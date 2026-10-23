import type { ComponentType } from 'react';

import { DataVisualisationGuidelines } from './DataVisualisationGuidelines';
import { RegularDonorsTrend } from './RegularDonorsTrend';
import { AdHocDonorsTrend, AgreementDonationsTrend, SingleDonationsTrend } from './RevenueTrend';

/** Page content by slug; pages not listed here keep an empty canvas. */
export const pageContent: Record<string, ComponentType> = {
  'regular-donors': RegularDonorsTrend,
  'ad-hoc-donors': AdHocDonorsTrend,
  'single-donations': SingleDonationsTrend,
  'agreement-donations': AgreementDonationsTrend,
  'data-visualisation-guidelines': DataVisualisationGuidelines,
};
