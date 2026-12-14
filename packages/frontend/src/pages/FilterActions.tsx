import { Info, RotateCcw, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

const iconButtonClass =
  'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-nav transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card';

interface PagePopoverProps {
  label: string;
  icon: LucideIcon;
  /** Small count shown on the button, for example the number of active filters. */
  badge?: number;
  widthClass?: string;
  children: ReactNode;
}

/** Icon button that opens a small panel below it; closes on outside click or Escape. */
function PagePopover({ label, icon: Icon, badge, widthClass = 'w-80', children }: PagePopoverProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={cn(iconButtonClass, open && 'bg-hover')}
      >
        <Icon aria-hidden className="icon-size-300" />
        {badge ? (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-100 font-data text-200 leading-200 font-bold text-primary-foreground"
          >
            {badge}
          </span>
        ) : null}
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className={cn(
            'absolute top-full right-0 z-30 mt-100 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-400 text-popover-foreground shadow-lg',
            widthClass,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

interface FilterActionsProps {
  /** Filter controls for the menu. Leave out when the page has no filters yet. */
  filters?: ReactNode;
  /** Number of filters that differ from the default; shown as a badge on the filter button. */
  activeCount?: number;
  /** Whether anything differs from the default view. Reset is disabled otherwise. */
  canReset: boolean;
  onReset: () => void;
  /** Explanation of the page's default view: what it includes and any built-in filters. */
  defaultInfo: ReactNode;
}

/**
 * The page's three filter buttons: filter menu, reset to the default view, and info about the
 * default view. Every dashboard page shows them in its filter row, below any subsection tabs.
 */
export function FilterActions({ filters, activeCount = 0, canReset, onReset, defaultInfo }: FilterActionsProps) {
  return (
    <div role="toolbar" aria-label="Page filters" className="flex items-center gap-200 lg:ml-auto">
      <PagePopover label="Filter this page" icon={SlidersHorizontal} badge={activeCount}>
        <h3 className="font-heading text-300 leading-300 font-semibold tracking-wide uppercase">Filters</h3>
        <div className="mt-300">
          {filters ?? (
            <p className="text-300 leading-300 text-muted-foreground">There are no extra filters on this page yet.</p>
          )}
        </div>
      </PagePopover>
      <button
        type="button"
        aria-label="Reset filters to the default view"
        title="Reset filters to the default view"
        onClick={onReset}
        disabled={!canReset}
        className={iconButtonClass}
      >
        <RotateCcw aria-hidden className="icon-size-300" />
      </button>
      <PagePopover label="About the default view" icon={Info} widthClass="w-96">
        <h3 className="font-heading text-300 leading-300 font-semibold tracking-wide uppercase">Default view</h3>
        <div className="mt-200 text-300 leading-300 text-muted-foreground">{defaultInfo}</div>
      </PagePopover>
    </div>
  );
}
