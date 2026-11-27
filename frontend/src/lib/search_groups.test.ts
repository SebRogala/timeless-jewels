import { describe, expect, it } from 'vitest';
import type { SearchResults, SearchWithSeed } from './skill_tree';
import { MAX_SEARCH_GROUPS, joinSearchResults, readSearchGroups, writeSearchGroups } from './search_groups';

const match = (seed: number, weight: number, skills: { [passive: number]: { [stat: string]: number } }) => ({
  seed,
  weight,
  statCounts: {},
  skills: Object.keys(skills).map((p) => ({ passive: parseInt(p), stats: skills[p] }))
});

const results = (...raw: SearchWithSeed[]): SearchResults => ({ grouped: { 1: raw }, raw });

const devotion = 1;
const exposure = 2;
const maxRes = 3;

describe('joinSearchResults', () => {
  it('keeps only seeds that every group found, best combined weight first', () => {
    const mustHave = results(
      match(100, 7, { 10: { [devotion]: 10 } }),
      match(200, 8, { 10: { [devotion]: 10 } }),
      match(300, 9, { 10: { [devotion]: 10 } })
    );
    const niceToHave = results(match(300, 1, { 20: { [exposure]: 1 } }), match(100, 5, { 21: { [maxRes]: 1 } }));

    const joined = joinSearchResults([mustHave, niceToHave]);

    expect(joined.raw.map((r) => [r.seed, r.weight])).toEqual([
      [100, 12],
      [300, 10]
    ]);
  });

  it("carries each group's own match for a joined seed, in group order", () => {
    const first = match(100, 7, { 10: { [devotion]: 10 } });
    const second = match(100, 5, { 21: { [maxRes]: 1 } });

    const [joined] = joinSearchResults([results(first), results(second)]).raw;

    expect(joined.groupMatches).toEqual([first, second]);
  });

  it('counts a passive searched by two groups once, merging its stats', () => {
    const joined = joinSearchResults([
      results(match(100, 7, { 10: { [devotion]: 10 }, 11: { [devotion]: 10 } })),
      results(match(100, 1, { 11: { [exposure]: 1 }, 12: { [maxRes]: 1 } }))
    ]);

    expect(joined.raw[0].skills).toEqual([
      { passive: 10, stats: { [devotion]: 10 } },
      { passive: 11, stats: { [devotion]: 10, [exposure]: 1 } },
      { passive: 12, stats: { [maxRes]: 1 } }
    ]);
    expect(joined.raw[0].statCounts).toEqual({ [devotion]: 2, [exposure]: 1, [maxRes]: 1 });
    expect(Object.keys(joined.grouped)).toEqual(['3']);
  });

  it('returns the only group result unchanged', () => {
    const only = results(match(100, 7, { 10: { [devotion]: 10 } }));

    expect(joinSearchResults([only])).toBe(only);
  });

  it('finds nothing when one group found nothing', () => {
    const joined = joinSearchResults([results(match(100, 7, { 10: { [devotion]: 10 } })), results()]);

    expect(joined).toEqual({ grouped: {}, raw: [] });
  });
});

describe('search groups in the URL', () => {
  it('loads a link made before groups existed as one group', () => {
    const groups = readSearchGroups(new URLSearchParams('jewel=2&stat=5&stat=6&disabled=10&disabled=11'));

    expect(groups).toHaveLength(1);
    expect(Object.keys(groups[0].stats)).toEqual(['5', '6']);
    expect([...groups[0].disabled]).toEqual([10, 11]);
  });

  it.each([
    ['1000000000', MAX_SEARCH_GROUPS],
    ['abc', 1],
    ['-3', 1],
    ['0', 1]
  ])('reads groups=%s as %i group(s)', (groupsParam, expected) => {
    expect(readSearchGroups(new URLSearchParams({ groups: groupsParam }))).toHaveLength(expected);
  });

  it('writes a single group with the same parameters as before groups existed', () => {
    const params = new URLSearchParams();

    writeSearchGroups(params, readSearchGroups(new URLSearchParams('disabled=10&stat=5&stat=6')));

    expect(params.toString()).toBe('disabled=10&stat=5&stat=6');
  });

  it('round-trips every group, including one with nothing set', () => {
    const params = new URLSearchParams();
    const groups = readSearchGroups(new URLSearchParams('groups=3&disabled=10&stat=5&disabled2=11&stat2=6&stat2=7'));

    writeSearchGroups(params, groups);
    const reloaded = readSearchGroups(params);

    expect(reloaded.map((g) => [Object.keys(g.stats), [...g.disabled]])).toEqual([
      [['5'], [10]],
      [['6', '7'], [11]],
      [[], []]
    ]);
  });
});
