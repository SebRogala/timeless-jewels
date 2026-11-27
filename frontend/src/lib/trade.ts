export interface SeedRef {
  seed: number;
}

export const tradeStatNames: { [key: number]: { [key: string]: string } } = {
  1: {
    Ahuana: 'explicit.pseudo_timeless_jewel_ahuana',
    Xibaqua: 'explicit.pseudo_timeless_jewel_xibaqua',
    Doryani: 'explicit.pseudo_timeless_jewel_doryani',
    Zerphi: 'explicit.pseudo_timeless_jewel_zerphi'
  },
  2: {
    Kaom: 'explicit.pseudo_timeless_jewel_kaom',
    Rakiata: 'explicit.pseudo_timeless_jewel_rakiata',
    Kiloava: 'explicit.pseudo_timeless_jewel_kiloava',
    Akoya: 'explicit.pseudo_timeless_jewel_akoya'
  },
  3: {
    Deshret: 'explicit.pseudo_timeless_jewel_deshret',
    Balbala: 'explicit.pseudo_timeless_jewel_balbala',
    Asenath: 'explicit.pseudo_timeless_jewel_asenath',
    Nasima: 'explicit.pseudo_timeless_jewel_nasima'
  },
  4: {
    Venarius: 'explicit.pseudo_timeless_jewel_venarius',
    Maxarius: 'explicit.pseudo_timeless_jewel_maxarius',
    Dominus: 'explicit.pseudo_timeless_jewel_dominus',
    Avarius: 'explicit.pseudo_timeless_jewel_avarius'
  },
  5: {
    Cadiro: 'explicit.pseudo_timeless_jewel_cadiro',
    Victario: 'explicit.pseudo_timeless_jewel_victario',
    Chitus: 'explicit.pseudo_timeless_jewel_chitus',
    Caspiro: 'explicit.pseudo_timeless_jewel_caspiro'
  },
  6: {
    Vorana: 'explicit.pseudo_timeless_jewel_vorana',
    Uhtred: 'explicit.pseudo_timeless_jewel_uhtred',
    Medved: 'explicit.pseudo_timeless_jewel_medved'
  }
};

export interface ExtraTradeStat {
  id: string;
  text: string;
}

/**
 * Stats users can put into extra trade groups, per jewel type. Only Militant
 * Faith rolls a variable mod besides its seed; the other timeless jewels have
 * no second variable mod.
 */
export const extraTradeStats: { [key: number]: ExtraTradeStat[] } = {
  4: [
    { id: 'explicit.stat_1355915086', text: '#% increased Mana Cost Efficiency per 10 Devotion' },
    { id: 'explicit.stat_1910205563', text: '+#% to all Elemental Resistances per 10 Devotion' },
    { id: 'explicit.stat_2042813020', text: 'Regenerate # Mana per Second per 10 Devotion' },
    {
      id: 'explicit.stat_1810368194',
      text: '#% increased Effect of non-Damaging Ailments on Enemies per 10 Devotion'
    },
    { id: 'explicit.stat_1724614884', text: '#% increased Area Damage per 10 Devotion' },
    { id: 'explicit.stat_2585926696', text: '#% increased effect of Non-Curse Auras per 10 Devotion' },
    { id: 'explicit.stat_2697019412', text: '#% increased Brand Damage per 10 Devotion' },
    { id: 'explicit.stat_970844066', text: 'Channelling Skills deal #% increased Damage per 10 Devotion' },
    { id: 'explicit.stat_4235333770', text: '#% increased Duration of Curses on you per 10 Devotion' },
    { id: 'explicit.stat_730530528', text: '#% reduced Elemental Ailment Duration on you per 10 Devotion' },
    { id: 'explicit.stat_3103189267', text: '#% increased Elemental Damage per 10 Devotion' },
    { id: 'explicit.stat_2830135449', text: 'Minions have +# to Accuracy Rating per 10 Devotion' },
    { id: 'explicit.stat_3808469650', text: '#% increased Minion Attack and Cast Speed per 10 Devotion' },
    { id: 'explicit.stat_2803981661', text: '#% increased Defences from Equipped Shield per 10 Devotion' },
    { id: 'explicit.stat_2566390555', text: '#% increased Totem Damage per 10 Devotion' },
    // Rolls only on jewels from before 3.29.
    { id: 'explicit.stat_3293275880', text: '#% reduced Mana Cost of Skills per 10 Devotion (Legacy)' }
  ]
};

export interface ExtraTradeFilter {
  id: string;
  min?: number | null;
  max?: number | null;
}

// PoE trade stat group types: `not` excludes listings that have any of the group's stats.
export const extraTradeGroupTypes = ['and', 'or', 'not'] as const;

export interface ExtraTradeGroup {
  type: (typeof extraTradeGroupTypes)[number];
  filters: ExtraTradeFilter[];
  enabled: boolean;
}

const isOptionalNumber = (v: unknown) => v === undefined || v === null || typeof v === 'number';

