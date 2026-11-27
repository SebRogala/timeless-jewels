<script lang="ts">
  import IconButton from './IconButton.svelte';
  import NumberInput from './NumberInput.svelte';

  // weight: Min and Weight of a search stat; range: Min and Max of a trade filter.
  export let variant: 'weight' | 'range' = 'weight';
  // Renders the column heads instead of a stat.
  export let head = false;
  export let text = '';
  export let min: number | null | undefined = undefined;
  export let second: number | null | undefined = undefined;
  export let onRemove: () => void = () => undefined;

  $: secondLabel = variant === 'weight' ? 'Weight' : 'Max';
</script>

{#if head}
  <div class="row {variant} text-[11px] text-neutral-400 text-right">
    <span />
    <span />
    <span>Min</span>
    <span>{secondLabel}</span>
  </div>
{:else}
  <div class="row {variant} py-1 border-b border-neutral-800">
    <IconButton icon="x" label="Remove stat" on:click={onRemove} />
    <span class="text-xs leading-[1.35] break-words">{text}</span>
    {#if variant === 'weight'}
      <NumberInput label="Min" min={0} bind:value={min} />
      <NumberInput label={secondLabel} min={0} bind:value={second} />
    {:else}
      <NumberInput label="Min" bind:value={min} />
      <NumberInput label={secondLabel} bind:value={second} />
    {/if}
  </div>
{/if}

<style lang="postcss">
  .row {
    @apply grid gap-2 items-center;
  }

  .weight {
    grid-template-columns: 28px minmax(0, 1fr) 56px 56px;
  }

  .range {
    grid-template-columns: 28px minmax(0, 1fr) 52px 52px;
  }
</style>
