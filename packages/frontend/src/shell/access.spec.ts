import { describe, expect, it } from 'vitest';

import { brandGuidelinesViewers, canViewRestricted } from './access';

describe('canViewRestricted', () => {
  it('allows listed emails regardless of case or spacing', () => {
    expect(canViewRestricted(brandGuidelinesViewers, ' ANWA@redbarnet.dk ')).toBe(true);
    expect(canViewRestricted(brandGuidelinesViewers, 'admekru@redbarnet.dk')).toBe(true);
  });

  it('denies other or missing users', () => {
    expect(canViewRestricted(brandGuidelinesViewers, 'someone@redbarnet.dk')).toBe(false);
    expect(canViewRestricted(brandGuidelinesViewers, undefined)).toBe(false);
  });
});
