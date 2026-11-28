<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  type Option = { value: string; label: string; disabled?: boolean; title?: string };

  export let options: readonly Option[];
  export let value: string;
  export let label: string;
  export let full = false;

  const dispatch = createEventDispatcher<{ change: string }>();

  const select = (option: Option) => {
    if (option.value !== value) {
      value = option.value;
      dispatch('change', option.value);
    }
  };
</script>

<div
  class="{full ? 'flex w-full' : 'inline-flex'} gap-0.5 p-0.5 bg-neutral-900 border border-neutral-700 rounded"
  role="group"
  aria-label={label}>
  {#each options as option}
    <button
      type="button"
      class="h-[26px] px-2.5 rounded-[3px] whitespace-nowrap text-neutral-400 hover:text-white disabled:opacity-[.45] disabled:cursor-not-allowed disabled:hover:text-neutral-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
      class:flex-1={full}
      class:on={option.value === value}
      aria-pressed={option.value === value}
      title={option.title}
      disabled={option.disabled}
      on:click={() => select(option)}>
      {option.label}
    </button>
  {/each}
</div>

<style lang="postcss">
  .on {
    @apply bg-neutral-700 text-white;
  }
</style>
