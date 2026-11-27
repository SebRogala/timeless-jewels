<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { ExtraTradeGroup, SearchWithSeed, TradeStatus } from '../skill_tree';
  import { skillTree, translateStat, openTrade } from '../skill_tree';
  import { groupColor } from '../search_groups';
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';

  export let highlight: (newSeed: number, passives: number[]) => void;
  export let set: SearchWithSeed;
  // The seed highlighted on the tree: its card lists the passives.
  export let selected = false;
  // Its trade link was opened since the search started.
  export let opened = false;
  export let onOpened: () => void;
  export let jewel: number;
  // null means "any conqueror" — see constructQuery in trade.ts
  export let conqueror: string | null;
  export let platform: string;
  export let league: string;
  export let tradeStatus: TradeStatus;
  export let extraTradeGroups: ExtraTradeGroup[] = [];

  const SHOWN_PASSIVES = 5;

  const dispatch = createEventDispatcher<{ height: number }>();

  let height = 0;
  $: height && dispatch('height', height);

  // Keyed on the seed: `set` is an object, so Svelte invalidates it on every parent update.
  let showAll = false;
  $: seed = set.seed;
  $: seed, selected, (showAll = false);

  $: groupMatches = set.groupMatches || [set];

  const select = () =>
    highlight(
      set.seed,
      set.skills.map((s) => s.passive)
    );

  const trade = () => {
    openTrade(jewel, conqueror, [set], platform, league, tradeStatus, extraTradeGroups);
    onOpened();
  };

  const passiveName = (passive: number) => skillTree.nodes[passive].name;
  const statLines = (stats: { [key: string]: number }) =>
    Object.keys(stats).map((stat) => translateStat(parseInt(stat), stats[stat]));
</script>

<div class="pb-1.5" bind:offsetHeight={height}>
  <div
    class="flex flex-col gap-1.5 px-2.5 py-2 rounded border bg-black/60 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
    class:border-orange-700={selected}
    class:border-neutral-700={!selected}
    role="button"
    tabindex="0"
    aria-pressed={selected}
    on:click={select}
    on:keydown={(e) => {
      // Keys on the buttons inside the card are theirs.
      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        select();
      }
    }}>
    <div class="flex items-center gap-2">
      <span class="font-bold text-orange-400">Seed {set.seed}</span>
      <span class="text-xs text-neutral-400">weight {set.weight}</span>
      <span class="flex-1" />
      <Button
        size="sm"
        variant={opened ? 'visited' : 'blue'}
        label="Trade seed {set.seed}{opened ? ', opened' : ''}"
        on:click={trade}>
        {#if opened}
          <Icon name="check" size={14} />
        {/if}
        Trade
        <Icon name="external-link" />
      </Button>
    </div>

    {#if selected}
      {#each groupMatches as groupMatch, i}
        {#if set.groupMatches}
          <div class="text-xs font-bold" style="color: {groupColor(i)}">
            Group {i + 1} (weight {groupMatch.weight})
          </div>
        {/if}
        {#if groupMatch.skills.length === 1}
          <div class="text-xs">
            <div>
              {passiveName(groupMatch.skills[0].passive)}
              <span class="text-neutral-400">({groupMatch.skills[0].passive})</span>
            </div>
            {#each statLines(groupMatch.skills[0].stats) as line}
              <div class="pl-3 text-neutral-300">{line}</div>
            {/each}
          </div>
        {:else}
          <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 text-xs">
            {#each showAll ? groupMatch.skills : groupMatch.skills.slice(0, SHOWN_PASSIVES) as skill}
              <span>
                {passiveName(skill.passive)}
                <span class="text-neutral-400">({skill.passive})</span>
              </span>
              <span class="text-right text-neutral-300">
                {#each statLines(skill.stats) as line}
                  <div>{line}</div>
                {/each}
              </span>
            {/each}
          </div>
          {#if !showAll && groupMatch.skills.length > SHOWN_PASSIVES}
            <Button variant="link" on:click={() => (showAll = true)}>
              Show all {groupMatch.skills.length} passives
            </Button>
          {/if}
        {/if}
      {/each}
    {:else}
      <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 text-xs">
        {#each groupMatches as groupMatch, i}
          {#if set.groupMatches}
            <span class="font-bold" style="color: {groupColor(i)}">Group {i + 1} (weight {groupMatch.weight})</span>
          {/if}
          <span class="text-neutral-300" class:text-right={!!set.groupMatches}>
            {#if groupMatch.skills.length === 1}
              {passiveName(groupMatch.skills[0].passive)} ({groupMatch.skills[0].passive})
            {:else}
              {groupMatch.skills.length} passives
            {/if}
          </span>
        {/each}
      </div>
    {/if}
  </div>
</div>
