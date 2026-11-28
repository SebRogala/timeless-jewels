export const SIDEBAR_WIDTH_KEY = 'sidebarWidth';
export const SIDEBAR_MIN_WIDTH = 360;

// The tree keeps at least half the viewport; below a 720px viewport the minimum wins.
export const sidebarMaxWidth = (viewportWidth: number): number =>
  Math.max(SIDEBAR_MIN_WIDTH, Math.round(viewportWidth / 2));

export const clampSidebarWidth = (width: number, viewportWidth: number): number =>
  Math.max(SIDEBAR_MIN_WIDTH, Math.min(Math.round(width), sidebarMaxWidth(viewportWidth)));

/** The width the user asked for (stored, else the default for this viewport), before clamping. */
export const preferredSidebarWidth = (stored: string | null, viewportWidth: number): number => {
  const width = parseInt(stored ?? '');
  if (Number.isFinite(width)) {
    return width;
  }
  return viewportWidth >= 1600 ? 440 : 400;
};
