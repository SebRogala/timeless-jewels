import { describe, expect, it } from 'vitest';
import { clampSidebarWidth, preferredSidebarWidth, sidebarMaxWidth } from './sidebar';

describe('search panel width', () => {
  // keep:happy
  it.each([
    { stored: null, viewport: 1920, expected: 440 },
    { stored: null, viewport: 1280, expected: 400 },
    { stored: 'junk', viewport: 1280, expected: 400 },
    { stored: '520', viewport: 1920, expected: 520 },
    { stored: '300', viewport: 1920, expected: 360 },
    { stored: '1200', viewport: 1280, expected: 640 },
    { stored: '500', viewport: 600, expected: 360 }
  ])('stored $stored at a $viewport px viewport opens at $expected px', ({ stored, viewport, expected }) => {
    expect(clampSidebarWidth(preferredSidebarWidth(stored, viewport), viewport)).toBe(expected);
  });

  // keep:critical — a maximum below the minimum gives the resize handle an impossible aria range.
  it('never reports a maximum below the minimum', () => {
    expect([600, 720, 1280].map(sidebarMaxWidth)).toEqual([360, 360, 640]);
  });
});
