import { formatKroner, formatKronerDecimal, formatKronerPrecise, formatNumber, formatPercent } from '../format';
import { MeasureInfo } from '../MeasureInfo';
import { formatRange } from './periods';
import { PeriodBarChart } from './PeriodBarChart';
import { PeriodLineChart } from './PeriodLineChart';
import { kpiContext, type TabProps } from './shared';
import { DashboardCard, DeltaBadge, KpiCard, Legend } from './ui';
import { averageUpgrade, upgradeShare } from './use-agreement-data';

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);
const points1 = (diff: number) => `${new Intl.NumberFormat('da-DK', { maximumFractionDigits: 1 }).format(diff)} pp`;

const averageInfo =
  'How much an upgrade adds to an agreement’s monthly amount on average: the total monthly increase from upgrade events divided by the number of upgrades.';
const shareInfo = (
  <MeasureInfo
    measures={['Numer of upgraded Regular Donors (individuals)', 'Regular Donors (Base)']}
    calculation="Upgraded donors from the base ÷ base donors, as agreed, because the model’s “Upgrades (% of Base)” measure currently returns negative values. Only upgraded donors whose agreement started before 1 January count."
  />
);
const fullMeasure = 'Revenue Upgrades (Full Amount)';
const extraMeasure = 'Revenue Upgrades (Only Upgraded Amount)';

