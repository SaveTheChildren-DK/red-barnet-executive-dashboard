import type { ComponentType } from 'react';

import { RegularDonorsTrend } from './RegularDonorsTrend';
import { AgreementDonationsTrend, SingleDonationsTrend } from './RevenueTrend';

/** Page content by slug; pages not listed here keep an empty canvas. */
export const pageContent: Record<string, ComponentType> = {
  'regular-donors': RegularDonorsTrend,
  'single-donations': SingleDonationsTrend,
  'agreement-donations': AgreementDonationsTrend,
};
