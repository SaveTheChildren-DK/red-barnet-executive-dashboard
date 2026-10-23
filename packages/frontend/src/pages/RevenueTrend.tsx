import { useSemanticModelQuery } from '@/hooks/use-semantic-model-query';
import { adHocDonorsMonthly, agreementDonationsMonthly, singleDonationsMonthly } from '@/queries';

import { formatCompact } from './format';
import { LoadingVisual } from './LoadingVisual';
import { MonthlyBarChart, type RevenuePoint } from './MonthlyBarChart';

interface RevenueTrendProps {
  title: string;
  description: string;
  /** Series name used for the accessible label. */
  label: string;
  query: { connection: string; query: string };
  /** Text identifying the measure column in the result. */
  valueName?: string;
  formatLabel?: (value: number) => string;
}

function RevenueTrend({
  title,
  description,
  label,
  query,
  valueName = 'Revenue',
  formatLabel,
}: RevenueTrendProps) {
  const { data, isLoading, error } = useSemanticModelQuery(query);

  let points: RevenuePoint[] | undefined;
  let failure: string | undefined;

  if (error) failure = error.message;
  else if (data?.status === 'error') failure = data.error.message ?? 'The query failed.';
  else if (data?.status === 'success') {
    const names = data.table.columns.map((c) => c.name);
    const yearIdx = names.findIndex((n) => n.endsWith('[Year]'));
    const monthIdx = names.findIndex((n) => n.endsWith('[Month]'));
    const valueIdx = names.findIndex((n) => n.includes(valueName));
    if (yearIdx < 0 || monthIdx < 0 || valueIdx < 0) {
      failure = 'The model returned an unexpected set of columns.';
    } else {
      points = data.table.rows
        .filter((row) => {
          const year = Number(row[yearIdx]);
          const month = Number(row[monthIdx]);
          return row[yearIdx] != null && row[monthIdx] != null && year > 0 && month >= 1 && month <= 12;
        })
        .map((row) => {
          const year = Number(row[yearIdx]);
          const month = Number(row[monthIdx]);
          return {
            date: `${year}-${String(month).padStart(2, '0')}-01`,
            year,
            month,
            value: Number(row[valueIdx] ?? 0),
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  return (
    <section aria-label={title}>
      <h2 className="font-heading text-500 leading-500 font-semibold tracking-wide uppercase">
        {title}
      </h2>
      <p className="mt-100 text-300 leading-300 font-medium text-muted-foreground">{description}</p>

      <div className="relative mt-500 min-h-[380px]">
        {!failure && !points && (isLoading || !data) && <LoadingVisual />}
        {failure && (
          <p role="alert" className="text-300 font-bold text-primary">
            Could not load the data: {failure}
          </p>
        )}
        {points && <MonthlyBarChart points={points} label={label} formatLabel={formatLabel} />}
      </div>
    </section>
  );
}

export function SingleDonationsTrend() {
  return (
    <RevenueTrend
      title="Single donation revenue"
      description="Revenue from single donations per month over the past year."
      label="Single donation revenue"
      query={singleDonationsMonthly()}
    />
  );
}

export function AdHocDonorsTrend() {
  return (
    <RevenueTrend
      title="Ad-hoc donors"
      description="Ad-hoc donors per month over the past year."
      label="Ad-hoc donors"
      query={adHocDonorsMonthly()}
      valueName="Ad-Hoc Donors"
      formatLabel={formatCompact}
    />
  );
}

export function AgreementDonationsTrend() {
  return (
    <RevenueTrend
      title="Agreement donation revenue"
      description="Revenue from agreement donations per month over the past year."
      label="Agreement donation revenue"
      query={agreementDonationsMonthly()}
    />
  );
}
