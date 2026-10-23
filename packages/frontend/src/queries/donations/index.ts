import singleByYearQuery from './single-donations-by-year.dax?raw';
import singleMonthlyQuery from './single-donations-monthly.dax?raw';
import agreementMonthlyQuery from './agreement-donations-monthly.dax?raw';
import agreementByYearQuery from './agreement-donations-by-year.dax?raw';
import { fundraisingConnection } from '../connection';

/** Single-donation revenue for the current and previous 12 months. Columns: Year, Month, value. */
export function singleDonationsMonthly() {
  return { connection: fundraisingConnection, query: singleMonthlyQuery };
}

/** Agreement-donation revenue for the current and previous 12 months. Columns: Year, Month, value. */
export function agreementDonationsMonthly() {
  return { connection: fundraisingConnection, query: agreementMonthlyQuery };
}

/** Revenue from single donations per year. */
export function singleDonationsByYear() {
  return { connection: fundraisingConnection, query: singleByYearQuery };
}

/** Revenue from agreement donations per year. */
export function agreementDonationsByYear() {
  return { connection: fundraisingConnection, query: agreementByYearQuery };
}