const isExtraTradeFilter = (f: unknown): f is ExtraTradeFilter =>
  typeof f === 'object' &&
  f !== null &&
  typeof (f as ExtraTradeFilter).id === 'string' &&
  isOptionalNumber((f as ExtraTradeFilter).min) &&
  isOptionalNumber((f as ExtraTradeFilter).max);

const isExtraTradeGroup = (g: unknown): g is ExtraTradeGroup =>
  typeof g === 'object' &&
  g !== null &&
  extraTradeGroupTypes.includes((g as ExtraTradeGroup).type) &&
  typeof (g as ExtraTradeGroup).enabled === 'boolean' &&
  Array.isArray((g as ExtraTradeGroup).filters) &&
  (g as ExtraTradeGroup).filters.every(isExtraTradeFilter);

/**
 * Validate stored extra groups, keyed by jewel type. A jewel's entry is kept
 * only when every group in it is well-formed; anything else is dropped.
 */
export const parseExtraTradeGroups = (stored: unknown): { [key: number]: ExtraTradeGroup[] } => {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(stored).filter(([, groups]) => Array.isArray(groups) && groups.every(isExtraTradeGroup))
  );
};

const platformRealms: { [key: string]: string } = {
  PC: '',
  Xbox: 'xbox',
  Playstation: 'sony'
};

// The trade site's listing status filter, in the order it shows them
// (https://www.pathofexile.com/api/trade/data/filters, status_filters).
export const tradeStatuses = [
  { value: 'available', label: 'Instant Buyout and In Person' },
  { value: 'securable', label: 'Instant Buyout' },
  { value: 'onlineleague', label: 'In Person (Online in League)' },
  { value: 'online', label: 'In Person (Online)' },
  { value: 'any', label: 'Any' }
] as const;

export type TradeStatus = (typeof tradeStatuses)[number]['value'];

const defaultTradeStatus: TradeStatus = 'any';

/**
 * Read back a persisted status. `legacyTradersMode` is the value of the
 * retired "Legacy Traders" toggle, which sent `online`; it only applies while
 * no status has been stored yet.
 */
export const resolveTradeStatus = (stored: string | null, legacyTradersMode: string | null): TradeStatus => {
  const known = tradeStatuses.find((s) => s.value === stored);
  if (known) {
    return known.value;
  }

  return legacyTradersMode === 'legacy' ? 'online' : defaultTradeStatus;
};

const max_filter_length = 45;
const max_filters = 4;

const chunk = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
};

interface TradeFilter {
  id: string;
  value: { min: number; max: number };
  disabled?: boolean;
}
interface TradeStatGroup {
  type: 'count';
  value: { min: number };
  filters: TradeFilter[];
  disabled: boolean;
}

interface TradeExtraFilter {
  id: string;
  value: { min?: number; max?: number };
}
interface TradeExtraStatGroup {
  type: ExtraTradeGroup['type'];
  filters: TradeExtraFilter[];
  disabled: boolean;
}

const toTradeExtraFilter = ({ id, min, max }: ExtraTradeFilter): TradeExtraFilter => {
  const value: TradeExtraFilter['value'] = {};
  if (typeof min === 'number' && Number.isFinite(min)) {
    value.min = min;
  }
  if (typeof max === 'number' && Number.isFinite(max)) {
    value.max = max;
  }
  return { id, value };
};

/**
 * How many seeds fit into one trade link.
 *
 * A specific conqueror costs one filter per seed. `null` (any conqueror) costs
 * one filter per conqueror per seed, so capacity drops by the conqueror count.
 */
export const seedsPerQuery = (jewel: number, conqueror: string | null): number => {
  if (conqueror !== null) {
    return max_filter_length * max_filters;
  }

  const conquerors = Object.keys(tradeStatNames[jewel] ?? {});
  return Math.floor(max_filter_length / conquerors.length) * max_filters;
};

/**
 * Build a single trade query. Pass `null` as the conqueror to match a seed on
 * any conqueror — valid only because the conqueror influences nothing but the
 * keystone, so callers must exclude keystones from the search first.
 *
 * Results beyond `seedsPerQuery` are dropped; use `constructQueries` to spread
 * a larger result set across several links.
 *
 * `extraGroups` are appended after the seed groups; empty groups are skipped.
 */
