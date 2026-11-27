import type { SearchResults, SearchWithSeed, StatConfig } from './skill_tree';

/**
 * One set of search criteria. A seed qualifies only when it passes every group,
 * so one group can hold the must-have passives and another the optional ones.
 */
export interface SearchGroup {
  stats: Record<number, StatConfig>;
  minTotalWeight: number;
  // Passives in the socket radius that this group leaves out of its search.
  disabled: Set<number>;
}

const groupColors = ['#60a5fa', '#f472b6', '#4ade80', '#c084fc', '#22d3ee'];

export const groupColor = (index: number): string => groupColors[index % groupColors.length];

export const newSearchGroup = (disabled: Iterable<number> = []): SearchGroup => ({
  stats: {},
  minTotalWeight: 0,
  disabled: new Set(disabled)
});

// Group 1 keeps the original `disabled`/`stat` keys, so links made before
// groups existed load as a single group and a single group's link is unchanged.
const paramKey = (base: string, index: number): string => (index === 0 ? base : `${base}${index + 1}`);

// The group count comes from the URL, so it is capped before anything is allocated for it.
export const MAX_SEARCH_GROUPS = 6;

export const readSearchGroups = (params: URLSearchParams): SearchGroup[] => {
  const count = Math.min(MAX_SEARCH_GROUPS, Math.max(1, parseInt(params.get('groups') ?? '1') || 1));

  return Array.from({ length: count }, (_, i) => {
    const group = newSearchGroup(params.getAll(paramKey('disabled', i)).map((d) => parseInt(d)));
    params.getAll(paramKey('stat', i)).forEach((s) => {
      const id = parseInt(s);
      group.stats[id] = { weight: 1, min: 0, id };
    });
    return group;
  });
};

export const writeSearchGroups = (params: URLSearchParams, groups: SearchGroup[]) => {
  if (groups.length > 1) {
    params.append('groups', groups.length.toString());
  }

  groups.forEach((group, i) => {
    group.disabled.forEach((d) => params.append(paramKey('disabled', i), d.toString()));
    Object.keys(group.stats).forEach((s) => params.append(paramKey('stat', i), s));
  });
};

const mergeMatches = (matches: SearchWithSeed[]): SearchWithSeed => {
  // A passive searched by several groups is one passive on the jewel.
  const statsByPassive = new Map<number, { [key: string]: number }>();
  matches.forEach((match) =>
    match.skills.forEach((skill) =>
      statsByPassive.set(skill.passive, { ...statsByPassive.get(skill.passive), ...skill.stats })
    )
  );

  const skills = [...statsByPassive].map(([passive, stats]) => ({ passive, stats }));

  const statCounts: Record<number, number> = {};
  skills.forEach((skill) =>
    Object.keys(skill.stats).forEach((st) => {
      const n = parseInt(st);
      statCounts[n] = (statCounts[n] || 0) + 1;
    })
  );

  return {
    seed: matches[0].seed,
    weight: matches.reduce((sum, m) => sum + m.weight, 0),
    statCounts,
    skills,
    groupMatches: matches
  };
};

/**
 * Keeps the seeds found by every group's search. All groups search the same
 * jewel and conqueror, so the seed alone identifies a jewel across them.
 */
export const joinSearchResults = (perGroup: SearchResults[]): SearchResults => {
  if (perGroup.length === 0) {
    throw new Error('joinSearchResults needs at least one group result');
  }

  if (perGroup.length === 1) {
    return perGroup[0];
  }

  const bySeed = perGroup.map((r) => new Map(r.raw.map((match) => [match.seed, match])));

  const raw = perGroup[0].raw
    .filter((match) => bySeed.every((m) => m.has(match.seed)))
    .map((match) => mergeMatches(bySeed.map((m) => m.get(match.seed))))
    .sort((a, b) => b.weight - a.weight);

  const grouped: { [key: number]: SearchWithSeed[] } = {};
  raw.forEach((match) => {
    (grouped[match.skills.length] ||= []).push(match);
  });

  return { grouped, raw };
};
