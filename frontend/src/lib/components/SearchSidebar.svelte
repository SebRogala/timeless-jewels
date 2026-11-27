<script lang="ts">
  import Icon from './Icon.svelte';
  import { SIDEBAR_MIN_WIDTH, SIDEBAR_WIDTH_KEY, clampSidebarWidth, initialSidebarWidth } from '../sidebar';

  export let collapsed = false;

  const KEY_STEP = 16;

  const readStored = (): string | null => {
    try {
      return localStorage.getItem(SIDEBAR_WIDTH_KEY);
    } catch {
      return null;
    }
  };

  let viewportWidth = window.innerWidth;
  let width = initialSidebarWidth(readStored(), viewportWidth);

  const save = () => {
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, width.toString());
    } catch {
      // Storage is unavailable; the width still applies for this visit.
    }
  };

  const resizeTo = (newWidth: number) => {
    width = clampSidebarWidth(newWidth, viewportWidth);
  };

  let dragging = false;

  const startDrag = (event: PointerEvent) => {
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    dragging = true;
  };

  const drag = (event: PointerEvent) => {
    if (dragging) {
      resizeTo(viewportWidth - event.clientX);
    }
  };

  const endDrag = () => {
    if (dragging) {
      dragging = false;
      save();
    }
  };

  const onKey = (event: KeyboardEvent) => {
    // The handle sits on the panel's left edge, so moving it left widens the panel.
    const step = event.key === 'ArrowLeft' ? KEY_STEP : event.key === 'ArrowRight' ? -KEY_STEP : 0;
    if (step) {
      event.preventDefault();
      resizeTo(width + step);
      save();
    }
  };

  const onWindowResize = () => {
    viewportWidth = window.innerWidth;
    resizeTo(width);
  };
</script>

<svelte:window on:resize={onWindowResize} />

{#if collapsed}
  <button
    type="button"
    class="absolute top-0 right-0 z-10 w-[52px] h-[52px] flex items-center justify-center rounded-bl-lg bg-black/80 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
    aria-label="Open search panel"
    aria-expanded="false"
    on:click={() => (collapsed = false)}>
    <Icon name="menu" size={22} />
  </button>
{:else}
  <aside
    class="themed relative flex-none h-full flex flex-col bg-neutral-950/95 border-l border-neutral-700 text-[13px] leading-[1.45]"
    class:select-none={dragging}
    style="width: {width}px"
    aria-label="Search panel">
    <!-- A focusable separator is the ARIA window-splitter widget, so it takes pointer and key input. -->
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions a11y-no-noninteractive-tabindex -->
    <div
      class="absolute -left-1 inset-y-0 z-10 w-2 flex items-center justify-center cursor-col-resize focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize search panel"
      aria-valuenow={width}
      aria-valuemin={SIDEBAR_MIN_WIDTH}
      aria-valuemax={Math.round(viewportWidth / 2)}
      tabindex="0"
      on:pointerdown={startDrag}
      on:pointermove={drag}
      on:pointerup={endDrag}
      on:pointercancel={endDrag}
      on:keydown={onKey}>
      <span class="w-1 h-10 rounded-sm bg-neutral-600" />
    </div>
    <slot />
  </aside>
{/if}
