import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, LayoutDashboard, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { brandLogos } from '@/brand/tokens';
import { cn } from '@/lib/utils';

import { adminPages, navCategories, type DashboardPage, type NavCategory } from './pages';
import { UserCard } from './UserCard';
import { useCanView } from './use-route';

interface SidebarProps {
  current: DashboardPage;
  onNavigate?: () => void;
  /** Icon-only rail on desktop. */
  collapsed?: boolean;
  onExpand?: () => void;
  /** Shows the collapse/expand toggle inside the sidebar when provided. */
  onToggle?: () => void;
}

function NavLink({
  page,
  active,
  onNavigate,
  collapsed,
}: {
  page: DashboardPage;
  active: boolean;
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const visible = useCanView(page);
  if (!visible) return null;
  const Icon = page.icon;

  return (
    <li>
      <a
        href={`#/${page.slug}`}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? page.title : undefined}
        className={cn(
          'group relative flex items-center gap-300 rounded-lg px-300 py-300 text-300 leading-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          collapsed && 'justify-center',
          active
            ? 'bg-accent font-black text-accent-foreground'
            : 'font-bold text-muted-foreground hover:bg-hover hover:text-foreground'
        )}
      >
        {active && (
          <span
            aria-hidden
            className="absolute top-200 bottom-200 left-0 w-100 rounded-full bg-primary"
          />
        )}
        <Icon className="icon-size-300 shrink-0" />
        <span className={cn('truncate', collapsed && 'sr-only')}>{page.title}</span>
      </a>
    </li>
  );
}

function NavGroup({
  label,
  pages,
  current,
  onNavigate,
  collapsed,
}: {
  label: string;
  pages: readonly DashboardPage[];
  current: DashboardPage;
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  return (
    <>
      <p
        className={cn(
          'mb-200 px-300 text-200 font-medium tracking-wider text-muted-foreground uppercase',
          collapsed && 'sr-only'
        )}
      >
        {label}
      </p>
      <ul className="flex flex-col gap-100">
        {pages.map((page) => (
          <NavLink
            key={page.slug}
            page={page}
            active={page.slug === current.slug}
            onNavigate={onNavigate}
            collapsed={collapsed}
          />
        ))}
      </ul>
    </>
  );
}

function SubLink({
  page,
  active,
  onNavigate,
}: {
  page: DashboardPage;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <li>
      <a
        href={`#/${page.slug}`}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex items-center rounded-lg py-200 pr-300 pl-300 text-300 leading-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          active
            ? 'bg-accent font-bold text-accent-foreground'
            : 'font-semibold text-muted-foreground hover:bg-hover hover:text-foreground'
        )}
      >
        {active && (
          <span
            aria-hidden
            className="absolute top-200 bottom-200 -left-300 w-100 rounded-full bg-primary"
          />
        )}
        <span className="truncate">{page.title}</span>
      </a>
    </li>
  );
}

