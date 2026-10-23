import kpisQuery from './regular-donors-kpis.dax?raw';
import byYearQuery from './regular-donors-by-year.dax?raw';
import adHocByYearQuery from './ad-hoc-donors-by-year.dax?raw';
import { fundraisingConnection } from '../connection';

/** Current-year regular donor figures (one row). */
export function regularDonorsKpis() {
  return { connection: fundraisingConnection, query: kpisQuery };
}

/** Regular donors, new, base and active agreements per year. */
export function regularDonorsByYear() {
  return { connection: fundraisingConnection, query: byYearQuery };
}

/** Ad-hoc donors per year. */
export function adHocDonorsByYear() {
  return { connection: fundraisingConnection, query: adHocByYearQuery };
}
