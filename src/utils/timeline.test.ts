import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseHistoricalYear,
  formatHistoricalYear,
  getCenturyLabel,
  resolveEraForYear,
  pickRandomAimagId,
  getCertaintyMeta,
} from './timeline';
import type { EraDefinition } from '../types/atlas';

const sampleEras: EraDefinition[] = [
  {
    id: 'modern',
    label: 'XXI зуун',
    shortLabel: 'XXI',
    yearStart: 1990,
    yearEnd: 2026,
    displayYear: 2026,
    scriptTitle: 'Монгол Улс',
    mongoliaTitle: 'Орчин үеийн Монгол Улс',
    mongoliaSummary: '',
    worldTitle: '',
    worldSummary: '',
    parallelComparison: { mongolia: '', world: '' },
    certainty: 'documented',
    mapMode: 'modern_aimags',
    polities: [],
    worldPolities: [],
    markers: [],
    worldMarkers: [],
    tradeRoutes: [],
  },
  {
    id: 'mongol-empire',
    label: 'XIII зуун',
    shortLabel: 'XIII',
    yearStart: 1200,
    yearEnd: 1299,
    displayYear: 1206,
    scriptTitle: 'Их Монгол Улс',
    mongoliaTitle: 'Монголын эзэнт гүрэн',
    mongoliaSummary: '',
    worldTitle: '',
    worldSummary: '',
    parallelComparison: { mongolia: '', world: '' },
    certainty: 'approximate',
    mapMode: 'historical_polities',
    polities: [],
    worldPolities: [],
    markers: [],
    worldMarkers: [],
    tradeRoutes: [],
  },
  {
    id: 'xiongnu',
    label: 'МЭӨ III–I зуун',
    shortLabel: 'МЭӨ 209',
    yearStart: -250,
    yearEnd: -1,
    displayYear: -209,
    scriptTitle: 'Хүннү улс',
    mongoliaTitle: 'Хүннүгийн эзэнт гүрэн',
    mongoliaSummary: '',
    worldTitle: '',
    worldSummary: '',
    parallelComparison: { mongolia: '', world: '' },
    certainty: 'approximate',
    mapMode: 'historical_polities',
    polities: [],
    worldPolities: [],
    markers: [],
    worldMarkers: [],
    tradeRoutes: [],
  },
];

test('parseHistoricalYear handles CE, BCE, Mongolian text, and invalid inputs', () => {
  assert.equal(parseHistoricalYear('1206'), 1206);
  assert.equal(parseHistoricalYear('МЭ 1271 он'), 1271);
  assert.equal(parseHistoricalYear('МЭӨ 209 он'), -209);
  assert.equal(parseHistoricalYear('-500'), -500);
  assert.equal(parseHistoricalYear('1368'), 1368);
  assert.equal(parseHistoricalYear(''), null);
  assert.equal(parseHistoricalYear('abc'), null);
  assert.equal(parseHistoricalYear('0'), null);
  assert.equal(parseHistoricalYear('2500'), null);
});

test('formatHistoricalYear and getCenturyLabel format BCE and CE correctly', () => {
  assert.equal(formatHistoricalYear(1206), 'МЭ 1206 он');
  assert.equal(formatHistoricalYear(-209), 'МЭӨ 209 он');
  assert.equal(getCenturyLabel(1206), 'XIII зуун');
  assert.equal(getCenturyLabel(2026), 'XXI зуун');
  assert.equal(getCenturyLabel(-209), 'МЭӨ III зуун');
});

test('resolveEraForYear returns matching era or null when unmapped', () => {
  assert.equal(resolveEraForYear(1206, sampleEras)?.id, 'mongol-empire');
  assert.equal(resolveEraForYear(-209, sampleEras)?.id, 'xiongnu');
  assert.equal(resolveEraForYear(2026, sampleEras)?.id, 'modern');
  assert.equal(resolveEraForYear(-3000, sampleEras), null);
});

test('pickRandomAimagId excludes Ulaanbaatar and previously selected aimag', () => {
  const list = [{ id: 'MN-039' }, { id: 'MN-055' }, { id: 'MN-1' }];
  assert.equal(pickRandomAimagId(list, 'MN-039', () => 0.1), 'MN-055');
  assert.equal(pickRandomAimagId(list, 'MN-055', () => 0.9), 'MN-039');
});

test('getCertaintyMeta marks approximate and research zones as dashed', () => {
  assert.equal(getCertaintyMeta('documented').isDashed, false);
  assert.equal(getCertaintyMeta('approximate').isDashed, true);
  assert.equal(getCertaintyMeta('research_zone').isDashed, true);
  assert.equal(getCertaintyMeta('unmapped').isDashed, true);
});