function CategoryGroup({
  category,
  current,
  onNavigate,
  collapsed,
  onExpand,
}: {
  category: NavCategory;
  current: DashboardPage;
  onNavigate?: () => void;
  collapsed?: boolean;
  onExpand?: () => void;
}) {
  const containsCurrent = category.pages.some((p) => p.slug === current.slug);
  const [open, setOpen] = useState(true);
  const [tipRect, setTipRect] = useState<DOMRect | null>(null);
  const Icon = category.icon;
  const panelId = `nav-${category.id}`;

  if (collapsed) {
    return (
      <li>
        <button
          type="button"
          aria-label={category.title}
          onClick={onExpand}
          onMouseEnter={(e) => setTipRect(e.currentTarget.getBoundingClientRect())}
          onMouseLeave={() => setTipRect(null)}
          onFocus={(e) => setTipRect(e.currentTarget.getBoundingClientRect())}
          onBlur={() => setTipRect(null)}
          className={cn(
            'flex w-full items-center justify-center rounded-lg px-300 py-300 transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            containsCurrent ? 'text-foreground' : 'text-muted-foreground'
          )}
        >
          <Icon className="icon-size-300 shrink-0" />
        </button>
        {tipRect &&
          createPortal(
            <div
              role="tooltip"
              style={{ top: tipRect.top + tipRect.height / 2, left: tipRect.right + 12 }}
              className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-lg border border-border bg-card px-300 py-200 text-200 leading-200 font-bold whitespace-nowrap text-foreground               shadow-lg"
            >              <span
                aria-hidden
                className="absolute top-1/2 -left-100 h-200 w-200 -translate-y-1/2 rotate-45 border-b border-l border-border bg-card"
              />
              {category.title}
            </div>,
            document.body
          )}
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex w-full items-center gap-300 rounded-lg px-300 py-300 text-300 leading-300 font-bold transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          containsCurrent ? 'text-foreground' : 'text-muted-foreground'
        )}
      >
        <Icon className="icon-size-300 shrink-0" />
        <span className="flex-1 truncate text-left">{category.title}</span>
        <ChevronDown
          className={cn('icon-size-300 shrink-0 transition-transform', !open && '-rotate-90')}
        />
      </button>
      {open && (
        <ul id={panelId} className="mt-100 ml-500 flex flex-col gap-100 border-l border-border pl-300">
          {category.pages.map((page) => (
            <SubLink
              key={page.slug}
              page={page}
              active={page.slug === current.slug}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Sidebar({ current, onNavigate, collapsed = false, onExpand, onToggle }: SidebarProps) {
  const showAdmin = useCanView(adminPages[0]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-card">
      {collapsed ? (
        <div className="flex justify-center pt-500 pb-300">
          <button
            type="button"
            onClick={onToggle}
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
            className="group relative inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-hover"
          >
            <img
              src={brandLogos.symbolColor}
              alt=""
              className="h-9 w-9 select-none transition-all duration-200 group-hover:scale-75 group-hover:opacity-0"
              draggable={false}
            />
            <PanelLeftOpen
              aria-hidden
              className="icon-size-300 absolute scale-75 text-muted-foreground opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100"
            />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-300 px-400 pt-500 pb-300">
          <img
            src={brandLogos.symbolColor}
            alt="Red Barnet"
            className="h-9 w-9 shrink-0 select-none"
            draggable={false}
          />
          <div className="flex min-w-0 flex-1 items-center gap-300 rounded-xl border border-border px-300 py-300">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <LayoutDashboard className="icon-size-300" />
            </span>
            <span className="block truncate text-200 leading-200 font-black">Executive dashboard</span>
          </div>
          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-hover"
            >
              <PanelLeftClose className="icon-size-300" />
            </button>
          )}
        </div>
      )}

      <nav
        aria-label="Dashboard pages"
        className={cn('mt-600 flex-1 overflow-y-auto', collapsed ? 'px-300' : 'px-400')}
      >
        <ul className="flex flex-col gap-100">
          {navCategories.map((category) => (
            <CategoryGroup
              key={category.id}
              category={category}
              current={current}
              onNavigate={onNavigate}
              collapsed={collapsed}
              onExpand={onExpand}
            />
          ))}
        </ul>
        {showAdmin && (
          <div className="mt-600">
            <NavGroup
              label="Admin"
              pages={adminPages}
              current={current}
              onNavigate={onNavigate}
              collapsed={collapsed}
            />
          </div>
        )}
      </nav>

      {!collapsed && (
        <div className="m-400 rounded-xl bg-muted p-400">
          <p className="font-heading text-400 leading-400 font-normal">More pages to come</p>
          <p className="mt-100 text-200 leading-200 text-muted-foreground">
            New dashboard topics will appear here as they are added.
          </p>
        </div>
      )}

      <UserCard collapsed={collapsed} />
    </div>
  );
}
