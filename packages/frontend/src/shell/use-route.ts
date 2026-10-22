import { useSyncExternalStore } from 'react';

import { defaultPage, findPage, type DashboardPage } from './pages';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getSnapshot = () => window.location.hash;

export function useHash(): string {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Hash-based routing keeps deep links working on static hosting. */
export function useCurrentPage(): DashboardPage {
  const hash = useHash();
  return findPage(hash.replace(/^#\/?/, '')) ?? defaultPage;
}
