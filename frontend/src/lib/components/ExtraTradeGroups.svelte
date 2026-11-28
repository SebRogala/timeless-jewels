<script lang="ts">
  import type { ExtraTradeGroup, ExtraTradeStat } from '../skill_tree';
  import { extraTradeGroupTypes } from '../skill_tree';
  import Button from './Button.svelte';
  import Dropdown from './Dropdown.svelte';
  import Icon from './Icon.svelte';
  import IconButton from './IconButton.svelte';
  import Note from './Note.svelte';
  import SegmentedControl from './SegmentedControl.svelte';
  import StatRow from './StatRow.svelte';

  export let stats: ExtraTradeStat[];
  export let groups: ExtraTradeGroup[] = [];
  // Groups that apply to trade links: enabled and with at least one stat.
  export let activeCount: number;
  export let tradeCount: number;
  export let onBack: () => void;
  export let onTrade: () => void;

  const typeTitles: Record<ExtraTradeGroup['type'], string> = {
    and: 'Match all stats',
    or: 'Match any stat',
    not: 'Exclude listings with any of these stats'
  };

  const typeOptions = extraTradeGroupTypes.map((type) => ({
    value: type,
    label: type.toUpperCase(),
    title: typeTitles[type]
  }));

  $: statText = Object.fromEntries(stats.map((s) => [s.id, s.text]));

  const statItems = (group: ExtraTradeGroup) =>
    stats.filter((s) => !group.filters.some((f) => f.id === s.id)).map((s) => ({ value: s.id, label: s.text }));

  const statSelectors: Dropdown[] = [];

  const addGroup = () => {
    groups = [...groups, { type: 'and', filters: [], enabled: true }];
  };

  const removeGroup = (index: number) => {
    groups = groups.filter((_, i) => i !== index);
  };

  const setType = (group: ExtraTradeGroup, type: string) => {
    group.type = extraTradeGroupTypes.find((t) => t === type) ?? group.type;
    groups = groups;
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

<div class="flex-none flex items-center gap-1.5 px-3 py-2 border-b border-neutral-800">
  <Button variant="ghost" size="sm" on:click={onBack}>
    <Icon name="arrow-left" />
    Results
  </Button>
  <h4 class="font-bold whitespace-nowrap">Trade + ({activeCount})</h4>
</div>

<div class="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-2">
  <Note>Added to every trade link.</Note>
  {#each groups as group, g}
    <div class="flex flex-col gap-1.5 p-2 border border-neutral-700 rounded" class:opacity-50={!group.enabled}>
      <div class="flex items-center gap-1.5">
        <SegmentedControl
          label="Group type"
          options={typeOptions}
          value={group.type}
          on:change={(e) => setType(group, e.detail)} />
        <Button
          size="sm"
          variant={group.enabled ? 'pressed' : 'off'}
          pressed={group.enabled}
          on:click={() => (group.enabled = !group.enabled)}>
          {group.enabled ? 'Enabled' : 'Disabled'}
        </Button>
        <span class="flex-1" />
        <IconButton icon="trash" label="Remove group" on:click={() => removeGroup(g)} />
      </div>
      {#if group.filters.length > 0}
        <div class="flex flex-col">
          <StatRow head variant="range" />
          {#each group.filters as filter, f}
            <StatRow
              variant="range"
              text={statText[filter.id] ?? filter.id}
              bind:min={filter.min}
              bind:second={filter.max}
              onRemove={() => removeStat(group, f)} />
          {/each}
        </div>
      {/if}
      <Dropdown
        size="sm"
        items={statItems(group)}
        placeholder="Add stat…"
        on:change={(e) => addStat(group, g, e)}
        bind:this={statSelectors[g]} />
    </div>
  {/each}
  <div>
    <Button variant="ghost" size="sm" on:click={addGroup}>
      <Icon name="plus" />
      Add group
    </Button>
  </div>
</div>

<div class="flex-none p-3 border-t border-neutral-800">
  <Button variant="blue" full disabled={tradeCount === 0} on:click={onTrade}>
    {#if tradeCount > 1}
      Trade ({tradeCount})
      <Icon name="chevron-down" />
    {:else}
      Trade
    {/if}
  </Button>
</div>
