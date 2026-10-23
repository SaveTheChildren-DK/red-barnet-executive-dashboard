import { useContext, useSyncExternalStore } from 'react';

import { AuthContext } from '@/hooks/auth.context';

import { canViewRestricted } from './access';
import { defaultPage, findPage, type DashboardPage } from './pages';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getSnapshot = () => window.location.hash;

/** Whether the signed-in user may see this page. Unrestricted pages are open to everyone. */
export function useCanView(page: DashboardPage): boolean {
  const email = useContext(AuthContext)?.session?.user?.email;
  return !page.allowedEmails || canViewRestricted(page.allowedEmails, email);
}

/** Hash-based routing keeps deep links working on static hosting. */
export function useCurrentPage(): DashboardPage {
  const hash = useSyncExternalStore(subscribe, getSnapshot);
  const requested = findPage(hash.replace(/^#\/?/, '')) ?? defaultPage;
  const allowed = useCanView(requested);
  return allowed ? requested : defaultPage;
}
