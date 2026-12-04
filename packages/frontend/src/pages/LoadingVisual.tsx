const barHeights = [38, 52, 44, 66, 58, 74, 62, 84, 70, 92, 80, 96];

/** Spinner centred over a chart's area while its data loads. Page loads use DashboardSkeleton. */
export function LoadingVisual() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 flex flex-col items-center justify-center gap-300"
    >
      <span
        aria-hidden
        className="h-8 w-8 animate-spin rounded-full border-[3px] border-muted border-t-primary motion-reduce:animate-none"
      />
      <span className="font-data text-200 leading-200 font-medium text-muted-foreground">Loading</span>
    </div>
  );
}

/** Placeholder for a whole dashboard page: controls, KPI cards and a chart, in the final layout. */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-500">
      <span className="sr-only">Loading the dashboard</span>
      <div aria-hidden className="flex flex-wrap items-center gap-300">
        <span className="skeleton h-9 w-56 rounded-lg" />
        <span className="skeleton h-9 w-40 rounded-lg" />
      </div>
      <div aria-hidden className="grid gap-400 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-500">
            <span className="skeleton block h-3 w-1/2 rounded-md" />
            <span className="skeleton mt-400 block h-9 w-2/3 rounded-md" />
            <span className="skeleton mt-300 block h-3 w-1/3 rounded-md" />
          </div>
        ))}
      </div>
      <div aria-hidden className="rounded-2xl border border-border bg-card p-500">
        <span className="skeleton block h-4 w-48 rounded-md" />
        <span className="skeleton mt-200 block h-3 w-72 max-w-full rounded-md" />
        <div className="relative mt-400 h-[300px]">
          <div className="absolute inset-0 flex items-end gap-200">
            {barHeights.map((height, i) => (
              <span
                key={i}
                className="skeleton min-w-0 flex-1 rounded-t-md"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
