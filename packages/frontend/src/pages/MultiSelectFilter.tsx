import { useId } from 'react';

interface MultiSelectFilterProps {
  label: string;
  options: readonly string[];
  /** Selected values. Empty means no restriction: every value is included. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  error?: string;
}

/**
 * Checklist for one dimension in the filter menu. Several values can be ticked at once; with none
 * ticked the page is not restricted by this filter. Every filter in the filter menu works this way.
 */
export function MultiSelectFilter({ label, options, value, onChange, disabled, error }: MultiSelectFilterProps) {
  const groupId = useId();
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);

  return (
    <fieldset disabled={disabled} aria-describedby={`${groupId}-hint`} className="min-w-0">
      <div className="flex items-center justify-between gap-200">
        <legend className="text-300 leading-300 font-bold text-muted-foreground">{label}</legend>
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
      <p id={`${groupId}-hint`} className="text-200 leading-200 text-muted-foreground">
        {value.length ? `${value.length} selected` : 'All, tick to limit'}
      </p>
      <ul className="mt-200 max-h-64 overflow-y-auto rounded-lg border border-input bg-card p-100">
        {options.map((option) => (
          <li key={option}>
            <label className="flex cursor-pointer items-center gap-200 rounded-md px-200 py-100 text-300 leading-300 hover:bg-hover">
              <input
                type="checkbox"
                checked={value.includes(option)}
                onChange={() => toggle(option)}
                className="h-4 w-4 shrink-0 accent-primary"
              />
              <span className="min-w-0 truncate">{option}</span>
            </label>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-100 text-200 leading-200 font-bold text-primary">
          {error}
        </p>
      )}
    </fieldset>
  );
}
