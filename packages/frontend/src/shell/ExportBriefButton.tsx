import { Download, LoaderCircle, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useState, type RefObject } from 'react';

import { useTheme } from '@/hooks/theme.context';

// Set to false to enable the PDF download again.
const UNDER_CONSTRUCTION = true;

interface ExportBriefButtonProps {
  /** The page content to put in the brief. */
  target: RefObject<HTMLElement | null>;
  /** Section and page name for the brief's header and file name. */
  title: string;
  /** Whether the page's data is validated and signed off. */
  verified?: boolean;
  /** Show the verified / under construction status. Off for admin pages. */
  showStatus?: boolean;
}

/** Top bar status: verified pages in green, the rest as under construction in mustard. */
function PageStatus({ verified }: { verified: boolean }) {
  const Icon = verified ? ShieldCheck : TriangleAlert;
  const tip = verified
    ? 'The data on this page is verified and either corresponds to the previous model or is aligned and signed off by stakeholder.'
    : 'The data on this page is not yet validated or signed off.';
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-describedby="page-status-tip"
        className={`inline-flex items-center gap-100 rounded-lg px-200 py-100 text-200 leading-200 font-bold focus-visible:outline-2 focus-visible:outline-ring ${verified ? 'text-rb-green' : 'text-rb-mustard'}`}
      >
        <Icon aria-hidden className="icon-size-200" />
        {verified ? 'Verified' : 'Under construction'}
      </button>
      <span
        id="page-status-tip"
        role="tooltip"
        className="invisible absolute top-full right-0 z-30 mt-100 w-72 rounded-lg border border-border bg-popover px-300 py-200 text-200 leading-200 font-medium text-popover-foreground opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {tip}
      </span>
    </span>
  );
}

/** Downloads a one-page PDF brief of the current page with its filters and selections. */
export function ExportBriefButton({ target, title, verified = false, showStatus = true }: ExportBriefButtonProps) {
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
      {showStatus && <PageStatus verified={verified} />}
      <button
        type="button"
        onClick={run}
        disabled={busy || UNDER_CONSTRUCTION}
        aria-busy={busy || undefined}
        title={UNDER_CONSTRUCTION ? 'Export brief is under construction' : undefined}
        className="inline-flex h-9 shrink-0 items-center gap-200 rounded-lg border border-border bg-card px-300 text-300 leading-300 font-medium text-nav transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card"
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
