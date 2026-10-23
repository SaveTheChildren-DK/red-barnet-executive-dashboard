/** Pages that are only shown to specific signed-in users, matched by email (case-insensitive). */
export const brandGuidelinesViewers: readonly string[] = [
  'admanwa@redbarnet.dk',
  'anwa@redbarnet.dk',
  'ekru@redbarnet.dk',
  'admekru@redbarnet.dk',
];

/**
 * UI-level visibility only: the page code ships in the app bundle, so this hides
 * the page and its navigation entry but is not a security boundary. Use it for
 * non-sensitive content such as brand guidelines.
 */
export function canViewRestricted(
  allowed: readonly string[],
  email: string | null | undefined
): boolean {
  if (!email) return false;
  const needle = email.trim().toLowerCase();
  return allowed.some((a) => a.toLowerCase() === needle);
}
