import type { AimagRecord, EraDefinition, BorderCertainty } from '../types/atlas';

export interface TimelineTick {
  id: string;
  label: string;
  year: number;
  isCentury: boolean;
}

export const TIMELINE_TICKS: TimelineTick[] = [
  { id: 'c21', label: 'XXI зуун', year: 2026, isCentury: true },
  { id: 'c20', label: 'XX зуун', year: 1950, isCentury: true },
  { id: 'c19', label: 'XIX зуун', year: 1850, isCentury: true },
  { id: 'c18', label: 'XVIII зуун', year: 1750, isCentury: true },
  { id: 'c17', label: 'XVII зуун', year: 1650, isCentury: true },
  { id: 'c16', label: 'XVI зуун', year: 1550, isCentury: true },
  { id: 'c15', label: 'XV зуун', year: 1450, isCentury: true },
  { id: 'c14', label: 'XIV зуун', year: 1350, isCentury: true },
  { id: 'c13', label: 'XIII зуун', year: 1206, isCentury: true },
  { id: 'c12', label: 'XII зуун', year: 1150, isCentury: true },
  { id: 'c11', label: 'XI зуун', year: 1050, isCentury: true },
  { id: 'c10', label: 'X зуун', year: 950, isCentury: true },
  { id: 'c9', label: 'IX зуун', year: 850, isCentury: true },
  { id: 'c8', label: 'VIII зуун', year: 750, isCentury: true },
  { id: 'c7', label: 'VII зуун', year: 650, isCentury: true },
  { id: 'c6', label: 'VI зуун', year: 552, isCentury: true },
  { id: 'c5', label: 'V зуун', year: 450, isCentury: true },
  { id: 'c4', label: 'IV зуун', year: 350, isCentury: true },
  { id: 'c3', label: 'III зуун', year: 250, isCentury: true },
  { id: 'c2', label: 'II зуун', year: 150, isCentury: true },
  { id: 'c1', label: 'I зуун', year: 50, isCentury: true },
  { id: 'bce100', label: 'МЭӨ 100', year: -100, isCentury: false },
  { id: 'bce500', label: 'МЭӨ 500', year: -500, isCentury: false },
  { id: 'bce1000', label: 'МЭӨ 1000', year: -1000, isCentury: false },
  { id: 'bce2000', label: 'МЭӨ 2000', year: -2000, isCentury: false },
  { id: 'bce3000', label: 'МЭӨ 3000', year: -3000, isCentury: false },
  { id: 'bce5000', label: 'МЭӨ 5000', year: -5000, isCentury: false },
];

export const QUICK_YEAR_PRESETS: { label: string; year: number }[] = [
  { label: 'МЭ 1206 он', year: 1206 },
  { label: 'МЭ 1271 он', year: 1271 },
  { label: 'МЭ 1368 он', year: 1368 },
  { label: 'МЭӨ 209 он', year: -209 },
];

/**
 * Parses user-entered historical year text in Mongolian or numeric form.
 * Supports: "1206", "МЭ 1206 он", "МЭӨ 209 он", "-209", "209 BC", "209 BCE".
 */
export function parseHistoricalYear(input: string): number | null {
  const cleaned = input.trim().toUpperCase().replace(/,/g, '');
  if (!cleaned) return null;

  const isBCE =
    cleaned.includes('МЭӨ') ||
    cleaned.includes('BCE') ||
    cleaned.includes('BC') ||
    cleaned.startsWith('-');

  const digitsMatch = cleaned.match(/\d+/);
  if (!digitsMatch) return null;

  const absValue = Number.parseInt(digitsMatch[0], 10);
  if (!Number.isFinite(absValue) || absValue === 0) return null;
  if (absValue > 10000) return null;

  if (isBCE) {
    return -absValue;
  }
  if (absValue > 2026) return null;
  return absValue;
}

export function formatHistoricalYear(year: number): string {
  if (year < 0) {
    return `МЭӨ ${Math.abs(year)} он`;
  }
  return `МЭ ${year} он`;
}

export function getCenturyLabel(year: number): string {
  if (year < 0) {
    const century = Math.ceil(Math.abs(year) / 100);
    return `МЭӨ ${toRoman(century)} зуун`;
  }
  const century = Math.ceil(year / 100);
  return `${toRoman(century)} зуун`;
}

export function toRoman(num: number): string {
  const pairs: [number, string][] = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let remaining = Math.max(1, Math.min(399, Math.floor(num)));
  let result = '';
  for (const [value, symbol] of pairs) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

export function resolveEraForYear(year: number, eras: EraDefinition[]): EraDefinition | null {
  if (eras.length === 0) return null;
  const direct = eras.find((era) => year >= era.yearStart && year <= era.yearEnd);
  if (direct) return direct;
  return null;
}

export function getCertaintyMeta(certainty: BorderCertainty): {
  label: string;
  description: string;
  isDashed: boolean;
} {
  switch (certainty) {
    case 'documented':
      return {
        label: 'Баримтаар тогтоогдсон хил',
        description: 'Түүхэн сурвалж, гэрээ хэлэлцээр болон орчин үеийн зураг зүйн мэдээлэлд тулгуурлав.',
        isDashed: false,
      };
    case 'approximate':
      return {
        label: 'Таамагласан түүхэн хил',
        description: 'Эртний сурвалжид үндэслэсэн ойролцоо хүрээ бөгөөд тухайн үед орчин үеийн хатуу хил байгаагүй.',
        isDashed: true,
      };
    case 'research_zone':
      return {
        label: 'Судалгааны соёлын бүс',
        description: 'Археологийн олдвор, булш, хөшөө дурсгалын тархалтын хүрээгээр тэмдэглэсэн бүс нутаг.',
        isDashed: true,
      };
    case 'unmapped':
      return {
        label: 'Түүхэн зураг оруулаагүй',
        description: 'Энэ үеийн баталгаатай газарзүйн зураг хараахан нэмэгдээгүй тул зохиомол хил зураагүй.',
        isDashed: true,
      };
  }
}

export function pickRandomAimagId(
  aimags: Pick<AimagRecord, 'id'>[],
  excludeId?: string | null,
  rng: () => number = Math.random
): string {
  const onlyAimags = aimags.filter((a) => a.id !== 'MN-1');
  const pool = onlyAimags.length > 0 ? onlyAimags : aimags;
  const filtered = excludeId && pool.length > 1 ? pool.filter((a) => a.id !== excludeId) : pool;
  const idx = Math.floor(rng() * filtered.length) % filtered.length;
  return filtered[idx].id;
}
