import { Download, Info } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { barePages, pageContent } from '../pages';
import { MeasureDescriptionsProvider } from '../pages/MeasureInfo';
import { findCategory, type DashboardPage, type NavCategory } from './pages';
import { BrandGuidelinesPage } from './BrandGuidelinesPage';
import { Sidebar } from './Sidebar';
import { useCurrentPage } from './use-route';

/** Page navigator for the current section, shown to the right of the page title. */
function SectionNav({ category, current }: { category: NavCategory; current: DashboardPage }) {
  return (
    <nav
      aria-label={`${category.title} pages`}
      className="inline-flex rounded-lg border border-border bg-muted p-100"
    >
      {category.pages.map((page) => {
        const active = page.slug === current.slug;
        return (
          <a
            key={page.slug}
            href={`#/${page.slug}`}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-md px-300 py-200 text-300 leading-300 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              active
                ? 'bg-card font-black text-foreground shadow-sm'
                : 'font-bold text-muted-foreground hover:text-foreground'
            )}
          >
            {page.title}
          </a>
        );
      })}
    </nav>
  );
}

/** App frame: left navigation, top bar and a blank canvas for each page. */
export function AppShell({ children }: { children?: ReactNode }) {
  const page = useCurrentPage();
  const Content = pageContent[page.slug];
  const category = findCategory(page.slug);

  useEffect(() => {
    document.title = `${page.title} · Red Barnet Executive Dashboard`;
  }, [page.title]);

  return (
    <div className="flex h-full bg-background text-foreground">
      <aside className="w-[80px] shrink-0 border-r border-border">
        <Sidebar current={page} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center border-b border-border bg-card px-400 font-data lg:px-600">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center truncate">
            <span className="text-200 leading-200 font-extrabold tracking-widest             uppercase text-nav">
              Executive Dashboard
            </span>
                        <span aria-hidden className="mx-300 text-300 text-nav-muted">
              |
            </span>
                        <span className="truncate text-300 leading-300 font-medium text-nav-muted">
              {category && (
                <>
                  {category.title}
                  <span aria-hidden className="mx-200">
                    /
                  </span>
                </>
              )}
                          <span className="font-semibold text-nav-active">{page.title}</span>
            </span>
          </nav>
          <button
            type="button"
            className="ml-auto inline-flex h-9 shrink-0 items-center gap-200 rounded-lg border border-border bg-card px-300 text-300 leading-300 font-medium text-nav transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Download aria-hidden className="icon-size-200" />
            Export brief
          </button>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-400 py-600 lg:px-800 lg:py-700">
          <MeasureDescriptionsProvider>
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-wrap items-end justify-between gap-300">
              <div className="min-w-0">
                <div className="flex items-center gap-200">
                  <h1 className="text-hero-800 leading-hero-800 font-semibold tracking-wide uppercase">
                    {page.title}
                  </h1>
                  <div className="group relative">
                    <button
                      type="button"
                      aria-label={`About ${page.title}`}
                      aria-describedby="page-description"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <Info className="icon-size-300" />
                    </button>
                    <div
                      id="page-description"
                      role="tooltip"
                      className="invisible absolute top-1/2 left-full z-20 ml-200 w-72 -translate-y-1/2 rounded-lg border border-border bg-card px-300 py-200 text-300 leading-300 font-medium text-muted-foreground opacity-0 shadow-lg transition-all duration-150 group-focus-within:visible group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1"
                    >
                      {page.description}
                    </div>
                  </div>
                </div>
              </div>
              {category && <SectionNav category={category} current={page} />}
            </div>
            {page.slug === 'brand-guidelines' ? (
              <BrandGuidelinesPage />
            ) : Content && barePages.has(page.slug) ? (
              <Content />
            ) : (
              <section
                aria-label={`${page.title} canvas`}
                className="mt-600 min-h-[480px] rounded-2xl border border-border bg-card p-500"
              >
                {Content ? <Content /> : children}
              </section>
            )}
          </div>
          </MeasureDescriptionsProvider>
        </main>
      </div>
    </div>
  );
}
