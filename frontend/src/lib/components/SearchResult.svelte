<script lang="ts">
  import type { ExtraTradeGroup, SearchWithSeed, TradeStatus } from '../skill_tree';
  import { skillTree, translateStat, openTrade } from '../skill_tree';
  import { groupColor } from '../search_groups';

  export let highlight: (newSeed: number, passives: number[]) => void;
  export let set: SearchWithSeed;
  export let jewel: number;
  // null means "any conqueror" — see constructQuery in trade.ts
  export let conqueror: string | null;
  export let platform: string;
  export let league: string;
  export let tradeStatus: TradeStatus;
  export let extraTradeGroups: ExtraTradeGroup[] = [];
</script>

<div
  class="my-2 border-white/50 border p-2 flex flex-col cursor-pointer"
  role="button"
  tabindex="0"
  on:click={() =>
    highlight(
      set.seed,
      set.skills.map((s) => s.passive)
    )}
  on:keydown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      highlight(
        set.seed,
        set.skills.map((s) => s.passive)
      );
    }
  }}>
  <div class="flex flex-row justify-between">
    <!-- Padding -->
    <button class="px-3 invisible">Trade</button>
    <div class="font-bold text-orange-500 text-center">
      Seed {set.seed} (weight {set.weight})
    </div>
    <button class="px-3 bg-blue-500/40 rounded" on:click={() => openTrade(jewel, conqueror, [set], platform, league, tradeStatus, extraTradeGroups)}>Trade</button>
  </div>
  {#each set.groupMatches || [set] as groupMatch, i}
    {#if set.groupMatches}
      <div class="mt-2 font-bold" style="color: {groupColor(i)}">
        Group {i + 1} (weight {groupMatch.weight})
      </div>
    {/if}
    {#each groupMatch.skills as skill}
      <div class="mt-2">
        <span>
          {skillTree.nodes[skill.passive].name} ({skill.passive})
        </span>
        <ul class="list-disc pl-6 font-bold">
          {#each Object.keys(skill.stats) as stat}
            <li>{translateStat(stat, skill.stats[stat])}</li>
          {/each}
        </ul>
      </div>
    {/each}
  {/each}
</div>
