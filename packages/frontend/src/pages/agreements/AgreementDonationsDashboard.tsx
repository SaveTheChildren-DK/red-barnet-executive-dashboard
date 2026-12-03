import { BarChart3, ChartPie, TrendingUp } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

import type { DateRange, Grain } from '@/queries';

import { LoadingVisual } from '../LoadingVisual';
import { SubsectionTabs, type Subsection } from '../SubsectionTabs';
import { DistributionTab } from './DistributionTab';
import { FilterBar } from './FilterBar';
import { OverviewTab } from './OverviewTab';
import { defaultRange, estimatePeriods, formatRange, grainLabels, maxPeriods } from './periods';
import type { TabProps } from './shared';
import { SelectionChip } from './ui';
import { UpgradesTab } from './UpgradesTab';
import { useBounds, useTotals, useTrend, type Bounds } from './use-agreement-data';

type Tab = 'overview' | 'upgrades' | 'distribution';

const tabs: readonly Subsection<Tab>[] = [
  { value: 'overview', label: 'Overview', icon: BarChart3 },
  { value: 'upgrades', label: 'Upgrades', icon: TrendingUp },
  { value: 'distribution', label: 'Distribution', icon: ChartPie },
];

/** Agreement donations dashboard: revenue by donor origin, upgrades, and the spread of monthly amounts. */
export function AgreementDonationsDashboard() {
  const bounds = useBounds();

  if (bounds.error) {
    return (
      <p role="alert" className="rounded-2xl border border-border bg-card p-500 text-300 font-bold text-primary">
        Could not load the agreement data: {bounds.error}
      </p>
    );
  }
  if (!bounds.data) {
    return (
      <div className="relative min-h-[480px] rounded-2xl border border-border bg-card">
        <LoadingVisual />
      </div>
    );
  }
  return <Dashboard bounds={bounds.data} />;
}

function Dashboard({ bounds }: { bounds: Bounds }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [grain, setGrain] = useState<Grain>('month');
  const [custom, setCustom] = useState<DateRange | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const range = custom ?? defaultRange(grain, bounds.today);
  const filterKey = `${grain}|${range.from}|${range.to}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setSelected(null);
  }

  const tooMany = estimatePeriods(grain, range) > maxPeriods;
  const trend = useTrend(grain, range, !tooMany);
  const totals = useTotals(range);
  const selectedPoint = selected ? trend.data?.find((p) => p.period.key === selected) : undefined;

  const props: TabProps = { grain, range, trend, totals, selected, onSelect: setSelected };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected) setSelected(null);
  };

  return (
    <div onKeyDown={onKeyDown} className="mt-500 space-y-500">
      <div className="flex flex-wrap items-end justify-between gap-x-600 gap-y-300">
        <FilterBar
          grain={grain}
          onGrainChange={setGrain}
          range={range}
          isCustom={custom !== null}
          onRangeChange={setCustom}
          min={bounds.first}
          max={bounds.today}
        />
        <SubsectionTabs label="Agreement donations views" idPrefix="agreements" options={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="flex min-h-7 flex-wrap items-center gap-200 text-300 leading-300 font-medium text-muted-foreground">
        <span>
          Showing <strong className="font-bold text-foreground">{formatRange(range)}</strong> by{' '}
          {grainLabels[grain].toLowerCase()}
        </span>
        {selectedPoint && (
          <>
            <span aria-hidden>·</span>
            <span className="font-bold">Filtered to</span>
            <SelectionChip label={selectedPoint.period.long} onClear={() => setSelected(null)} />
          </>
        )}
      </div>

      <div id="agreements-panel" role="tabpanel" aria-labelledby={`agreements-tab-${tab}`}>
        {tooMany ? (
          <p role="alert" className="rounded-2xl border border-border bg-card p-500 text-300 leading-300 font-bold">
            This range has more than {maxPeriods} {grainLabels[grain].toLowerCase()}s. Pick a shorter date range or a
            coarser view.
          </p>
        ) : tab === 'overview' ? (
          <OverviewTab {...props} />
        ) : tab === 'upgrades' ? (
          <UpgradesTab {...props} />
        ) : (
          <DistributionTab {...props} />
        )}
      </div>
    </div>
  );
}
