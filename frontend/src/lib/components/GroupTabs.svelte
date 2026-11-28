<script lang="ts">
  import type { SearchGroup } from '../search_groups';
  import { MAX_SEARCH_GROUPS, groupColor } from '../search_groups';
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';
  import IconButton from './IconButton.svelte';
  import Note from './Note.svelte';

  export let groups: SearchGroup[];
  export let active: number;
  export let disabled = false;
  export let onAdd: () => void;
  export let onRemove: () => void;

  $: multi = groups.length > 1;
</script>

<div class="flex flex-col gap-1.5">
  <div class="flex items-stretch gap-0.5 border-b border-neutral-700">
    <div class="flex items-stretch gap-0.5" role="group" aria-label="Search groups">
      {#each groups as group, i}
        <button
          type="button"
          aria-pressed={i === active}
          class="-mb-px h-[30px] px-2.5 inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent text-neutral-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
          class:on={i === active}
          style={i === active && multi ? `border-bottom-color: ${groupColor(i)}` : undefined}
          {disabled}
          on:click={() => (active = i)}>
          {#if multi}
            <span class="w-2 h-2 rounded-full flex-none" style="background: {groupColor(i)}" />
          {/if}
          Group {i + 1}
          {#if multi && Object.keys(group.stats).length === 0}
            <span class="text-neutral-400">(skipped)</span>
          {/if}
        </button>
      {/each}
    </div>
    <div class="self-center">
      <IconButton
        icon="plus"
        label="Add group"
        title="Add group"
        disabled={disabled || groups.length >= MAX_SEARCH_GROUPS}
        on:click={onAdd} />
    </div>
    <span class="flex-1" />
    {#if multi}
      <div class="self-center mb-0.5">
        <Button variant="ghost" size="sm" {disabled} on:click={onRemove}>
          <Icon name="trash" />
          Remove Group {active + 1}
        </Button>
      </div>
    {/if}
  </div>
  {#if multi}
    <Note>Seeds must match every group.</Note>
  {/if}
</div>

<style lang="postcss">
  .on {
    @apply text-white border-b-current;
  }
</style>
