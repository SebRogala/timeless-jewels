<script lang="ts">
  import type { ExtraTradeGroup, SearchResults, SearchWithSeed, TradeStatus } from '../skill_tree';
  import SearchResult from './SearchResult.svelte';
  import Icon from './Icon.svelte';
  import VirtualList from 'svelte-tiny-virtual-list';

  export let searchResults: SearchResults;
  export let highlight: (newSeed: number, passives: number[]) => void;
  export let groupResults = true;
  export let selectedSeed: number | undefined;
  // Seeds whose trade link was opened since the search started.
  export let openedSeeds: Set<number>;
  export let jewel: number;
  // null means "any conqueror" — see constructQuery in trade.ts
  export let conqueror: string | null;
  export let platform: string;
  export let league: string;
  export let tradeStatus: TradeStatus;
  export let extraTradeGroups: ExtraTradeGroup[] = [];

  // Vertical space taken around the open list: top padding, plus the bucket row and its gaps when grouped.
  const PADDING_TOP = 8;
  const BUCKET_ROW = 32 + 4 + 4;

  // A first guess until the card has rendered and reported its height.
  const estimateSize = (r: SearchWithSeed) => 62 + (r.groupMatches?.length ?? 1) * 18;

  let heights = new Map<number, number>();
  const setHeight = (seed: number, height: number) => {
    if (heights.get(seed) !== height) {
      heights.set(seed, height);
      heights = heights;
    }
  };

  const sizesOf = (list: SearchWithSeed[], measured: Map<number, number>) =>
    list.map((r) => measured.get(r.seed) ?? estimateSize(r));

  const total = (sizes: number[]) => sizes.reduce((sum, s) => sum + s, 0);

  const markOpened = (seed: number) => {
    openedSeeds.add(seed);
    openedSeeds = openedSeeds;
  };

  let bodyHeight = 0;

  $: buckets = Object.keys(searchResults.grouped)
    .map((x) => parseInt(x))
    .sort((a, b) => b - a);

  let expandedGroup: number | undefined;

  $: openList = groupResults ? (expandedGroup !== undefined ? searchResults.grouped[expandedGroup] : []) : searchResults.raw;
  $: openSizes = sizesOf(openList, heights);
  // The open list fills the panel below its bucket row; the rows after it follow on scroll.
  $: listHeight = Math.max(
    0,
    Math.min(total(openSizes), bodyHeight - PADDING_TOP - (groupResults ? BUCKET_ROW : 0))
  );
</script>

{#if groupResults}
  <div class="thin-scroll h-full overflow-y-auto px-3 pt-2 pb-3" bind:clientHeight={bodyHeight}>
    <div class="flex flex-col gap-1">
      {#each buckets as k}
        <button
          type="button"
          class="flex-none h-8 w-full flex items-center gap-2 pl-2.5 pr-2 rounded-[3px] bg-neutral-800 hover:bg-neutral-700 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-700"
          aria-expanded={expandedGroup === k}
          on:click={() => (expandedGroup = expandedGroup === k ? undefined : k)}>
          <span class="font-bold">{k} Match{k > 1 ? 'es' : ''}</span>
          <span class="text-xs text-neutral-400">
            {searchResults.grouped[k].length} seed{searchResults.grouped[k].length === 1 ? '' : 's'}
          </span>
          <span class="ml-auto text-neutral-400">
            <Icon name={expandedGroup === k ? 'chevron-up' : 'chevron-down'} />
          </span>
        </button>

        {#if expandedGroup === k && listHeight > 0}
          <div class="pt-1">
            <VirtualList height={listHeight} overscanCount={10} itemCount={openList.length} itemSize={openSizes}>
              <div slot="item" let:index let:style {style}>
                <SearchResult
                  set={openList[index]}
                  selected={openList[index].seed === selectedSeed}
                  opened={openedSeeds.has(openList[index].seed)}
                  onOpened={() => markOpened(openList[index].seed)}
                  on:height={(e) => setHeight(openList[index].seed, e.detail)}
                  {highlight}
                  {jewel}
                  {conqueror}
                  {platform}
                  {league}
                  {tradeStatus}
                  {extraTradeGroups} />
              </div>
            </VirtualList>
          </div>
        {/if}
      {/each}
    </div>
  </div>
{:else}
  <div class="thin-scroll h-full px-3 pt-2" bind:clientHeight={bodyHeight}>
    {#if listHeight > 0}
      <VirtualList height={listHeight} overscanCount={15} itemCount={openList.length} itemSize={openSizes}>
        <div slot="item" let:index let:style {style}>
          <SearchResult
            set={openList[index]}
            selected={openList[index].seed === selectedSeed}
            opened={openedSeeds.has(openList[index].seed)}
            onOpened={() => markOpened(openList[index].seed)}
            on:height={(e) => setHeight(openList[index].seed, e.detail)}
            {highlight}
            {jewel}
            {conqueror}
            {platform}
            {league}
            {tradeStatus}
            {extraTradeGroups} />
        </div>
      </VirtualList>
    {/if}
  </div>
{/if}