export const constructQuery = <T extends SeedRef>(
  jewel: number,
  conqueror: string | null,
  result: T[],
  status: TradeStatus = defaultTradeStatus,
  extraGroups: ExtraTradeGroup[] = []
) => {
  const max_query_length = max_filter_length * max_filters;

  if (result.length === 0) {
    throw new Error('constructQuery: result must not be empty');
  }
  const conquerors = Object.keys(tradeStatNames[jewel] ?? {});
  if (conquerors.length === 0) {
    throw new Error(`constructQuery: unknown jewel type ${jewel}`);
  }
  if (conqueror !== null && !conquerors.includes(conqueror)) {
    throw new Error(`constructQuery: unknown conqueror "${conqueror}" for jewel ${jewel}`);
  }

  const final_query: TradeStatGroup[] = [];

  if (conqueror === null) {
    // Any conqueror: every stat group ORs each of its seeds across all of the
    // jewel's conqueror stat IDs. A seed's variants must stay together in one
    // group — trade ANDs separate groups, so splitting them would ask for a
    // jewel that is two conquerors at once.
    const seedsPerGroup = Math.floor(max_filter_length / conquerors.length);

    for (const [i, batch] of chunk(result.slice(0, seedsPerGroup * max_filters), seedsPerGroup).entries()) {
      final_query.push({
        type: 'count',
        value: { min: 1 },
        filters: batch.flatMap((r) =>
          conquerors.map((conq) => ({
            id: tradeStatNames[jewel][conq],
            value: { min: r.seed, max: r.seed }
          }))
        ),
        disabled: i != 0
      });
    }
  } else if (result.length === 1) {
    final_query.push({
      type: 'count',
      value: { min: 1 },
      disabled: false,
      filters: conquerors.map((conq) => ({
        id: tradeStatNames[jewel][conq],
        value: { min: result[0].seed, max: result[0].seed },
        disabled: conq != conqueror
      }))
    });
  } else if (result.length <= max_filter_length) {
    // Multi-conqueror compare layout: one stat group per conqueror, only the
    // selected one enabled. The disabled groups stay toggleable in PoE trade
    // so users can quickly compare seed coverage across conquerors.
    for (const conq of conquerors) {
      final_query.push({
        type: 'count',
        value: { min: 1 },
        filters: result.map((r) => ({
          id: tradeStatNames[jewel][conq],
          value: { min: r.seed, max: r.seed }
        })),
        disabled: conq != conqueror
      });
    }
  } else {
    // Selected-conqueror deep-dive: too many matches to compare against
    // other conquerors meaningfully, so chunk the selected conqueror's seeds
    // into full stat groups, at most 4 and never an empty one. First group
    // enabled, rest toggleable.
    const selectedId = tradeStatNames[jewel][conqueror];
    for (const [i, batch] of chunk(result.slice(0, max_query_length), max_filter_length).entries()) {
      final_query.push({
        type: 'count',
        value: { min: 1 },
        filters: batch.map((r) => ({
          id: selectedId,
          value: { min: r.seed, max: r.seed }
        })),
        disabled: i != 0
      });
    }
  }

  return {
    query: {
      status: { option: status },
      stats: [
        ...final_query,
        ...extraGroups
          .filter((g) => g.filters.length > 0)
          .map(
            (g): TradeExtraStatGroup => ({
              type: g.type,
              filters: g.filters.map(toTradeExtraFilter),
              disabled: !g.enabled
            })
          )
      ]
    },
    sort: { price: 'asc' }
  };
};

export type TradeQuery = ReturnType<typeof constructQuery>;

/**
 * Split a result set across as many trade links as it takes to cover every
 * seed. One query is the common case; anything past `seedsPerQuery` used to be
 * silently truncated (issues #7, #14).
 */
export const constructQueries = <T extends SeedRef>(
  jewel: number,
  conqueror: string | null,
  results: T[],
  status: TradeStatus = defaultTradeStatus,
  extraGroups: ExtraTradeGroup[] = []
): TradeQuery[] =>
  chunk(results, seedsPerQuery(jewel, conqueror)).map((batch) =>
    constructQuery(jewel, conqueror, batch, status, extraGroups)
  );

/** Header of the trade links list, e.g. "22 links · 3,822 seeds · 3 opened". */
export const batchesSummary = (links: number, seeds: number, opened: number): string =>
  [`${links} links`, `${seeds.toLocaleString('en-US')} seeds`, ...(opened > 0 ? [`${opened} opened`] : [])].join(' · ');

export const tradeUrl = (platform: string, league: string): string => {
  if (!platform || typeof platform !== 'string') {
    platform = 'PC';
  }

  if (!league || typeof league !== 'string') {
    league = 'Standard';
  }

  const realm = platformRealms[platform] ?? platform.toLowerCase();
  return `https://www.pathofexile.com/trade/search${realm ? `/${realm}` : ''}/${encodeURIComponent(league)}`;
};

export const openQuery = (query: TradeQuery, platform: string, league: string) => {
  const url = new URL(tradeUrl(platform, league));
  url.searchParams.set('q', JSON.stringify(query));

  console.log('opening trade', url);

  window.open(url, '_blank');
};

export const openTrade = <T extends SeedRef>(
  jewel: number,
  conqueror: string | null,
  results: T[],
  platform: string,
  league: string,
  status: TradeStatus = defaultTradeStatus,
  extraGroups: ExtraTradeGroup[] = []
) => openQuery(constructQuery(jewel, conqueror, results, status, extraGroups), platform, league);
