import { useContext } from 'react';

import { AuthContext } from '@/hooks/auth.context';

/** "anna.wagner@x.org" -> "Anna Wagner". Falls back to the raw local part. */
function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? email;
  const words = local.split(/[._-]+/).filter(Boolean);
  if (words.length === 0) return email;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function initialsOf(name: string): string {
  const words = name.split(' ').filter(Boolean);
  const letters =
    words.length > 1
      ? words[0].charAt(0) + words[words.length - 1].charAt(0)
      : name.slice(0, 2);
  return letters.toUpperCase();
}

/** Signed-in user shown at the bottom of the sidebar. Hidden when no user is known. */
export function UserCard() {
  const email = useContext(AuthContext)?.session?.user?.email;
  if (!email) return null;

  const name = nameFromEmail(email);

  return (
    <div className="flex items-center gap-300 border-t border-border px-500 py-400">
      <span
        aria-hidden
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-200 font-bold text-accent-foreground"
      >
        {initialsOf(name)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-300 leading-300 font-black">{name}</span>
        <span className="block truncate text-200 leading-200 font-medium text-muted-foreground" title={email}>
          {email}
        </span>
      </span>
    </div>
  );
}
