<script lang="ts">
  import Select from 'svelte-select';
  import type { ExtraTradeGroup, ExtraTradeStat } from '../skill_tree';
  import { extraTradeGroupTypes } from '../skill_tree';

  export let stats: ExtraTradeStat[];
  export let groups: ExtraTradeGroup[] = [];

  const typeTitles: Record<ExtraTradeGroup['type'], string> = {
    and: 'Match all stats',
    or: 'Match any stat',
    not: 'Exclude listings with any of these stats'
  };

  $: statText = Object.fromEntries(stats.map((s) => [s.id, s.text]));

  const statItems = (group: ExtraTradeGroup) =>
    stats.filter((s) => !group.filters.some((f) => f.id === s.id)).map((s) => ({ value: s.id, label: s.text }));

  const statSelectors: Select[] = [];

  const addGroup = () => {
    groups = [...groups, { type: 'and', filters: [], enabled: true }];
  };

  const removeGroup = (index: number) => {
    groups = groups.filter((_, i) => i !== index);
  };

  const addStat = (group: ExtraTradeGroup, index: number, event: CustomEvent) => {
    group.filters = [...group.filters, { id: event.detail.value }];
    groups = groups;
    statSelectors[index].handleClear();
  };

  const removeStat = (group: ExtraTradeGroup, index: number) => {
    group.filters = group.filters.filter((_, i) => i !== index);
    groups = groups;
  };
</script>

<div class="flex flex-col gap-2 my-2 max-h-80 overflow-y-auto shrink-0">
  <div class="text-sm text-neutral-400">Added to every trade link.</div>
  {#each groups as group, g}
    <div class="border-white/50 border p-2 flex flex-col gap-2" class:opacity-50={!group.enabled}>
      <div class="flex flex-row gap-2">
        <div class="flex flex-row">
          {#each extraTradeGroupTypes as type, t}
            <button
              class="bg-neutral-500/20 p-1 px-3"
              class:rounded-l={t === 0}
              class:rounded-r={t === extraTradeGroupTypes.length - 1}
              class:selected={group.type === type}
              aria-pressed={group.type === type}
              title={typeTitles[type]}
              on:click={() => (group.type = type)}>
              {type.toUpperCase()}
            </button>
          {/each}
        </div>
        <button
          class="bg-neutral-500/20 p-1 px-3 rounded"
          class:selected={group.enabled}
          aria-pressed={group.enabled}
          on:click={() => (group.enabled = !group.enabled)}>
          {group.enabled ? 'Enabled' : 'Disabled'}
        </button>
        <div class="flex-grow" />
        <button class="p-1 px-3 bg-red-500/40 rounded" on:click={() => removeGroup(g)}>Remove group</button>
      </div>
      {#each group.filters as filter, f}
        <div class="flex flex-row items-center gap-2">
          <button class="p-1 px-3 bg-red-500/40 rounded" aria-label="Remove stat" on:click={() => removeStat(group, f)}>
            -
          </button>
          <span class="flex-grow">{statText[filter.id] ?? filter.id}</span>
          <span>Min:</span>
          <input type="number" class="w-16" aria-label="Min" bind:value={filter.min} />
          <span>Max:</span>
          <input type="number" class="w-16" aria-label="Max" bind:value={filter.max} />
        </div>
      {/each}
      <Select
        items={statItems(group)}
        placeholder="Add stat"
        on:change={(e) => addStat(group, g, e)}
        bind:this={statSelectors[g]} />
    </div>
  {/each}
  <div>
    <button class="p-1 px-3 bg-blue-500/40 rounded" on:click={addGroup}>Add group</button>
  </div>
</div>

<style lang="postcss">
  .selected {
    @apply bg-neutral-100/20;
  }
</style>
