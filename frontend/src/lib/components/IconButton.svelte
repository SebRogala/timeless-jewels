<script lang="ts">
  import Icon from './Icon.svelte';
  import type { IconName } from './Icon.svelte';

  export let icon: IconName;
  export let label: string;
  export let title: string | undefined = undefined;
  export let disabled = false;
  export let pressed = false;
  export let expanded: boolean | undefined = undefined;
</script>

<button
  type="button"
  class="flex-none inline-flex items-center justify-center w-7 h-7 rounded-[3px] text-neutral-300 hover:bg-neutral-800 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-700"
  class:on={pressed}
  aria-label={label}
  aria-expanded={expanded}
  {title}
  {disabled}
  on:click>
  <Icon name={icon} />
</button>

<style lang="postcss">
  .on {
    @apply bg-neutral-700 text-white;
  }
</style>
