import type { ComponentType } from 'react';

import { brandLogos } from '@/brand/tokens';
import { cn } from '@/lib/utils';

import { adminPages, navCategories, type DashboardPage } from './pages';
import { ThemeToggle } from './ThemeToggle';
import { UserCard } from './UserCard';
import { useCanView } from './use-route';

interface RailItemProps {
  href: string;
  label: string;
  title: string;
  icon: ComponentType<{ className?: string }>;
  active: boolean;
}

/** Icon with its short label underneath. */
function RailItem({ href, label, title, icon: Icon, active }: RailItemProps) {
  return (
    <li>
      <a
        href={href}
        title={title}
        aria-label={title}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex flex-col items-center gap-100 rounded-xl           px-0 py-200 text-[11px] leading-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          active
                      ? 'bg-accent font-medium text-accent-foreground'
            : 'font-medium text-nav-muted hover:bg-hover hover:text-nav'
        )}
      >
        <Icon className="icon-size-300 shrink-0" />
        <span className="max-w-full truncate">{label}</span>
      </a>
    </li>
  );
}

function AdminItem({ page, current }: { page: DashboardPage; current: DashboardPage }) {
  const visible = useCanView(page);
  if (!visible) return null;
  return (
    <RailItem
      href={`#/${page.slug}`}
      label={page.railLabel ?? page.title}
      title={page.title}
      icon={page.icon}
      active={page.slug === current.slug}
    />
  );
}

/** Fixed icon rail: sections on top; admin pages, theme toggle and the user at the bottom. */
export function Sidebar({ current }: { current: DashboardPage }) {
  const showAdmin = useCanView(adminPages[0]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-card font-data">
      <div className="flex justify-center pt-400 pb-300">
        <img
          src={brandLogos.symbolColor}
          alt="Red Barnet"
          className="h-9 w-9 select-none dark:brightness-0 dark:invert"
          draggable={false}
        />
      </div>

      <nav aria-label="Dashboard pages" className="mt-500 flex-1 overflow-y-auto px-200">
        <ul className="flex flex-col gap-200">
          {navCategories.map((category) => (
            <RailItem
              key={category.id}
              href={`#/${category.pages[0].slug}`}
              label={category.title}
              title={category.title}
              icon={category.icon}
              active={category.pages.some((p) => p.slug === current.slug)}
            />
          ))}
        </ul>
      </nav>

      <div className="flex flex-col items-center gap-300 px-200 pb-400">
        {showAdmin && (
          <ul className="flex w-full flex-col gap-200">
            {adminPages.map((page) => (
              <AdminItem key={page.slug} page={page} current={current} />
            ))}
          </ul>
        )}
        <ThemeToggle />
        <UserCard />
      </div>
    </div>
  );
}
