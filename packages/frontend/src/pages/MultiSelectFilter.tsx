import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

interface MultiSelectFilterProps {
  label: string;
  options: readonly string[];
  /** Selected values. Empty means no restriction: every value is included. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  error?: string;
  /** Text shown when nothing is selected, for example "All channels". */
  allLabel?: string;
}

/**
 * Dropdown for one dimension in the filter menu. Click it to see the choices and tick as many as
 * needed; with none ticked the page is not restricted by this filter. Every filter in the filter
 * menu works this way.
 */
export function MultiSelectFilter({
  label,
  options,
  value,
  onChange,
  disabled,
  error,
  allLabel = 'All',
}: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const labelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);

  // Escape closes just the list, not the whole filter menu.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  const summary =
    value.length === 0 ? allLabel : value.length <= 2 ? value.join(', ') : `${value.length} selected`;

  return (
    <div ref={root} onKeyDown={onKeyDown} className="relative min-w-0">
      <div className="flex items-center justify-between gap-200">
        <span id={labelId} className="text-300 leading-300 font-bold text-muted-foreground">
          {label}
        </span>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded-md px-200 py-100 text-200 leading-200 font-bold text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            Clear
          </button>
        )}
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={labelId}
        onClick={() => setOpen((v) => !v)}
        className="mt-100 flex h-9 w-full items-center justify-between gap-200 rounded-lg border border-input bg-card px-200 text-left font-data text-300 leading-300 font-medium text-foreground transition-colors hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="min-w-0 truncate">{summary}</span>
        <ChevronDown aria-hidden className={cn('icon-size-300 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={labelId}
          className="absolute top-full right-0 left-0 z-40 mt-100 max-h-64 overflow-y-auto rounded-lg border border-input bg-popover p-100 shadow-lg"
        >
          {options.map((option) => {
            const checked = value.includes(option);
            return (
              <li key={option} role="option" aria-selected={checked}>
                <label className="flex cursor-pointer items-center gap-200 rounded-md px-200 py-100 text-300 leading-300 hover:bg-hover">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(option)}
                    className="h-4 w-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0 truncate">{option}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-100 text-200 leading-200 font-bold text-primary">
          {error}
        </p>
      )}
    </div>
  );
}
