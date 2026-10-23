import { LayoutDashboard } from 'lucide-react';

import { cn } from '@/lib/utils';

import { BrandLogo } from './BrandLogo';
import { adminPages, dashboardPages, type DashboardPage } from './pages';
import { UserCard } from './UserCard';
import { useCanView } from './use-route';

interface SidebarProps {
  current: DashboardPage;
  onNavigate?: () => void;
}

function NavLink({
  page,
  active,
  onNavigate,
}: {
  page: DashboardPage;
  active: boolean;
  onNavigate?: () => void;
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
        className={cn(
          'group relative flex items-center gap-300 rounded-lg px-300 py-300 text-300 leading-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          active
            ? 'bg-accent font-bold text-accent-foreground'
            : 'font-semibold text-muted-foreground hover:bg-hover hover:text-foreground'
        )}
      >
        {active && (
          <span
            aria-hidden
            className="absolute top-200 bottom-200 left-0 w-100 rounded-full bg-primary"
          />
        )}
        <Icon className="icon-size-300 shrink-0" />
        <span className="truncate">{page.title}</span>
      </a>
    </li>
  );
}

function NavGroup({
  label,
  pages,
  current,
  onNavigate,
}: {
  label: string;
  pages: readonly DashboardPage[];
  current: DashboardPage;
  onNavigate?: () => void;
}) {
  return (
    <>
      <p className="mb-200 px-300 text-200 font-normal tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      <ul className="flex flex-col gap-100">
        {pages.map((page) => (
          <NavLink
            key={page.slug}
            page={page}
            active={page.slug === current.slug}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </>
  );
}

export function Sidebar({ current, onNavigate }: SidebarProps) {
  const showAdmin = useCanView(adminPages[0]);

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="px-500 pt-500 pb-300">
        <BrandLogo className="-my-300" />
      </div>

      <div className="mx-400 mt-300 flex items-center gap-300 rounded-xl border border-border px-300 py-300">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <LayoutDashboard className="icon-size-300" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-300 leading-300 font-bold">
            Executive dashboard
          </span>
          <span className="block truncate text-200 leading-200 font-normal text-muted-foreground">
            Fundraising overview
          </span>
        </span>
      </div>

      <nav aria-label="Dashboard pages" className="mt-600 flex-1 overflow-y-auto px-400">
        <NavGroup
          label="Fundraising"
          pages={dashboardPages}
          current={current}
          onNavigate={onNavigate}
        />
        {showAdmin && (
          <div className="mt-600">
            <NavGroup
              label="Admin"
              pages={adminPages}
              current={current}
              onNavigate={onNavigate}
            />
          </div>
        )}
      </nav>

      <div className="m-400 rounded-xl bg-muted p-400">
        <p className="font-heading text-400 leading-400 font-normal">More pages to come</p>
        <p className="mt-100 text-200 leading-200 text-muted-foreground">
          New dashboard topics will appear here as they are added.
        </p>
      </div>

      <UserCard />
    </div>
  );
}
