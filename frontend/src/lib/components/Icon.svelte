<script context="module" lang="ts">
  const paths = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    plus: 'M12 5v14M5 12h14',
    trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14',
    x: 'M18 6 6 18M6 6l12 12',
    'chevron-down': 'm6 9 6 6 6-6',
    'chevron-up': 'm18 15-6-6-6 6',
    'external-link': 'M7 17 17 7M8 7h9v9',
    check: 'M20 6 9 17l-5-5',
    'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
    sliders: 'M4 7h10M18 7h2M4 17h4M12 17h8'
  };

  export type IconName = keyof typeof paths;
</script>

<script lang="ts">
  export let name: IconName;
  export let size = 16;
</script>

<svg
  viewBox="0 0 24 24"
  width={size}
  height={size}
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  class="flex-none">
  <path d={paths[name]} />
  {#if name === 'sliders'}
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  {/if}
</svg>
