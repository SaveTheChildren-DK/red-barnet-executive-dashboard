import type { LucideIcon } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

export interface Subsection<T extends string> {
  value: T;
  label: string;
  icon: LucideIcon;
}

/**
 * Second-level navigation inside a page, so each view keeps a small number of visuals.
 * Arrow keys move between tabs, as in a standard tab list.
 */
export function SubsectionTabs<T extends string>({
  label,
  idPrefix,
  options,
  value,
  onChange,
}: {
  label: string;
  idPrefix: string;
  options: readonly Subsection<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="flex items-center gap-100 border-b border-border">
      {options.map((o, i) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${idPrefix}-tab-${o.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'relative -mb-px flex items-center gap-200 border-b-2 px-300 py-200 text-300 leading-300 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              active
                ? 'border-primary font-black text-foreground'
                : 'border-transparent font-bold text-muted-foreground hover:border-border hover:text-foreground'
            )}
          >
            <Icon aria-hidden className={cn('icon-size-300', active ? 'text-primary' : '')} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
