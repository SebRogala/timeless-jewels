<script lang="ts">
  import IconButton from './IconButton.svelte';
  import SegmentedControl from './SegmentedControl.svelte';

  export let view: 'config' | 'results';
  export let showViewSwitch: boolean;
  export let onCollapse: () => void;
  export let onView: (next: 'config' | 'results') => void;

  const views = [
    { value: 'config', label: 'Config' },
    { value: 'results', label: 'Results' }
  ];
</script>

<div class="flex-none flex items-center gap-2 px-3 py-2 border-b border-neutral-800">
  <IconButton icon="menu" label="Collapse panel" on:click={onCollapse} />
  <h3 class="text-[15px] leading-[1.45] font-bold whitespace-nowrap">Timeless Jewel</h3>
  <span class="flex-1" />
  {#if showViewSwitch}
    <SegmentedControl
      role="tablist"
      label="View"
      options={views}
      value={view}
      on:change={(e) => onView(e.detail === 'results' ? 'results' : 'config')} />
  {/if}
</div>
