import { BarChart3, ChartPie, TrendingUp } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

import { useSessionState } from '@/hooks/use-session-state';
import type { Grain } from '@/queries';

import { FilterActions } from '../FilterActions';
import { DashboardSkeleton } from '../LoadingVisual';
import { SubsectionTabs, type Subsection } from '../SubsectionTabs';
import { DistributionTab } from './DistributionTab';
import { FilterBar } from './FilterBar';
import { OverviewTab } from './OverviewTab';
import { defaultRange, formatRange, grainLabels, ytdRange } from './periods';
import type { TabProps } from './shared';
import { SelectionChip } from './ui';
import { UpgradesTab } from './UpgradesTab';
import { useBounds, useTotals, useTrend, type Bounds } from './use-agreement-data';

type Tab = 'overview' | 'upgrades' | 'distribution';

/** Agreements are mostly paid on the same day each month, so finer grains only show spikes. */
const grains: readonly Grain[] = ['year', 'month'];
const defaultGrain: Grain = 'month';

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
  if (!bounds.data) return <DashboardSkeleton />;
  return <Dashboard bounds={bounds.data} />;
}

function Dashboard({ bounds }: { bounds: Bounds }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [grain, setGrain, resetGrain] = useSessionState<Grain>('rbd.agreement-donations.grain', defaultGrain);
  const [selected, setSelected] = useState<string | null>(null);
  const reset = () => {
    resetGrain();
    setSelected(null);
  };

  const range = defaultRange(grain, bounds.today);
  const kpiRange = ytdRange(bounds.today);
  const [lastGrain, setLastGrain] = useState(grain);
  if (grain !== lastGrain) {
    setLastGrain(grain);
    setSelected(null);
  }

  const trend = useTrend(grain, range);
  const totals = useTotals(kpiRange);
  const selectedPoint = selected ? trend.data?.find((p) => p.period.key === selected) : undefined;

  const props: TabProps = { grain, range, kpiRange, trend, totals, selected, onSelect: setSelected };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected) setSelected(null);
  };

  return (
    <div onKeyDown={onKeyDown} className="mt-500 space-y-500">
      <SubsectionTabs label="Agreement donations views" idPrefix="agreements" options={tabs} value={tab} onChange={setTab} />

      <div className="space-y-300">
        <FilterBar grains={grains} grain={grain} onGrainChange={setGrain} range={range} idPrefix="agreement">
          <FilterActions
            canReset={grain !== defaultGrain || selected !== null}
            onReset={reset}
            defaultInfo={
              <p>
                All agreement donations, with no fund or other filters. The view shows the last months by month and
                year-to-date totals. Reset filters returns to this view.
              </p>
            }
          />
        </FilterBar>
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
      </div>

      <div id="agreements-panel" role="tabpanel" aria-labelledby={`agreements-tab-${tab}`}>
        {tab === 'overview' ? (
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
