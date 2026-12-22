import { geoArea, geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, Position } from 'geojson';
import rawMongolia from '../data/mongolia-aimags-raw.json';

export interface AimagFeatureProps {
  shapeName: string;
  shapeISO: string;
  shapeID?: string;
}

function rewindRing(ring: Position[], shouldBeCounterClockwise: boolean): Position[] {
  const testFeature: Feature<Geometry> = {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [ring] },
  };
  const area = geoArea(testFeature);
  // In d3-geo, a small polygon (< hemisphere, 2*PI steradians) has CW winding in GeoJSON.
  // If area > 2*PI, the ring is inverted and must be reversed.
  const isInverted = area > 2 * Math.PI;
  if ((!shouldBeCounterClockwise && isInverted) || (shouldBeCounterClockwise && !isInverted)) {
    return [...ring].reverse();
  }
  return ring;
}

function rewindGeometry(geometry: Geometry): Geometry {
  if (geometry.type === 'Polygon') {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map((ring, idx) => rewindRing(ring, idx > 0)),
    };
  }
  if (geometry.type === 'MultiPolygon') {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map((poly) =>
        poly.map((ring, idx) => rewindRing(ring, idx > 0))
      ),
    };
  }
  return geometry;
}

function rewindFeatureCollection(
  fc: FeatureCollection<Geometry, AimagFeatureProps>
): FeatureCollection<Geometry, AimagFeatureProps> {
  return {
    ...fc,
    features: fc.features.map((f) => ({
      ...f,
      geometry: rewindGeometry(f.geometry),
    })),
  };
}

export const mongoliaGeoJson = rewindFeatureCollection(
  rawMongolia as unknown as FeatureCollection<Geometry, AimagFeatureProps>
);

export const AIMAG_MN_NAMES: Record<string, string> = {
  'MN-071': 'Баян-Өлгий',
  'MN-046': 'Увс',
  'MN-043': 'Ховд',
  'MN-057': 'Завхан',
  'MN-065': 'Говь-Алтай',
  'MN-041': 'Хөвсгөл',
  'MN-073': 'Архангай',
  'MN-069': 'Баянхонгор',
  'MN-067': 'Булган',
  'MN-035': 'Орхон',
  'MN-049': 'Сэлэнгэ',
  'MN-037': 'Дархан-Уул',
  'MN-055': 'Өвөрхангай',
  'MN-059': 'Дундговь',
  'MN-053': 'Өмнөговь',
  'MN-047': 'Төв',
  'MN-1': 'Улаанбаатар',
  'MN-064': 'Говьсүмбэр',
  'MN-039': 'Хэнтий',
  'MN-063': 'Дорноговь',
  'MN-051': 'Сүхбаатар',
  'MN-061': 'Дорнод',
};

// Small manual label offsets (in SVG px on 1040x590 canvas) to prevent collisions
// around Ulaanbaatar, Töv, Orkhon, Darkhan-Uul, and Govisumber.
export const AIMAG_LABEL_OFFSETS: Record<string, [number, number]> = {
  'MN-035': [-14, -12], // Orkhon
  'MN-037': [18, -14], // Darkhan-Uul
  'MN-049': [0, -14], // Selenge
  'MN-1': [0, -4], // Ulaanbaatar
  'MN-047': [-22, 22], // Töv
  'MN-064': [20, 4], // Govisumber
  'MN-055': [-4, 4], // Övörkhangai
  'MN-067': [-4, 10], // Bulgan
  'MN-059': [0, 4], // Dundgovi
  'MN-039': [10, 6], // Khentii
  'MN-063': [0, 6], // Dornogovi
  'MN-071': [0, 8], // Bayan-Ölgii
};

export function createMongoliaProjection(width: number, height: number, padding = 48): GeoProjection {
  return geoMercator().fitExtent(
    [
      [padding + 24, padding + 14],
      [width - padding - 24, height - padding - 68],
    ],
    mongoliaGeoJson
  );
}

export function createRegionalHistoryProjection(
  width: number,
  height: number,
  boundsGeoJson: FeatureCollection<Geometry> | Geometry,
  padding = 54
): GeoProjection {
  return geoMercator().fitExtent(
    [
      [padding, padding],
      [width - padding, height - padding - 60],
    ],
    boundsGeoJson
  );
}

export function createWorldProjection(width: number, height: number): GeoProjection {
  return geoNaturalEarth1()
    .scale(width / 5.75)
    .translate([width / 2, height / 2 - 12]);
}

export function polygonToPath(
  coordinates: [number, number][],
  projection: GeoProjection
): string {
  const closed =
    coordinates.length > 2 &&
    (coordinates[0][0] !== coordinates[coordinates.length - 1][0] ||
      coordinates[0][1] !== coordinates[coordinates.length - 1][1])
      ? [...coordinates, coordinates[0]]
      : coordinates;

  const woundRing = rewindRing(closed, false);

  const feature = {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'Polygon' as const,
      coordinates: [woundRing],
    },
  };
  const pathGen = geoPath(projection);
  return pathGen(feature) || '';
}

export function lineToPath(
  points: [number, number][],
  projection: GeoProjection
): string {
  const feature = {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: points,
    },
  };
  const pathGen = geoPath(projection);
  return pathGen(feature) || '';
}
