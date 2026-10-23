import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { pageContent } from '../pages';
import { BrandGuidelinesPage } from './BrandGuidelinesPage';
import { Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';
import { useCurrentPage } from './use-route';

/** App frame: left navigation, top bar and a blank canvas for each page. */
export function AppShell({ children }: { children?: ReactNode }) {
  const page = useCurrentPage();
  const Content = pageContent[page.slug];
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
          collapsed ? 'lg:w-20' : 'lg:w-64'
        )}
      >
        <Sidebar current={page} collapsed={collapsed} onExpand={() => setCollapsed(false)} />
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
            <button
              type="button"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((c) => !c)}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-hover lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="icon-size-300" />
              ) : (
                <PanelLeftClose className="icon-size-300" />
              )}
            </button>
            <nav aria-label="Breadcrumb" className="truncate text-300 text-muted-foreground">
              Executive dashboard
              <span aria-hidden className="mx-200">
                /
              </span>
              <span className="font-black text-foreground">{page.title}</span>
            </nav>
          </div>
          <ThemeToggle />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-400 py-600 lg:px-800 lg:py-700">
          <div className="mx-auto max-w-[1400px]">
            <h1 className="text-hero-800 leading-hero-800 font-semibold tracking-wide uppercase">
              {page.title}
            </h1>
            <p className="mt-100 text-400 leading-400 font-medium text-muted-foreground">
              {page.description}
            </p>
            {page.slug === 'brand-guidelines' ? (
              <BrandGuidelinesPage />
            ) : (
              <section
                aria-label={`${page.title} canvas`}
                className="mt-600 min-h-[480px] rounded-2xl border border-border bg-card p-500"
              >
                {Content ? <Content /> : children}
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
