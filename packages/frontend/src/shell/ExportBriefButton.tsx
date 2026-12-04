import { Download, LoaderCircle } from 'lucide-react';
import { useState, type RefObject } from 'react';

import { useTheme } from '@/hooks/theme.context';

interface ExportBriefButtonProps {
  /** The page content to put in the brief. */
  target: RefObject<HTMLElement | null>;
  /** Section and page name for the brief's header and file name. */
  title: string;
}

/** Downloads a one-page PDF brief of the current page with its filters and selections. */
export function ExportBriefButton({ target, title }: ExportBriefButtonProps) {
  const { isDark } = useTheme();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = async () => {
    const element = target.current;
    if (!element || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const { downloadBrief } = await import('@/lib/export-brief');
      await downloadBrief({
        element,
        title,
        appName: 'Executive Dashboard',
        sourceName: 'Fundraising semantic model',
        isDark,
      });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ml-auto flex items-center gap-300">
      {failed && (
        <span role="alert" className="text-200 leading-200 font-medium text-primary">
          The brief could not be created. Try again.
        </span>
      )}
      <button
        type="button"
        onClick={run}
        disabled={busy}
        aria-busy={busy || undefined}
        className="inline-flex h-9 shrink-0 items-center gap-200 rounded-lg border border-border bg-card px-300 text-300 leading-300 font-medium text-nav transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-70"
      >
        {busy ? (
          <LoaderCircle aria-hidden className="icon-size-200 animate-spin" />
        ) : (
          <Download aria-hidden className="icon-size-200" />
        )}
        {busy ? 'Creating…' : 'Export brief'}
      </button>
    </div>
  );
}
