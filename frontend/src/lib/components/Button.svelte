<script lang="ts">
  type Variant =
    | 'neutral'
    | 'pressed'
    | 'blue'
    | 'green'
    | 'pink'
    | 'yellow'
    | 'ghost'
    | 'off'
    | 'visited'
    | 'progress'
    | 'link';

  export let variant: Variant = 'neutral';
  export let size: 'md' | 'sm' = 'md';
  export let full = false;
  export let spread = false;
  export let disabled = false;
  export let label: string | undefined = undefined;
  export let title: string | undefined = undefined;
  export let pressed: boolean | undefined = undefined;
  export let expanded: boolean | undefined = undefined;
  // Share of the progress variant's fill, 0 to 1.
  export let progress = 0;
</script>

<button
  type="button"
  class="btn {variant} {size}"
  class:w-full={full}
  class:spread
  aria-label={label}
  aria-pressed={pressed}
  aria-expanded={expanded}
  aria-busy={variant === 'progress' ? true : undefined}
  {title}
  {disabled}
  on:click>
  {#if variant === 'progress'}
    <span class="absolute inset-y-0 left-0 bg-green-500/40" style="width: {Math.round(progress * 100)}%" />
    <span class="relative"><slot /></span>
  {:else}
    <slot />
  {/if}
</button>

<style lang="postcss">
  .btn {
    @apply inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[3px] cursor-pointer;
    @apply focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-700;
    @apply disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .md {
    @apply h-8 px-3;
  }

  .sm {
    @apply h-7 px-2 text-xs;
  }

  .neutral {
    @apply bg-neutral-800 hover:bg-neutral-700;
  }

  .pressed {
    @apply bg-neutral-700;
  }

  .blue {
    @apply bg-blue-500/40;
  }

  .green {
    @apply bg-green-500/40;
  }

  .pink {
    @apply bg-pink-500/40;
  }

  .yellow {
    @apply bg-yellow-500/40;
  }

  .ghost {
    @apply border border-neutral-500 hover:bg-neutral-800;
  }

  .off {
    @apply border border-neutral-500 text-neutral-300 hover:bg-neutral-800;
  }

  .visited {
    @apply border border-blue-500 text-neutral-300 hover:bg-blue-500/40 hover:text-white;
  }

  .progress {
    @apply relative overflow-hidden bg-green-900/40 cursor-progress disabled:opacity-100 disabled:cursor-progress;
  }

  .spread {
    @apply justify-between gap-1;
  }

  .link {
    @apply h-auto p-0 self-start text-xs text-neutral-300 underline hover:text-white;
  }
</style>
