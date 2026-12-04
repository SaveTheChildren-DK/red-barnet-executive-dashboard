import { createContext, useContext, type ReactNode } from 'react';

import { measureDescriptions } from '@/queries';

import { useRows, type Loaded, type Row } from './agreements/use-agreement-data';

const DescriptionsContext = createContext<Loaded<Map<string, string>> | null>(null);

const toMap = (rows: Row[]) => new Map(rows.map((r) => [String(r.Name), String(r.Description).trim()]));

/** Loads the model's measure descriptions once, for every info tip in the app. */
export function MeasureDescriptionsProvider({ children }: { children: ReactNode }) {
  const descriptions = useRows(measureDescriptions(), toMap);
  return <DescriptionsContext.Provider value={descriptions}>{children}</DescriptionsContext.Provider>;
}

interface MeasureInfoProps {
  /** The measures the visual shows, by their exact name in the model. */
  measures: readonly string[];
  /** How the app calculates the value from these measures, when it isn't one measure as it is. */
  calculation?: ReactNode;
}

/**
 * Info tip text for a visual based on model measures: each measure's own description from the
 * semantic model, under its name, so the app and the model always explain a number the same way.
 */
export function MeasureInfo({ measures, calculation }: MeasureInfoProps) {
  const descriptions = useContext(DescriptionsContext);

  const describe = (name: string) => {
    if (!descriptions || descriptions.error) return 'The description could not be loaded from the model.';
    if (!descriptions.data) return 'Loading the description from the model…';
    return descriptions.data.get(name) || 'The model has no description for this measure yet.';
  };

  return (
    <span className="flex flex-col gap-200">
      {calculation && <span>{calculation}</span>}
      {measures.map((name) => (
        <span key={name} className="flex flex-col gap-100-nudge">
          <span className="font-bold text-foreground">{name}</span>
          <span>{describe(name)}</span>
        </span>
      ))}
    </span>
  );
}
