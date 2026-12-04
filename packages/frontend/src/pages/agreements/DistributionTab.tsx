import { useMemo, useState } from 'react';

import { formatKronerDecimal, formatNumber, formatPercent } from '../format';
import { AmountBarChart, ParetoChart } from './AmountCharts';
import { amountKey, paretoStats, topAmounts, type AmountBar } from './amounts';
import { formatDate, formatRange } from './periods';
import { PeriodBarChart } from './PeriodBarChart';
import type { TabProps } from './shared';
import { DashboardCard, KpiCard, SelectionChip } from './ui';
import { useActiveByAmount, useNewByAmount, useNewTrendForAmount } from './use-agreement-data';

/** How agreements are spread over monthly amounts: Pareto of the active book and new agreements per amount. */
export function DistributionTab({ grain, range, kpiRange, trend, totals, selected, onSelect }: TabProps) {
  const [amount, setAmount] = useState<{ key: string; amount: number; label: string } | null>(null);

  const points = trend.data ?? [];
  const periods = points.map((p) => p.period);
  const selectedPoint = selected ? points.find((p) => p.period.key === selected) : undefined;
  const snapshot = selectedPoint ? selectedPoint.period.end : range.to;
  const periodRange = selectedPoint ? { from: selectedPoint.period.start, to: selectedPoint.period.end } : null;

  const active = useActiveByAmount(snapshot);
  const newInRange = useNewByAmount(range);
  const newInPeriod = useNewByAmount(periodRange);
  const newForAmount = useNewTrendForAmount(grain, range, amount?.amount ?? null);

  const pareto = useMemo(() => (active.data ? topAmounts(active.data, 12, (r) => r.amount * r.count) : []), [active.data]);
  const stats = useMemo(() => (active.data ? paretoStats(active.data) : undefined), [active.data]);
  const newBars = useMemo(
    () =>
      newInRange.data
        ? topAmounts(newInRange.data, 10, (r) => r.count).sort(
            (a, b) => (a.amount ?? Infinity) - (b.amount ?? Infinity)
          )
        : [],
    [newInRange.data]
  );
  const newTotal = newBars.reduce((s, b) => s + b.count, 0);
  const mostCommon = newBars.reduce<AmountBar | undefined>(
    (best, b) => (b.amount !== null && (!best || b.count > best.count) ? b : best),
    undefined
  );

  /** The selected period's new agreements, bucketed like the bars so "Other" lines up. */
  const hasPeriod = periodRange !== null;
  const periodHighlight = useMemo(() => {
    if (!hasPeriod || !newInPeriod.data) return null;
    const keys = new Set(newBars.map((b) => b.key));
    const map = new Map<string, number>();
    for (const r of newInPeriod.data) {
      const k = amountKey(r.amount);
      const bucket = keys.has(k) ? k : 'other';
      map.set(bucket, (map.get(bucket) ?? 0) + r.count);
    }
    return map;
  }, [hasPeriod, newInPeriod.data, newBars]);

  const pickAmount = (bar: AmountBar | null) =>
    setAmount(bar && bar.amount !== null ? { key: bar.key, amount: bar.amount, label: bar.label } : null);

  const newCount = selectedPoint ? selectedPoint.newAgreements : totals.data?.current?.newAgreements;
  const scope = selectedPoint ? selectedPoint.period.long : formatRange(kpiRange);

  return (
    <div className="space-y-500">
      {amount && (
        <div className="flex items-center gap-200">
          <span className="text-300 leading-300 font-bold text-muted-foreground">Amount</span>
          <SelectionChip label={`${amount.label} per month`} onClear={() => setAmount(null)} />
        </div>
      )}

      <div className="grid gap-400 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          id="kpi-active"
          label="Active agreements"
          value={stats && formatNumber(stats.agreements)}
          loading={!stats && !active.error}
          info="Agreements that were active and had a paid gift on the snapshot date."
          detail={`On ${formatDate(snapshot)}`}
        />
        <KpiCard
          id="kpi-average-amount"
          label="Average monthly amount"
          value={stats && formatKronerDecimal(stats.average)}
          loading={!stats && !active.error}
          info="The monthly value of all active agreements divided by how many there are."
          detail={`Across active agreements on ${formatDate(snapshot)}`}
        />
        <KpiCard
          id="kpi-new-agreements"
          label="New agreements"
          value={newCount === undefined ? undefined : formatNumber(newCount)}
          loading={newCount === undefined && !totals.error && !trend.error}
          info="First agreements (Journey: First agreement) that started in the period. Upgrades, win-backs and reactivations are not counted."
          detail={scope}
        />
        <KpiCard
          id="kpi-common-amount"
          label="Most common new amount"
          value={mostCommon && `${mostCommon.label}`}
          loading={!newInRange.data && !newInRange.error}
          info="The monthly amount chosen most often by new agreements in the date range."
          detail={mostCommon && `${formatPercent(newTotal ? (mostCommon.count / newTotal) * 100 : 0)} of new agreements`}
        />
      </div>

      <DashboardCard
        id="pareto-chart"
        title="Pareto of monthly donation value"
        subtitle={`Active agreements on ${formatDate(snapshot)}. Bars show each amount’s share of the total monthly value; the line adds them up.`}
        info="Each bar is a monthly amount, sorted by how much of the total monthly value it brings in. The red line is the running total, with the 80 % line for reference. Select a period in another chart to see the snapshot at the end of that period."
        loading={!active.data && !active.error}
        refreshing={active.isLoading && !!active.data}
        error={active.error}
        minHeight={340}
        footer={
          stats && (
            <span className="font-data">
              The top 20 % of agreements by amount bring in{' '}
              <strong className="text-foreground">{formatPercent(stats.top20Share)}</strong> of the monthly value;
              80 % of the value comes from <strong className="text-foreground">{formatPercent(stats.agreementsFor80)}</strong> of
              agreements.
            </span>
          )
        }
      >
        <ParetoChart bars={pareto} selected={amount?.key ?? null} onSelect={pickAmount} />
      </DashboardCard>

      <div className="grid gap-500 xl:grid-cols-2">
        <DashboardCard
          id="new-by-amount-chart"
          title="New agreements per amount"
          subtitle={
            selectedPoint
              ? `Solid: ${selectedPoint.period.long}. Faded: the whole date range.`
              : 'The 10 most chosen monthly amounts. Click an amount to see when those agreements started.'
          }
          info="New first agreements that started in the date range, counted by the monthly amount the donor chose."
          loading={!newInRange.data && !newInRange.error}
          refreshing={(newInRange.isLoading && !!newInRange.data) || (!!periodRange && newInPeriod.isLoading)}
          error={newInRange.error ?? newInPeriod.error}
          minHeight={300}
        >
          <AmountBarChart
            bars={newBars}
            highlight={periodHighlight}
            highlightLabel={selectedPoint?.period.long}
            selected={amount?.key ?? null}
            onSelect={pickAmount}
          />
        </DashboardCard>

        <DashboardCard
          id="new-per-period-chart"
          title="New agreements over time"
          subtitle={
            amount
              ? `Solid: agreements at ${amount.label} per month. Faded: all new agreements.`
              : 'Click a bar to see that period’s amounts.'
          }
          info="New first agreements per period. Agreements are mostly registered on the first day of the month, so the week and day views show spikes."
          loading={!trend.data && !trend.error}
          refreshing={(trend.isLoading && !!trend.data) || (!!amount && newForAmount.isLoading)}
          error={trend.error ?? newForAmount.error}
          minHeight={300}
        >
          <PeriodBarChart
            label="New agreements per period."
            periods={periods}
            series={[
              {
                key: 'new',
                label: 'New agreements',
                fill: 'fill-chart-base',
                swatch: 'bg-chart-base',
                values: points.map((p) => p.newAgreements),
              },
            ]}
            highlight={amount ? (newForAmount.data ?? null) : null}
            highlightLabel={amount ? `At ${amount.label}` : undefined}
            selected={selected}
            onSelect={onSelect}
            formatValue={formatNumber}
            height={300}
          />
        </DashboardCard>
      </div>
    </div>
  );
}
