<script lang="ts">
  import SkillTree from '../../lib/components/SkillTree.svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import type { Node } from '../../lib/skill_tree_types';
  import {
    getAffectedNodes,
    skillTree,
    translateStat,
    constructQueries,
    extraTradeStats,
    openQuery,
    parseExtraTradeGroups,
    resolveTradeStatus,
    seedsPerQuery,
    tradeStatuses
  } from '../../lib/skill_tree';
  import * as perf from '../../lib/perf';
  import { syncWrap } from '../../lib/worker';
  import { proxy } from 'comlink';
  import type {
    ExtraTradeGroup,
    ReverseSearchConfig,
    SearchResults as SearchResultSet,
    TradeQuery
  } from '../../lib/skill_tree';
  import type { SearchGroup } from '../../lib/search_groups';
  import {
    groupColor,
    joinSearchResults,
    newSearchGroup,
    readSearchGroups,
    writeSearchGroups
  } from '../../lib/search_groups';
  import SearchResults from '../../lib/components/SearchResults.svelte';
  import ExtraTradeGroups from '../../lib/components/ExtraTradeGroups.svelte';
  import BatchesPopover from '../../lib/components/BatchesPopover.svelte';
  import Button from '../../lib/components/Button.svelte';
  import Dropdown from '../../lib/components/Dropdown.svelte';
  import Field from '../../lib/components/Field.svelte';
  import GroupTabs from '../../lib/components/GroupTabs.svelte';
  import Note from '../../lib/components/Note.svelte';
  import NumberInput from '../../lib/components/NumberInput.svelte';
  import PanelHeader from '../../lib/components/PanelHeader.svelte';
  import PanelHeading from '../../lib/components/PanelHeading.svelte';
  import SearchSidebar from '../../lib/components/SearchSidebar.svelte';
  import SeedStatList from '../../lib/components/SeedStatList.svelte';
  import SegmentedControl from '../../lib/components/SegmentedControl.svelte';
  import StatRow from '../../lib/components/StatRow.svelte';
  import TradeBar from '../../lib/components/TradeBar.svelte';
  import TradeSettingsPopover from '../../lib/components/TradeSettingsPopover.svelte';
  import { statValues } from '../../lib/values';
  import { data, calculator } from '../../lib/types';
  import { onMount } from 'svelte';

  const searchParams = $page.url.searchParams;

  const jewels = Object.keys(data.TimelessJewels).map((k) => ({
    value: parseInt(k),
    label: data.TimelessJewels[k]
  }));

  let selectedJewel = searchParams.has('jewel') ? jewels.find((j) => j.value == searchParams.get('jewel')) : undefined;

  $: conquerors = selectedJewel
    ? Object.keys(data.TimelessJewelConquerors[selectedJewel.value]).map((k) => ({
        value: k,
        label: k
      }))
    : [];

  // The conqueror only ever changes the keystone, so a stat search that skips
  // keystones gives identical results for all of them. "Any" exploits that to
  // build trade links matching every conqueror at once.
  const ANY_CONQUEROR = 'Any';
  $: conquerorItems = [...conquerors, { value: ANY_CONQUEROR, label: ANY_CONQUEROR }];

  let selectedConqueror = searchParams.has('conqueror')
    ? {
        value: searchParams.get('conqueror'),
        label: searchParams.get('conqueror')
      }
    : undefined;

  $: isAnyConqueror = selectedConqueror?.value === ANY_CONQUEROR;
  $: conquerorValid =
    !!selectedJewel &&
    !!selectedConqueror &&
    (isAnyConqueror || Object.keys(data.TimelessJewelConquerors[selectedJewel.value]).indexOf(selectedConqueror.value) >= 0);

  let seed: number = searchParams.has('seed') ? parseInt(searchParams.get('seed')) : 0;

  let circledNode: number | undefined = searchParams.has('location')
    ? parseInt(searchParams.get('location'))
    : undefined;

  $: affectedNodes = circledNode
    ? getAffectedNodes(skillTree.nodes[circledNode]).filter((n) => !n.isJewelSocket && !n.isMastery)
    : [];

  const onSeedInput = () => {
    perf.count('input: seed keystroke');
    perf.sinceInput('input: seed keystroke to paint');
  };

  // The skill's own stats and its additions' stats are treated alike downstream,
  // so they are gathered into one list here.
  const statKeysOf = (result: data.AlternatePassiveSkillInformation): number[] => {
    const keys: number[] = [];

    if (result.AlternatePassiveSkill?.StatsKeys) {
      keys.push(...result.AlternatePassiveSkill.StatsKeys);
    }

    result.AlternatePassiveAdditionInformations?.forEach((info) => {
      if (info.AlternatePassiveAddition?.StatsKeys) {
        keys.push(...info.AlternatePassiveAddition.StatsKeys);
      }
    });

    return keys;
  };

  $: seedResults =
    !seed ||
    !selectedJewel ||
    !selectedConqueror ||
    Object.keys(data.TimelessJewelConquerors[selectedJewel.value]).indexOf(selectedConqueror.value) < 0
      ? []
      : perf.time('page: seedResults', () =>
          affectedNodes
            .filter((n) => !!data.TreeToPassive[n.skill])
            .map((n) => ({
              node: n.skill,
              statKeys: perf.time('wasm: Calculate', () =>
                statKeysOf(
                  calculator.Calculate(
                    data.TreeToPassive[n.skill].Index,
                    seed,
                    selectedJewel.value,
                    selectedConqueror.value
                  )
                )
              )
            }))
        );

  let groups: SearchGroup[] = readSearchGroups(searchParams);
  // Node clicks and the stat editor below act on this group.
  let activeGroup = 0;
  $: group = groups[activeGroup];

  let mode = searchParams.has('mode') ? searchParams.get('mode') : '';

  // "Any" has no meaning for a single-seed preview: that view renders the
  // keystone, which is exactly the part the conqueror decides.
  $: if (isAnyConqueror && mode === 'seed') {
    mode = 'stats';
  }

  const updateUrl = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    selectedJewel && url.searchParams.append('jewel', selectedJewel.value.toString());
    selectedConqueror && url.searchParams.append('conqueror', selectedConqueror.value);
    seed && url.searchParams.append('seed', seed.toString());
    circledNode && url.searchParams.append('location', circledNode.toString());
    mode && url.searchParams.append('mode', mode);
    writeSearchGroups(url.searchParams, groups);

    goto(url.toString());
  };

  const setMode = (newMode: string) => {
    mode = newMode;
    updateUrl();
  };

  const clickNode = (node: Node) => {
    if (node.isJewelSocket) {
      circledNode = node.skill;
      updateUrl();
    } else if (!node.isMastery) {
      const { disabled } = groups[activeGroup];
      if (disabled.has(node.skill)) {
        disabled.delete(node.skill);
      } else {
        disabled.add(node.skill);
      }
      // Re-assign to update svelte
      groups = groups;
      updateUrl();
    }
  };

  const allPossibleStats: { [key: string]: { [key: string]: number } } = JSON.parse(data.PossibleStats);

  $: availableStats = !selectedJewel ? [] : Object.keys(allPossibleStats[selectedJewel.value]);
  $: statItems = availableStats
    .map((statId) => {
      const id = parseInt(statId);
      return {
        label: translateStat(id),
        value: id
      };
    })
    .filter((s) => !(s.value in group.stats));

  let statSelector: Dropdown;
  const selectStat = (stat: CustomEvent) => {
    groups[activeGroup].stats[stat.detail.value] = {
      weight: 1,
      min: 0,
      id: stat.detail.value
    };
    statSelector.handleClear();
    updateUrl();
  };

  const removeStat = (id: number) => {
    delete groups[activeGroup].stats[id];
    // Re-assign to update svelte
    groups = groups;
    updateUrl();
  };

  const changeJewel = () => {
    groups.forEach((g) => (g.stats = {}));
    groups = groups;
    updateUrl();
  };

  const addGroup = () => {
    // A new group starts with no passives, ready for the few it is about.
    groups = [...groups, newSearchGroup(affectedNodes.map((n) => n.skill))];
    activeGroup = groups.length - 1;
    updateUrl();
  };

  const removeGroup = () => {
    groups = groups.filter((_, i) => i !== activeGroup);
    activeGroup = Math.min(activeGroup, groups.length - 1);
    updateUrl();
  };

  // A ring in each group's colour marks the passives that group searches.
  $: groupRings =
    groups.length > 1
      ? groups.map((g, i) => ({
          color: groupColor(i),
          nodes: affectedNodes.filter((n) => !g.disabled.has(n.skill)).map((n) => n.skill)
        }))
      : [];

  // Trade links opened since the search started; marks only, never stored.
  let openedSeeds = new Set<number>();
  let openedBatches = new Set<number>();
  // Trade + replaces the results list in the panel while open.
  let showExtraTrade = false;

  let results = false;
  let searching = false;
  let searchingGroup = 0;
  let currentSeed = 0;
  let searchResults: SearchResultSet | undefined;
  let searchJewel = 1;
  let searchConqueror: string | null = null;
  const groupQuery = (searchGroup: SearchGroup): ReverseSearchConfig => ({
    jewel: selectedJewel.value,
    // Keystones are the only conqueror-dependent passives, so under "Any" we
    // drop them and any conqueror then yields the same rolls.
    conqueror: isAnyConqueror ? conquerors[0].value : selectedConqueror.value,
    nodes: affectedNodes
      .filter((n) => !searchGroup.disabled.has(n.skill))
      .filter((n) => !isAnyConqueror || !n.isKeystone)
      .map((n) => data.TreeToPassive[n.skill])
      .filter((n) => !!n)
      .map((n) => n.Index),
    stats: Object.keys(searchGroup.stats).map((stat) => searchGroup.stats[stat]),
    minTotalWeight: searchGroup.minTotalWeight
  });

  const search = async () => {
    if (!circledNode) {
      return;
    }

    searchJewel = selectedJewel.value;
    searchConqueror = isAnyConqueror ? null : selectedConqueror.value;
    searching = true;
    searchResults = undefined;
    showExtraTrade = false;
    openedSeeds = new Set();
    openedBatches = new Set();

    // A group without stats would match no seed, so it is skipped rather than
    // emptying the joined results.
    const perGroup: SearchResultSet[] = [];
    for (const [i, searchGroup] of groups.entries()) {
      if (Object.keys(searchGroup.stats).length === 0) {
        continue;
      }
      searchingGroup = i;
      perGroup.push(
        await syncWrap.search(
          groupQuery(searchGroup),
          proxy((s) => (currentSeed = s))
        )
      );
    }

    searchResults = joinSearchResults(perGroup);
    searching = false;
    results = true;
  };

  let highlighted: number[] = [];
  const highlight = (newSeed: number, passives: number[]) => {
    seed = newSeed;
    highlighted = passives;
    updateUrl();
  };
  $: selectedSeed = highlighted.length > 0 ? seed : undefined;

  const selectAll = () => {
    groups[activeGroup].disabled.clear();
    // Re-assign to update svelte
    groups = groups;
  };

  const selectAllNotables = () => {
    affectedNodes.forEach((n) => {
      if (n.isNotable) {
        groups[activeGroup].disabled.delete(n.skill);
      }
    });
    // Re-assign to update svelte
    groups = groups;
  };

  const selectAllPassives = () => {
    affectedNodes.forEach((n) => {
      if (!n.isNotable) {
        groups[activeGroup].disabled.delete(n.skill);
      }
    });
    // Re-assign to update svelte
    groups = groups;
  };

  const deselectAll = () => {
    affectedNodes
      .filter((n) => !n.isJewelSocket && !n.isMastery)
      .forEach((n) => groups[activeGroup].disabled.add(n.skill));
    // Re-assign to update svelte
    groups = groups;
  };

  let groupResults =
    localStorage.getItem('groupResults') === null ? true : localStorage.getItem('groupResults') === 'true';
  $: localStorage.setItem('groupResults', groupResults ? 'true' : 'false');

  type CombinedResult = {
    id: string;
    rawStat: string;
    stat: string;
    passives: number[];
  };

  export const colorKeys = {
    physical: '#c79d93',
    cast: '#b3f8fe',
    fire: '#ff9a77',
    cold: '#93d8ff',
    lightning: '#f8cb76',
    attack: '#da814d',
    life: '#c96e6e',
    chaos: '#d8a7d3',
    unique: '#af6025',
    critical: '#b2a7d6'
  };

  const colorMessage = (message: string): string =>
    perf.time('page: colorMessage', () => {
      Object.keys(colorKeys).forEach((key) => {
        const value = colorKeys[key];
        message = message.replace(
          new RegExp(`(${key}(?:$|\\s))|((?:^|\\s)${key})`, 'gi'),
          `<span style='color: ${value}; font-weight: bold'>$1$2</span>`
        );
      });

      return message;
    });

  const combineResults = (
    rawResults: { statKeys: number[]; node: number }[],
    withColors: boolean,
    only: 'notables' | 'passives' | 'all'
  ): CombinedResult[] =>
    perf.time('page: combineResults', () => {
      const mappedStats: { [key: number]: number[] } = {};
      rawResults.forEach((r) => {
      if (skillTree.nodes[r.node].isKeystone) {
        return;
      }

      if (only !== 'all') {
        if (only === 'notables' && !skillTree.nodes[r.node].isNotable) {
          return;
        }

        if (only === 'passives' && skillTree.nodes[r.node].isNotable) {
          return;
        }
      }

      r.statKeys.forEach((key) => {
        mappedStats[key] = [...(mappedStats[key] || []), r.node];
      });
    });

      return Object.keys(mappedStats).map((statID) => {
        const translated = perf.time('page: translateStat', () => translateStat(parseInt(statID)));
        return {
          stat: withColors ? colorMessage(translated) : translated,
          rawStat: translated,
          id: statID,
          passives: mappedStats[statID]
        };
      });
    });

  const sortCombined = (
    combinedResults: CombinedResult[],
    order: 'count' | 'alphabet' | 'rarity' | 'value'
  ): CombinedResult[] =>
    perf.time('page: sortCombined', () => {
      switch (order) {
      case 'alphabet':
        return combinedResults.sort((a, b) =>
          a.rawStat
            .replace(/[#+%]/gi, '')
            .trim()
            .toLowerCase()
            .localeCompare(b.rawStat.replace(/[#+%]/gi, '').trim().toLowerCase())
        );
      case 'count':
        return combinedResults.sort((a, b) => b.passives.length - a.passives.length);
      case 'rarity':
        return combinedResults.sort(
          (a, b) => allPossibleStats[selectedJewel.value][a.id] - allPossibleStats[selectedJewel.value][b.id]
        );
      case 'value':
        return combinedResults.sort((a, b) => {
          const aValue = statValues[a.id] || 0;
          const bValue = statValues[b.id] || 0;
          if (aValue != bValue) {
            return bValue - aValue;
          }
          return allPossibleStats[selectedJewel.value][a.id] - allPossibleStats[selectedJewel.value][b.id];
        });
      }

      return combinedResults;
    });

  const sortResults = [
    {
      label: 'Count',
      value: 'count'
    },
    {
      label: 'Alphabetical',
      value: 'alphabet'
    },
    {
      label: 'Rarity',
      value: 'rarity'
    },
    {
      label: 'Value',
      value: 'value'
    }
  ] as const;

  let sortOrder = sortResults.find((r) => r.value === (localStorage.getItem('sortOrder') || 'count'));
  $: localStorage.setItem('sortOrder', sortOrder.value);

  let colored = localStorage.getItem('colored') === null ? true : localStorage.getItem('colored') === 'true';
  $: localStorage.setItem('colored', colored ? 'true' : 'false');

  let split = localStorage.getItem('split') === null ? true : localStorage.getItem('split') === 'true';
  $: localStorage.setItem('split', split ? 'true' : 'false');

  const onPaste = (event: ClipboardEvent) => {
    if (event.type !== 'paste') {
      return;
    }

    const paste = (event.clipboardData || window.clipboardData).getData('text');
    const lines = paste.split('\n');

    if (lines.length < 14) {
      return;
    }

    const jewel = jewels.find((j) => j.label === lines[2]);
    if (!jewel) {
      return;
    }

    let newSeed: number | undefined;
    let conqueror: string | undefined;
    for (let i = 10; i < lines.length; i++) {
      conqueror = Object.keys(data.TimelessJewelConquerors[jewel.value]).find((k) => lines[i].indexOf(k) >= 0);
      if (conqueror) {
        const matches = /(\d+)/.exec(lines[i]);
        if (matches.length === 0) {
          continue;
        }

        newSeed = parseInt(matches[1]);
        break;
      }
    }

    if (!conqueror || !newSeed) {
      return;
    }

    results = false;
    mode = 'seed';
    seed = newSeed;
    selectedJewel = jewel;
    selectedConqueror = { label: conqueror, value: conqueror };
    updateUrl();
  };

  let collapsed = false;

  const platforms = [
  {
    value: 'PC',
    label: 'PC'
  }, {
    value: 'Xbox',
    label: 'Xbox'
  }, {
    value: 'Playstation',
    label: 'Playstation'
  }
  ];

  let platform = platforms.find((p) => p.value === localStorage.getItem('platform')) || platforms[0];
  $: localStorage.setItem('platform', platform.value);

  // 'tradersMode' is the retired "Legacy Traders" toggle, carried over once.
  let tradeStatus = resolveTradeStatus(localStorage.getItem('tradeStatus'), localStorage.getItem('tradersMode'));
  localStorage.removeItem('tradersMode');
  $: localStorage.setItem('tradeStatus', tradeStatus);

  let leagues: { value: string; label: string }[] = [];
  let league: { value: string; label: string } | undefined;
  const getLeagues = async () => {
    const response = await fetch('https://api.poe.watch/leagues');
    const responseJson = await response.json();
    leagues = responseJson.map((l: { name: string }) => ({ value: l.name, label: l.name }));
    league = leagues.find((l) => l.value === localStorage.getItem('league')) || leagues[0];
  };

  $: league && localStorage.setItem('league', league.value);

  // Keyed by jewel type, since the stats on offer differ per jewel.
  const loadExtraTradeGroups = (): { [key: number]: ExtraTradeGroup[] } => {
    try {
      return parseExtraTradeGroups(JSON.parse(localStorage.getItem('extraTradeGroups') || '{}'));
    } catch {
      return {};
    }
  };
  const saveExtraTradeGroups = (byJewel: { [key: number]: ExtraTradeGroup[] }) => {
    try {
      localStorage.setItem('extraTradeGroups', JSON.stringify(byJewel));
    } catch {
      // Storage is unavailable or full; the groups still apply for this visit.
    }
  };
  const extraTradeGroups = loadExtraTradeGroups();
  $: saveExtraTradeGroups(extraTradeGroups);
  $: searchExtraTradeGroups = extraTradeGroups[searchJewel] ?? [];
  $: activeExtraTradeGroups = searchExtraTradeGroups.filter((g) => g.enabled && g.filters.length > 0).length;

  // A trade link holds a limited number of seeds, so a large result set is
  // spread over several links rather than being truncated.
  let showTradeLinks = false;
  let tradeQueries: TradeQuery[] = [];
  $: tradeQueries =
    searchResults && searchResults.raw.length
      ? constructQueries(searchJewel, searchConqueror, searchResults.raw, tradeStatus, searchExtraTradeGroups)
      : [];

  $: tradeBatchSize = seedsPerQuery(searchJewel, searchConqueror);
  $: tradeBatchSizes = tradeQueries.map((_, i) =>
    Math.min(tradeBatchSize, searchResults.raw.length - i * tradeBatchSize)
  );

  $: if (tradeQueries.length < 2) {
    showTradeLinks = false;
  }

  const openBatch = (index: number) => {
    openQuery(tradeQueries[index], platform.value, league.value);
    openedBatches.add(index);
    openedBatches = openedBatches;
  };

  const tradeSingle = () => openQuery(tradeQueries[0], platform.value, league.value);

  const tradeFromExtra = () => {
    if (tradeQueries.length > 1) {
      showExtraTrade = false;
      showTradeLinks = true;
    } else {
      tradeSingle();
    }
  };

  $: tradeSummary = [
    league?.label,
    platform.label,
    `${tradeStatuses.find((s) => s.value === tradeStatus)?.label} status`
  ]
    .filter((part) => !!part)
    .join(' · ');

  const showView = (view: 'config' | 'results') => {
    results = view === 'results';
    showTradeLinks = false;
    showExtraTrade = false;
  };

  $: seedRange = selectedJewel ? data.TimelessJewelSeedRanges[selectedJewel.value] : undefined;
  $: searchProgress = seedRange
    ? Math.max(0, Math.min(1, (currentSeed - seedRange.Min) / (seedRange.Max - seedRange.Min)))
    : 0;

  onMount(() => {
    getLeagues();
  });
</script>

<svelte:window on:paste={onPaste} />

<div class="relative flex h-screen w-screen overflow-hidden">
  <div class="relative flex-1 min-w-0 h-full">
    <SkillTree
      {clickNode}
      {circledNode}
      selectedJewel={selectedJewel?.value}
      selectedConqueror={isAnyConqueror ? undefined : selectedConqueror?.value}
      {highlighted}
      {seed}
      highlightJewels={!circledNode}
      disabled={[...group.disabled]}
      {groupRings}
      readoutInset={collapsed ? 52 : 0}>
      <div class="text-orange-500 absolute bottom-0 right-0 m-2">
        <a href="https://github.com/Vilsol/timeless-jewels" target="_blank" rel="noopener">Source (Github)</a>
      </div>
    </SkillTree>
  </div>

  <SearchSidebar bind:collapsed>
    <PanelHeader
      view={results ? 'results' : 'config'}
      showViewSwitch={!!searchResults}
      onCollapse={() => (collapsed = true)}
      onView={showView} />

    {#if !results}
      <div class="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-3">
        <div class="grid gap-2" class:grid-cols-2={!!selectedJewel}>
          <Field label="Jewel" id="jewel">
            <Dropdown id="jewel" items={jewels} bind:value={selectedJewel} on:change={changeJewel} />
          </Field>
          {#if selectedJewel}
            <Field label="Conqueror" id="conqueror">
              <Dropdown id="conqueror" items={conquerorItems} bind:value={selectedConqueror} on:change={updateUrl} />
            </Field>
          {/if}
        </div>

        {#if selectedJewel}
          {#if isAnyConqueror}
            <Note>
              Keystones are excluded from the search — they are the only passive the conqueror changes. Trade links will
              match every conqueror.
            </Note>
          {/if}

          {#if conquerorValid}
            <SegmentedControl
              full
              label="Mode"
              options={[
                { value: 'seed', label: 'Enter Seed', disabled: isAnyConqueror },
                { value: 'stats', label: 'Select Stats' }
              ]}
              value={mode}
              on:change={(e) => setMode(e.detail)} />

            {#if mode === 'seed'}
              <Field label="Seed" id="seed">
                <NumberInput
                  id="seed"
                  align="left"
                  bind:value={seed}
                  on:input={onSeedInput}
                  on:blur={updateUrl}
                  min={data.TimelessJewelSeedRanges[selectedJewel.value].Min}
                  max={data.TimelessJewelSeedRanges[selectedJewel.value].Max}
                  invalid={seed < data.TimelessJewelSeedRanges[selectedJewel.value].Min ||
                    seed > data.TimelessJewelSeedRanges[selectedJewel.value].Max} />
                {#if seed < data.TimelessJewelSeedRanges[selectedJewel.value].Min || seed > data.TimelessJewelSeedRanges[selectedJewel.value].Max}
                  <Note tone="error">
                    Seed must be between {data.TimelessJewelSeedRanges[selectedJewel.value].Min}
                    and {data.TimelessJewelSeedRanges[selectedJewel.value].Max}
                  </Note>
                {/if}
              </Field>

              {#if seed >= data.TimelessJewelSeedRanges[selectedJewel.value].Min && seed <= data.TimelessJewelSeedRanges[selectedJewel.value].Max}
                <div class="flex items-end gap-2">
                  <div class="flex-1 min-w-0">
                    <Field label="Sort Order" id="sort-order">
                      <Dropdown id="sort-order" items={[...sortResults]} bind:value={sortOrder} clearable={false} />
                    </Field>
                  </div>
                  <Button variant={colored ? 'pressed' : 'off'} pressed={colored} on:click={() => (colored = !colored)}>
                    Colors
                  </Button>
                  <Button variant={split ? 'pressed' : 'off'} pressed={split} on:click={() => (split = !split)}>
                    Split
                  </Button>
                </div>

                {#if !split}
                  <SeedStatList
                    rows={sortCombined(combineResults(seedResults, colored, 'all'), sortOrder.value)}
                    {colored}
                    onSelect={(passives) => highlight(seed, passives)} />
                {:else}
                  <div class="flex flex-col gap-2">
                    <SeedStatList
                      title="Notables"
                      rows={sortCombined(combineResults(seedResults, colored, 'notables'), sortOrder.value)}
                      {colored}
                      onSelect={(passives) => highlight(seed, passives)} />
                    <SeedStatList
                      title="Smalls"
                      rows={sortCombined(combineResults(seedResults, colored, 'passives'), sortOrder.value)}
                      {colored}
                      onSelect={(passives) => highlight(seed, passives)} />
                  </div>
                {/if}
              {/if}
            {:else if mode === 'stats' && circledNode}
              <GroupTabs {groups} bind:active={activeGroup} disabled={searching} onAdd={addGroup} onRemove={removeGroup} />
              <Dropdown items={statItems} placeholder="Add stat…" on:change={selectStat} bind:this={statSelector} />
              {#if Object.keys(group.stats).length > 0}
                <div class="flex flex-col">
                  <StatRow head />
                  {#each Object.keys(group.stats) as s}
                    <StatRow
                      text={translateStat(group.stats[s].id)}
                      bind:min={groups[activeGroup].stats[s].min}
                      bind:second={groups[activeGroup].stats[s].weight}
                      onRemove={() => removeStat(group.stats[s].id)} />
                  {/each}
                </div>
                <Field label="Min Total Weight" id="min-total-weight" inline>
                  <NumberInput id="min-total-weight" width="w-[72px]" min={0} bind:value={groups[activeGroup].minTotalWeight} />
                </Field>
                <Field label="Passives in radius">
                  <div class="flex flex-wrap gap-1.5">
                    <Button variant="yellow" size="sm" on:click={selectAll} disabled={searching || group.disabled.size == 0}>
                      Select All
                    </Button>
                    <Button
                      variant="yellow"
                      size="sm"
                      on:click={selectAllNotables}
                      disabled={searching || group.disabled.size == 0}>
                      Notables
                    </Button>
                    <Button
                      variant="yellow"
                      size="sm"
                      on:click={selectAllPassives}
                      disabled={searching || group.disabled.size == 0}>
                      Passives
                    </Button>
                    <Button
                      variant="yellow"
                      size="sm"
                      on:click={deselectAll}
                      disabled={searching || group.disabled.size >= affectedNodes.length}>
                      Deselect
                    </Button>
                  </div>
                </Field>
              {/if}
            {/if}

            {#if !circledNode}
              <PanelHeading>Click on a jewel socket</PanelHeading>
            {/if}
          {/if}
        {/if}
      </div>

      {#if mode === 'stats' && circledNode && conquerorValid && Object.keys(group.stats).length > 0}
        <div class="flex-none p-3 border-t border-neutral-800">
          {#if searching}
            <Button variant="progress" full disabled progress={searchProgress}>
              {#if groups.length > 1}Group {searchingGroup + 1}:{/if}
              {currentSeed} / {data.TimelessJewelSeedRanges[selectedJewel.value].Max}
            </Button>
          {:else}
            <Button variant="green" full on:click={() => search()}>Search</Button>
          {/if}
        </div>
      {/if}
    {/if}

    {#if searchResults && results}
      {#if showExtraTrade && extraTradeStats[searchJewel]}
        <ExtraTradeGroups
          stats={extraTradeStats[searchJewel]}
          bind:groups={extraTradeGroups[searchJewel]}
          activeCount={activeExtraTradeGroups}
          tradeCount={tradeQueries.length}
          onBack={() => (showExtraTrade = false)}
          onTrade={tradeFromExtra} />
      {:else}
        <TradeBar
          tradeCount={tradeQueries.length}
          bind:batchesOpen={showTradeLinks}
          bind:grouped={groupResults}
          tradePlusCount={extraTradeStats[searchJewel] ? activeExtraTradeGroups : null}
          summary={tradeSummary}
          onTradeSingle={tradeSingle}
          onTradePlus={() => (showExtraTrade = true)}>
          <BatchesPopover
            slot="batches"
            batchSizes={tradeBatchSizes}
            seedCount={searchResults.raw.length}
            opened={openedBatches}
            onOpen={openBatch} />
          <TradeSettingsPopover slot="settings" {leagues} bind:league {platforms} bind:platform bind:tradeStatus />
        </TradeBar>
        <div class="flex-1 min-h-0">
          <SearchResults
            {searchResults}
            {groupResults}
            {highlight}
            {selectedSeed}
            bind:openedSeeds
            jewel={searchJewel}
            conqueror={searchConqueror}
            platform={platform.value}
            league={league.value}
            {tradeStatus}
            extraTradeGroups={searchExtraTradeGroups} />
        </div>
      {/if}
    {/if}
  </SearchSidebar>
</div>
