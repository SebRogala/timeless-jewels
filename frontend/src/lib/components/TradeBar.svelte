<script lang="ts">
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';
  import IconButton from './IconButton.svelte';

  // Number of trade links; one link opens directly instead of listing batches.
  export let tradeCount: number;
  export let batchesOpen = false;
  export let grouped: boolean;
  // Hidden when null: the searched jewel has no extra trade stats.
  export let tradePlusCount: number | null;
  export let summary: string;
  export let onTradeSingle: () => void;
  export let onTradePlus: () => void;

  let settingsOpen = false;
  let root: HTMLElement;

  const toggleBatches = () => {
    if (tradeCount > 1) {
      batchesOpen = !batchesOpen;
      settingsOpen = false;
    } else {
      onTradeSingle();
    }
  };

  const toggleSettings = () => {
    settingsOpen = !settingsOpen;
    batchesOpen = false;
  };

  const close = () => {
    batchesOpen = false;
    settingsOpen = false;
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && (batchesOpen || settingsOpen)) {
      close();
    }
  };

  const onPointerdown = (event: PointerEvent) => {
    if (root && !root.contains(event.target as Node)) {
      close();
    }
  };
</script>

<svelte:window on:keydown={onKeydown} on:pointerdown={onPointerdown} />

<div bind:this={root} class="flex-none flex flex-col gap-2 p-3 border-b border-neutral-800">
  <div class="relative flex items-center gap-1.5">
    <Button
      variant="blue"
      expanded={tradeCount > 1 ? batchesOpen : undefined}
      disabled={tradeCount === 0}
      on:click={toggleBatches}>
      {#if tradeCount > 1}
        Trade ({tradeCount})
        <Icon name={batchesOpen ? 'chevron-up' : 'chevron-down'} />
      {:else}
        Trade
      {/if}
    </Button>
    <Button variant={grouped ? 'pink' : 'off'} pressed={grouped} on:click={() => (grouped = !grouped)}>Grouped</Button>
    {#if tradePlusCount !== null}
      <Button variant="off" on:click={onTradePlus}>Trade + ({tradePlusCount})</Button>
    {/if}
    <span class="flex-1" />
    <IconButton
      icon="sliders"
      label="Trade settings"
      pressed={settingsOpen}
      expanded={settingsOpen}
      on:click={toggleSettings} />

    {#if batchesOpen}
      <div class="absolute left-0 top-full mt-1 z-20 w-80 max-w-full">
        <slot name="batches" />
      </div>
    {/if}
    {#if settingsOpen}
      <div class="absolute right-0 top-full mt-1 z-20 w-[340px] max-w-full">
        <slot name="settings" />
      </div>
    {/if}
  </div>
  <span class="text-xs text-neutral-400">{summary}</span>
</div>
