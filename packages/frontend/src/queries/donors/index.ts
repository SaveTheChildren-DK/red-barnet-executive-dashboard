import kpisQuery from './regular-donors-kpis.dax?raw';
import byYearQuery from './regular-donors-by-year.dax?raw';
import adHocByYearQuery from './ad-hoc-donors-by-year.dax?raw';
import adHocMonthlyQuery from './ad-hoc-donors-monthly.dax?raw';
import trendQuery from './regular-donors-trend.dax?raw';
import { fundraisingConnection } from '../connection';

/** Current-year regular donor figures (one row). */
export function regularDonorsKpis() {
  return { connection: fundraisingConnection, query: kpisQuery };
}

/** Regular donors, new, base and active agreements per year. */
export function regularDonorsByYear() {
  return { connection: fundraisingConnection, query: byYearQuery };
}

/**
 * Regular donors (the model's "Regular Donors" measure) per month for the current
 * month and the `monthsBack` months before it. Columns: Year, Month, MonthShortName, value.
 */
export function regularDonorsTrend(monthsBack: number) {
  const months = Math.max(0, Math.floor(monthsBack));
  return {
    connection: fundraisingConnection,
    query: trendQuery.replaceAll('__MONTHS_BACK__', String(months)),
  };
}

/** Ad-hoc donors per year. */
export function adHocDonorsByYear() {
  return { connection: fundraisingConnection, query: adHocByYearQuery };
}

/** Ad-hoc donors for the current and previous 12 months. Columns: Year, Month, value. */
export function adHocDonorsMonthly() {
  return { connection: fundraisingConnection, query: adHocMonthlyQuery };
}
