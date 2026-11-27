export const SIDEBAR_WIDTH_KEY = 'sidebarWidth';
export const SIDEBAR_MIN_WIDTH = 360;

const defaultWidth = (viewportWidth: number): number => (viewportWidth >= 1600 ? 440 : 400);

// The tree keeps at least half the viewport.
export const clampSidebarWidth = (width: number, viewportWidth: number): number =>
  Math.round(Math.max(SIDEBAR_MIN_WIDTH, Math.min(width, viewportWidth / 2)));

export const initialSidebarWidth = (stored: string | null, viewportWidth: number): number => {
  const width = parseInt(stored ?? '');
  return clampSidebarWidth(Number.isFinite(width) ? width : defaultWidth(viewportWidth), viewportWidth);
};
