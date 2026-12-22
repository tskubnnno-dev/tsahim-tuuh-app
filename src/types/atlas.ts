export type NavTab = 'home' | 'map' | 'archive' | 'academy' | 'profile';

export type MapScope = 'mongolia' | 'world';

export type BorderCertainty = 'documented' | 'approximate' | 'research_zone' | 'unmapped';

export interface SourceRef {
  title: string;
  url?: string;
  note?: string;
}

export interface SumRecord {
  id: string;
  name: string;
  historicalNote: string;
  ancientSite?: string;
  keyMonument?: string;
  isPlaceholder?: boolean;
}

export interface HistoricalFigure {
  id: string;
  name: string;
  role: string;
  lifespan: string;
  portraitUrl?: string;
  aimagId: string;
  aimagName: string;
  sumName?: string;
  biography: string;
  deeds: string[];
  legacy: string;
  relationToAimag: string;
  source?: string;
}

export interface ArtifactRecord {
  id: string;
  name: string;
  imageUrl?: string;
  aimagId: string;
  aimagName: string;
  sumName: string;
  discoveredYear: string;
  period: string;
  description: string;
  significance: string;
  source?: string;
}

export interface MonumentRecord {
  id: string;
  name: string;
  type: 'monument' | 'tomb' | 'city' | 'inscription';
  location: string;
  period: string;
  description: string;
  imageUrl?: string;
}

export interface HistoricalEvent {
  yearLabel: string;
  yearNum: number;
  title: string;
  description: string;
}

export interface AimagRecord {
  id: string; // e.g. 'MN-039'
  name: string;
  englishName: string;
  center: string;
  establishedYear?: string;
  totalSumsCount: number;
  isFeatured: boolean;
  shortHistory: string;
  ancientName: string;
  geographyHistory: string;
  ethnicGroups: string[];
  ethnicOriginMigration: string;
  historicalInscriptions: string[];
  figures: HistoricalFigure[];
  artifacts: ArtifactRecord[];
  monuments: MonumentRecord[];
  events: HistoricalEvent[];
  sums: SumRecord[];
  sources: SourceRef[];
}

export interface HistoricalPolityPolygon {
  id: string;
  name: string;
  subtitle?: string;
  coordinates: [number, number][]; // [lon, lat]
  labelCoord?: [number, number];
  certainty: BorderCertainty;
  fillOpacity?: number;
  description: string;
}

export interface MapMarkerPoint {
  id: string;
  name: string;
  type: 'capital' | 'ancient_city' | 'battle' | 'archaeology';
  lon: number;
  lat: number;
  description: string;
}

export interface TradeRouteLine {
  id: string;
  name: string;
  points: [number, number][]; // [lon, lat]
}

export interface EraDefinition {
  id: string;
  label: string;
  shortLabel: string;
  yearStart: number; // negative for BCE
  yearEnd: number;
  displayYear: number;
  scriptTitle: string;
  mongoliaTitle: string;
  mongoliaSummary: string;
  worldTitle: string;
  worldSummary: string;
  parallelComparison: {
    mongolia: string;
    world: string;
  };
  certainty: BorderCertainty;
  mapMode: 'modern_aimags' | 'historical_polities' | 'unmapped';
  referenceImageUrl?: string;
  referenceCaption?: string;
  polities: HistoricalPolityPolygon[];
  worldPolities: HistoricalPolityPolygon[];
  markers: MapMarkerPoint[];
  worldMarkers: MapMarkerPoint[];
  tradeRoutes: TradeRouteLine[];
}

export type ArchiveCategory = 'map' | 'figure' | 'artifact' | 'monument';

export interface ArchiveEntry {
  id: string;
  title: string;
  category: ArchiveCategory;
  imageUrl?: string;
  location: string;
  aimagId?: string;
  sumName?: string;
  period: string;
  yearNum?: number;
  description: string;
  source: string;
  sourceUrl?: string;
  isUserCreated?: boolean;
}

export interface AiHistoryResponse {
  answer: string;
  certaintyNote: string;
  sources: { title: string; type: string; note: string }[];
  suggestedYear: number;
  followUpQuestions: string[];
}
