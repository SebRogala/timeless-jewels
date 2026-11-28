<script lang="ts">
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import {
    SIDEBAR_MIN_WIDTH,
    SIDEBAR_WIDTH_KEY,
    clampSidebarWidth,
    preferredSidebarWidth,
    sidebarMaxWidth
  } from '../sidebar';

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
  // The width asked for; the shown width is clamped to the viewport, so a window that shrinks and grows back
  // returns to it.
  let preferred = preferredSidebarWidth(readStored(), viewportWidth);
  $: width = clampSidebarWidth(preferred, viewportWidth);
  $: maxWidth = sidebarMaxWidth(viewportWidth);

  const save = () => {
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, preferred.toString());
    } catch {
      // Storage is unavailable; the width still applies for this visit.
    }
  };

  const resizeTo = (newWidth: number) => {
    preferred = clampSidebarWidth(newWidth, viewportWidth);
  };

  let dragging = false;
  let dragStartWidth = 0;

  const startDrag = (event: PointerEvent) => {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    dragging = true;
    dragStartWidth = width;
  };

  const drag = (event: PointerEvent) => {
    if (dragging) {
      resizeTo(viewportWidth - event.clientX);
    }
  };

  const endDrag = () => {
    if (dragging) {
      dragging = false;
      if (width !== dragStartWidth) {
        save();
      }
    }
  };

  const onKey = (event: KeyboardEvent) => {
    // The handle sits on the panel's left edge, so moving it left widens the panel.
    const target: Record<string, number> = {
      ArrowLeft: width + KEY_STEP,
      ArrowRight: width - KEY_STEP,
      Home: SIDEBAR_MIN_WIDTH,
      End: maxWidth
    };
    if (event.key in target) {
      event.preventDefault();
      resizeTo(target[event.key]);
      save();
    }
  };

  const onWindowResize = () => {
    viewportWidth = window.innerWidth;
  };

  // Hand focus to the button that undoes a collapse or expand, so keyboard users are not dropped to the page.
  let openButton: HTMLButtonElement;
  let panel: HTMLElement;
  let wasCollapsed = collapsed;
  $: if (collapsed !== wasCollapsed) {
    wasCollapsed = collapsed;
    tick().then(() => (collapsed ? openButton : panel?.querySelector<HTMLElement>('button'))?.focus());
  }
</script>

<svelte:window on:resize={onWindowResize} />

{#if collapsed}
  <button
    type="button"
    class="absolute top-0 right-0 z-10 w-[52px] h-[52px] flex items-center justify-center rounded-bl-lg bg-black/80 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
    aria-label="Open search panel"
    aria-expanded="false"
    bind:this={openButton}
    on:click={() => (collapsed = false)}>
    <Icon name="menu" size={22} />
  </button>
{:else}
  <aside
    class="themed relative flex-none h-full flex flex-col bg-neutral-950/95 border-l border-neutral-700 text-[13px] leading-[1.45]"
    class:select-none={dragging}
    style="width: {width}px"
    aria-label="Search panel"
    bind:this={panel}>
    <!-- A focusable separator is the ARIA window-splitter widget, so it takes pointer and key input. -->
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions a11y-no-noninteractive-tabindex -->
    <div
      class="absolute -left-1 inset-y-0 z-10 w-2 flex items-center justify-center cursor-col-resize focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize search panel"
      aria-valuenow={width}
      aria-valuemin={SIDEBAR_MIN_WIDTH}
      aria-valuemax={maxWidth}
      tabindex="0"
      on:pointerdown={startDrag}
      on:pointermove={drag}
      on:pointerup={endDrag}
      on:pointercancel={endDrag}
      on:lostpointercapture={endDrag}
      on:keydown={onKey}>
      <span class="w-1 h-10 rounded-sm bg-neutral-600" />
    </div>
    <slot />
  </aside>
{/if}