/** Revenue and behaviour of upgraded agreements. */
export function UpgradesTab(props: TabProps) {
  const { trend, totals, selected, onSelect, kpiRange } = props;
  const kpi = kpiContext(props, formatRange(kpiRange));
  const m = kpi.current;
  const prev = kpi.previous;
  const points = trend.data ?? [];
  const periods = points.map((p) => p.period);
  const loading = !trend.data && !trend.error;
  const refreshing = trend.isLoading && !!trend.data;

  return (
    <div className="space-y-500">
      <div className="grid gap-400 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          id="kpi-upgrade-full"
          label="Revenue from upgraded agreements"
          swatch="bg-chart-base"
          value={m && formatKroner(m.upgradeFull)}
          loading={kpi.loading}
          info={<MeasureInfo measures={[fullMeasure]} />}
          detail={m && `${formatPercent(share(m.upgradeFull, m.revenue))} of agreement revenue`}
          delta={m && <DeltaBadge current={m.upgradeFull} previous={prev?.upgradeFull} label={kpi.compareLabel} />}
        />
        <KpiCard
          id="kpi-upgrade-extra"
          label="Extra revenue from upgrades"
          swatch="bg-chart-emphasis"
          value={m && formatKroner(m.upgradeIncremental)}
          loading={kpi.loading}
          info={<MeasureInfo measures={[extraMeasure]} />}
          detail={m && `${formatPercent(share(m.upgradeIncremental, m.upgradeFull))} of upgraded agreements’ revenue`}
          delta={
            m && <DeltaBadge current={m.upgradeIncremental} previous={prev?.upgradeIncremental} label={kpi.compareLabel} />
          }
        />
        <KpiCard
          id="kpi-upgrade-average"
          label="Average increase per upgrade"
          value={m && (m.upgrades ? `${formatKronerDecimal(averageUpgrade(m))}/mo.` : '–')}
          loading={kpi.loading}
          info={averageInfo}
          detail={m && `${formatNumber(m.upgrades)} upgrades`}
          delta={
            m &&
            m.upgrades > 0 && (
              <DeltaBadge
                current={averageUpgrade(m)}
                previous={prev && prev.upgrades ? averageUpgrade(prev) : undefined}
                label={kpi.compareLabel}
              />
            )
          }
        />
        <KpiCard
          id="kpi-upgrade-share"
          label="Base that upgraded"
          value={m && formatPercent(upgradeShare(m))}
          loading={kpi.loading}
          info={shareInfo}
          detail={m && `${formatNumber(m.upgraded)} of ${formatNumber(m.baseDonors)} base donors`}
          delta={
            m && (
              <DeltaBadge
                current={upgradeShare(m)}
                previous={prev ? upgradeShare(prev) : undefined}
                label={kpi.compareLabel}
                absolute={points1}
              />
            )
          }
        />
      </div>
      {totals.error && (
        <p role="alert" className="text-300 leading-300 font-bold text-primary">
          Could not load the totals: {totals.error}
        </p>
      )}

      <DashboardCard
        id="upgrade-revenue-chart"
        title="Revenue from upgraded agreements"
        subtitle="The whole bar is revenue from upgraded agreements; red is the extra amount the upgrades added."
        info={
          <MeasureInfo
            measures={[fullMeasure, extraMeasure]}
            calculation="The whole bar is the full amount; red is the upgraded amount, and grey what the donors gave before."
          />
        }
        actions={
          <Legend
            items={[
              { key: 'extra', label: 'Extra from upgrades', swatch: 'bg-chart-emphasis' },
              { key: 'before', label: 'Amount before upgrade', swatch: 'bg-chart-base' },
            ]}
          />
        }
        loading={loading}
        refreshing={refreshing}
        error={trend.error}
        minHeight={320}
      >
        <PeriodBarChart
          label="Revenue from upgraded agreements per period, with the extra amount from upgrades."
          periods={periods}
          series={[
            {
              key: 'extra',
              label: 'Extra from upgrades',
              fill: 'fill-chart-emphasis',
              swatch: 'bg-chart-emphasis',
              values: points.map((p) => p.upgradeIncremental),
            },
            {
              key: 'before',
              label: 'Amount before upgrade',
              fill: 'fill-chart-base',
              swatch: 'bg-chart-base',
              values: points.map((p) => Math.max(p.upgradeFull - p.upgradeIncremental, 0)),
            },
          ]}
          selected={selected}
          onSelect={onSelect}
          formatValue={formatKronerPrecise}
          height={320}
        />
      </DashboardCard>

      <div className="grid gap-500 xl:grid-cols-2">
        <DashboardCard
          id="upgrade-average-chart"
          title="Average increase per upgrade"
          subtitle="Kroner added to the monthly amount per upgrade."
          info={averageInfo}
          loading={loading}
          refreshing={refreshing}
          error={trend.error}
          minHeight={260}
        >
          <PeriodLineChart
            label="Average monthly increase per upgrade, per period."
            periods={periods}
            values={points.map((p) => (p.upgrades ? averageUpgrade(p) : null))}
            seriesLabel="Average increase"
            selected={selected}
            onSelect={onSelect}
            formatValue={(v) => `${formatKronerDecimal(v)}/mo.`}
            formatAxis={(v) => `${formatNumber(Math.round(v))} kr.`}
            tooltipRows={(i) => [
              { label: 'Upgrades', value: formatNumber(points[i].upgrades) },
              { label: 'Total monthly increase', value: formatKronerPrecise(points[i].upgradeMrr) },
            ]}
          />
        </DashboardCard>
        <DashboardCard
          id="upgrade-share-chart"
          title="Base that upgraded"
          subtitle="Upgraded regular donors as a share of the base."
          info={shareInfo}
          loading={loading}
          refreshing={refreshing}
          error={trend.error}
          minHeight={260}
        >
          <PeriodLineChart
            label="Share of the base that upgraded, per period."
            periods={periods}
            values={points.map((p) => (p.baseDonors ? upgradeShare(p) : null))}
            seriesLabel="Base that upgraded"
            selected={selected}
            onSelect={onSelect}
            formatValue={formatPercent}
            formatAxis={(v) => formatPercent(v).replace(',0 %', ' %')}
            tooltipRows={(i) => [
              { label: 'Upgraded donors', value: formatNumber(points[i].upgraded) },
              { label: 'Base donors', value: formatNumber(points[i].baseDonors) },
            ]}
          />
        </DashboardCard>
      </div>
    </div>
  );
}
