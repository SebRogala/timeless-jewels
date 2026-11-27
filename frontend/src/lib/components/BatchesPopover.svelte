<script lang="ts">
  import { batchesSummary } from '../trade';
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';

  // Seed count of each trade link, in link order.
  export let batchSizes: number[];
  export let seedCount: number;
  // Indices of the links opened since the search started.
  export let opened: Set<number>;
  export let onOpen: (index: number) => void;
</script>

<div class="flex flex-col gap-2 p-2 bg-neutral-900 border border-neutral-600 rounded shadow-xl">
  <span class="text-xs text-neutral-400">{batchesSummary(batchSizes.length, seedCount, opened.size)}</span>
  <div class="thin-scroll grid grid-cols-2 gap-1 max-h-80 overflow-y-auto pr-1">
    {#each batchSizes as size, i}
      <Button
        size="sm"
        variant={opened.has(i) ? 'visited' : 'blue'}
        full
        spread
        label="Batch {i + 1}, {size} seeds{opened.has(i) ? ', opened' : ''}"
        on:click={() => onOpen(i)}>
        <span class="inline-flex items-center gap-1">
          {#if opened.has(i)}
            <Icon name="check" size={14} />
          {/if}
          Batch {i + 1}
        </span>
        <span class="text-neutral-300">{size} seeds</span>
      </Button>
    {/each}
  </div>
</div>

