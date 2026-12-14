import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PagePopoverProps {
  label: string;
  icon: LucideIcon;
  /** Small count shown on the button, for example the number of active filters. */
  badge?: number;
  /** Panel width class. */
  widthClass?: string;
  children: ReactNode;
}

export const iconButtonClass =
  'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-nav transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card';

/** Icon button that opens a small panel below it; closes on outside click or Escape. */
export function PagePopover({ label, icon: Icon, badge, widthClass = 'w-80', children }: PagePopoverProps) {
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
