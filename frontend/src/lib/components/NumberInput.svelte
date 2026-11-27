<script lang="ts">
  export let value: number | null | undefined;
  export let id: string | undefined = undefined;
  export let label: string | undefined = undefined;
  export let min: number | undefined = undefined;
  export let max: number | undefined = undefined;
  export let invalid = false;
  export let align: 'left' | 'right' = 'right';
  // A Tailwind width class; the input fills its cell by default.
  export let width = 'w-full';
</script>

<input
  type="number"
  class="h-7 px-2 py-0 rounded-[3px] border focus:outline-none focus:border-orange-700 {width}"
  class:text-right={align === 'right'}
  class:border-transparent={!invalid}
  class:border-red-400={invalid}
  aria-label={label}
  aria-invalid={invalid || undefined}
  {id}
  {min}
  {max}
  bind:value
  on:input
  on:blur />
