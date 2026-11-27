<script lang="ts">
  import { statValues } from '../values';

  // `stat` is HTML: with colors on, keywords arrive wrapped in tinted spans.
  export let rows: { id: string; stat: string; passives: number[] }[];
  export let title: string | undefined = undefined;
  export let colored: boolean;
  export let onSelect: (passives: number[]) => void;
</script>

<div class="flex flex-col gap-0.5">
  {#if title}
    <h4 class="text-xs font-bold">{title}</h4>
  {/if}
  <ul class="flex flex-col" class:rainbow={colored}>
    {#each rows as r}
      <li>
        <button
          type="button"
          class="w-full flex gap-2 px-1.5 py-1 rounded-[3px] text-left text-xs hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
          on:click={() => onSelect(r.passives)}>
          <span class="flex-none font-bold" class:text-white={(statValues[r.id] || 0) < 3}>({r.passives.length})</span>
          <span class="text-white">{@html r.stat}</span>
        </button>
      </li>
    {/each}
  </ul>
</div>

<style lang="postcss">
  .rainbow {
    animation: colorRotate 2s linear 0s infinite;
  }

  @keyframes colorRotate {
    from {
      color: hsl(0, 100%, 50%);
    }
    25% {
      color: hsl(90, 100%, 50%);
    }
    50% {
      color: hsl(180, 100%, 50%);
    }
    75% {
      color: hsl(270, 100%, 50%);
    }
    100% {
      color: hsl(359, 100%, 50%);
    }
  }
</style>
