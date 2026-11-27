import { describe, expect, it } from 'vitest';
import { initialSidebarWidth } from './sidebar';

describe('initialSidebarWidth — search panel width on load', () => {
  // keep:happy
  it.each([
    { stored: null, viewport: 1920, expected: 440 },
    { stored: null, viewport: 1280, expected: 400 },
    { stored: 'junk', viewport: 1280, expected: 400 },
    { stored: '520', viewport: 1920, expected: 520 },
    { stored: '300', viewport: 1920, expected: 360 },
    { stored: '1200', viewport: 1280, expected: 640 }
  ])('stored $stored at a $viewport px viewport opens at $expected px', ({ stored, viewport, expected }) => {
    expect(initialSidebarWidth(stored, viewport)).toBe(expected);
  });
});
