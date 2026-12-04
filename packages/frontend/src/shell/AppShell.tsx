import { Info, Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { barePages, pageContent } from '../pages';
import { MeasureDescriptionsProvider } from '../pages/MeasureInfo';
import { findCategory, type DashboardPage, type NavCategory } from './pages';
import { BrandGuidelinesPage } from './BrandGuidelinesPage';
import { Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.title = `${page.title} · Red Barnet Executive Dashboard`;
  }, [page.title]);

  return (
    <div className="flex h-full bg-background text-foreground">
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border transition-[width] duration-200 lg:block',
          collapsed ? 'lg:w-20' : 'lg:w-80'
        )}
      >
        <Sidebar
          current={page}
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
      </aside>

      <div
        className={cn('fixed inset-0 z-40 lg:hidden', !drawerOpen && 'hidden')}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <button
          type="button"
          aria-label="Close navigation"
          className="absolute inset-0 bg-black/50"
          onClick={() => setDrawerOpen(false)}
        />
        <aside className="relative h-full w-72 max-w-[85%] border-r border-border shadow-xl">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="absolute top-300 right-300 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-hover"
          >
            <X className="icon-size-300" />
          </button>
          <Sidebar current={page} onNavigate={() => setDrawerOpen(false)} />
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-300 border-b border-border bg-card px-400 lg:px-600">
          <div className="flex min-w-0 items-center gap-300">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-hover lg:hidden"
            >
              <Menu className="icon-size-300" />
            </button>
            <nav aria-label="Breadcrumb" className="truncate text-300 text-muted-foreground">
              Executive dashboard
              <span aria-hidden className="mx-200">
                /
              </span>
              {category && (
                <>
                  <span>{category.title}</span>
                  <span aria-hidden className="mx-200">
                    /
                  </span>
                </>
              )}
              <span className="font-black text-foreground">{page.title}</span>
            </nav>
          </div>
          <ThemeToggle />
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
