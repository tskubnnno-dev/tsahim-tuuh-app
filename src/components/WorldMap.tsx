import { useMemo, useRef, useState } from 'react';
import { geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw, Map as MapIcon } from 'lucide-react';
import type { EraDefinition, MapMarkerPoint } from '../types/atlas';
import { createWorldProjection, lineToPath, polygonToPath } from '../utils/geoMap';
import { formatHistoricalYear, getCertaintyMeta } from '../utils/timeline';

interface WorldMapProps {
  era: EraDefinition;
  selectedYear: number;
  onSwitchToMongolia?: () => void;
}

const VIEW_WIDTH = 1040;
const VIEW_HEIGHT = 560;

export function WorldMap({ era, selectedYear, onSwitchToMongolia }: WorldMapProps) {
  const [hoveredPolity, setHoveredPolity] = useState<string | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<MapMarkerPoint | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;
    // Exclude Antarctica (id '010') to mirror the clean composition of IMG_1562.png
    return {
      ...fc,
      features: fc.features.filter((f) => String(f.id) !== '010'),
    };
  }, []);

  const projection = useMemo(() => createWorldProjection(VIEW_WIDTH, VIEW_HEIGHT), []);
  const pathGen = useMemo(() => geoPath(projection), [projection]);

  const activePolityObj = hoveredPolity
    ? era.worldPolities.find((p) => p.id === hoveredPolity)
    : null;

  const handleZoom = (delta: number) => {
    setZoom((z) => Math.max(0.9, Math.min(4.5, Number((z + delta).toFixed(2)))));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-interactive="true"]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    setPan({
      x: Math.max(-440, Math.min(440, dragRef.current.origX + (e.clientX - dragRef.current.startX))),
      y: Math.max(-260, Math.min(260, dragRef.current.origY + (e.clientY - dragRef.current.startY))),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="relative w-full bg-[#252525] border border-[#d4a85a]/15 overflow-hidden select-none">
      {/* Top bar inside the charcoal map canvas — wraps cleanly on mobile */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 pt-3.5 pb-1">
        <div className="pointer-events-none flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-[11px] tracking-[0.08em] text-[#d4a85a] tabular-nums shrink-0">
            {formatHistoricalYear(selectedYear)}
          </span>
          <span className="text-[#9c968b]/50" aria-hidden="true">·</span>
          <span className="text-xs font-medium text-[#e7e1d5] truncate max-w-[260px] sm:max-w-md">
            {era.worldTitle}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {onSwitchToMongolia && (
            <button
              type="button"
              onClick={onSwitchToMongolia}
              aria-label="Монголын газрын зураг руу буцах"
              className="inline-flex h-8 items-center gap-1.5 border border-[#d4a85a]/35 bg-black/75 px-2.5 text-[11px] font-medium text-[#f2d58e] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:bg-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
              <span>Монгол</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleZoom(0.35)}
            aria-label="Дэлхийн газрын зураг томруулах"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.35)}
            aria-label="Дэлхийн газрын зураг жижигрүүлэх"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Харагдац сэргээх"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Exact IMG_1562.png aesthetic: Dark charcoal #252525 + metallic copper-gold thin coastlines */}
      <div className="relative h-[400px] sm:h-[520px] lg:h-[580px] w-full">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          role="img"
          aria-label={`Дэлхийн түүхийн газрын зураг — ${era.worldTitle}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={(e) => {
            e.preventDefault();
            handleZoom(e.deltaY < 0 ? 0.22 : -0.22);
          }}
        >
          <defs>
            <linearGradient id="world-gold-stroke" x1="0%" y1="60%" x2="100%" y2="30%">
              <stop offset="0%" stopColor="#945a2f" />
              <stop offset="35%" stopColor="#c98e4c" />
              <stop offset="62%" stopColor="#f0d38c" />
              <stop offset="100%" stopColor="#9a6435" />
            </linearGradient>
            <filter id="world-gold-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#252525" />

          <g
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) translate(${VIEW_WIDTH / 2}px, ${VIEW_HEIGHT / 2}px) scale(${zoom}) translate(${-VIEW_WIDTH / 2}px, ${-VIEW_HEIGHT / 2}px)`,
              transition: dragRef.current.active ? 'none' : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Base world continents in pure charcoal with fine metallic copper-gold lines */}
            <g>
              {countries.features.map((f, idx) => {
                const isMongolia = String(f.id) === '496';
                return (
                  <path
                    key={f.id ?? idx}
                    d={pathGen(f) || ''}
                    fill={isMongolia && era.mapMode === 'modern_aimags' ? '#362d1c' : '#252525'}
                    stroke={isMongolia ? '#f2d58e' : 'url(#world-gold-stroke)'}
                    strokeWidth={isMongolia ? 1.55 : 0.72}
                    strokeLinejoin="round"
                  />
                );
              })}
            </g>

            {/* Historical empire overlays */}
            {era.worldPolities.map((polity) => {
              const d = polygonToPath(polity.coordinates, projection);
              const meta = getCertaintyMeta(polity.certainty);
              const isHovered = hoveredPolity === polity.id;
              const labelPos = polity.labelCoord ? projection(polity.labelCoord) : null;
              return (
                <g key={polity.id}>
                  <path
                    d={d}
                    data-interactive="true"
                    fill={isHovered ? 'rgba(212, 168, 90, 0.24)' : 'rgba(212, 168, 90, 0.11)'}
                    stroke={isHovered ? '#f9e6ad' : '#e0b868'}
                    strokeWidth={isHovered ? 1.8 : 1.15}
                    strokeDasharray={meta.isDashed ? '5 4' : undefined}
                    filter={isHovered ? 'url(#world-gold-glow)' : undefined}
                    onMouseEnter={() => setHoveredPolity(polity.id)}
                    onMouseLeave={() => setHoveredPolity(null)}
                    className="cursor-pointer transition-colors"
                  />
                  {labelPos && (
                    <text
                      x={labelPos[0]}
                      y={labelPos[1]}
                      textAnchor="middle"
                      fill={isHovered ? '#ffffff' : '#f2d58e'}
                      fontSize={10.5}
                      fontWeight={600}
                      className="pointer-events-none"
                      style={{ fontFamily: 'Cormorant Garamond, Georgia, serif' }}
                    >
                      {polity.name}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Trade routes (Silk Road / Tea Road) */}
            {era.tradeRoutes.map((route) => {
              const d = lineToPath(route.points, projection);
              return (
                <path
                  key={route.id}
                  d={d}
                  fill="none"
                  stroke="#f2d58e"
                  strokeWidth={1.1}
                  strokeDasharray="3 4"
                  strokeOpacity={0.78}
                  className="pointer-events-none"
                />
              );
            })}

            {/* World historical capitals / cities */}
            {era.worldMarkers.map((marker) => {
              const pos = projection([marker.lon, marker.lat]);
              if (!pos) return null;
              const isActive = hoveredMarker?.id === marker.id;
              return (
                <g
                  key={marker.id}
                  data-interactive="true"
                  transform={`translate(${pos[0]}, ${pos[1]})`}
                  onMouseEnter={() => setHoveredMarker(marker)}
                  onMouseLeave={() => setHoveredMarker(null)}
                  className="cursor-pointer"
                >
                  <circle r={isActive ? 6.5 : 3.8} fill="#f2d58e" fillOpacity={0.3} />
                  <circle r={isActive ? 3.2 : 2.3} fill="#f9e6ad" stroke="#1b1b1b" strokeWidth={0.8} />
                  <text
                    x={6}
                    y={-4}
                    fontSize={9}
                    fill={isActive ? '#ffffff' : '#ead4a2'}
                    fontWeight={500}
                    style={{ fontFamily: 'Manrope, sans-serif' }}
                  >
                    {marker.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Bottom calligraphic caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center text-center">
          <span className="font-script text-3xl sm:text-4xl gold-text-gradient tracking-wide">
            Дэлхий · {formatHistoricalYear(selectedYear)}
          </span>
        </div>

        {(hoveredMarker || activePolityObj) && (
          <div className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-xs border border-[#d4a85a]/30 bg-black/85 px-3 py-2 backdrop-blur-sm">
            {hoveredMarker ? (
              <>
                <p className="text-xs font-semibold text-[#f2d58e]">{hoveredMarker.name}</p>
                <p className="mt-0.5 text-[11px] text-[#c6c0b4]">{hoveredMarker.description}</p>
              </>
            ) : activePolityObj ? (
              <>
                <p className="text-xs font-semibold text-[#f2d58e]">{activePolityObj.name}</p>
                <p className="mt-0.5 text-[11px] text-[#c6c0b4]">{activePolityObj.description}</p>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
