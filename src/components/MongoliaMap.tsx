import { useMemo, useRef, useState } from 'react';
import { geoPath } from 'd3-geo';
import { ZoomIn, ZoomOut, RotateCcw, ImageIcon, Globe2, UploadCloud } from 'lucide-react';
import type { EraDefinition, MapMarkerPoint } from '../types/atlas';
import {
  AIMAG_LABEL_OFFSETS,
  AIMAG_MN_NAMES,
  createMongoliaProjection,
  lineToPath,
  mongoliaGeoJson,
  polygonToPath,
} from '../utils/geoMap';
import { formatHistoricalYear, getCertaintyMeta } from '../utils/timeline';

interface MongoliaMapProps {
  era: EraDefinition;
  selectedYear: number;
  selectedAimagId: string | null;
  highlightedAimagId?: string | null;
  showLabels?: boolean;
  onSelectAimag: (aimagId: string) => void;
  onSwitchToWorld?: () => void;
  onOpenReferenceMap?: (imageUrl: string, caption: string) => void;
  onGoToUpload?: () => void;
  compact?: boolean;
}

const VIEW_WIDTH = 1040;
const VIEW_HEIGHT = 590;

export function MongoliaMap({
  era,
  selectedYear,
  selectedAimagId,
  highlightedAimagId,
  showLabels = true,
  onSelectAimag,
  onSwitchToWorld,
  onOpenReferenceMap,
  onGoToUpload,
  compact = false,
}: MongoliaMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<MapMarkerPoint | null>(null);
  const [hoveredPolity, setHoveredPolity] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const projection = useMemo(
    () => createMongoliaProjection(VIEW_WIDTH, VIEW_HEIGHT, compact ? 40 : 54),
    [compact]
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  // Historical projection widens view slightly so Xiongnu / Mongol heartland context fits cleanly
  const historicalProjection = useMemo(() => {
    const padding = compact ? 34 : 46;
    const allPoints: [number, number][] = [];
    for (const p of era.polities) {
      allPoints.push(...p.coordinates);
    }
    if (allPoints.length < 3) {
      return projection;
    }
    const minLon = Math.min(...allPoints.map((c) => c[0]), 86);
    const maxLon = Math.max(...allPoints.map((c) => c[0]), 120);
    const minLat = Math.min(...allPoints.map((c) => c[1]), 41);
    const maxLat = Math.max(...allPoints.map((c) => c[1]), 52.5);

    const bboxFeature = {
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'Polygon' as const,
        coordinates: [
          [
            [minLon, minLat],
            [minLon, maxLat],
            [maxLon, maxLat],
            [maxLon, minLat],
            [minLon, minLat],
          ],
        ],
      },
    };
    return createMongoliaProjection(VIEW_WIDTH, VIEW_HEIGHT, padding).fitExtent(
      [
        [padding + 24, padding + 14],
        [VIEW_WIDTH - padding - 24, VIEW_HEIGHT - padding - 68],
      ],
      bboxFeature
    );
  }, [compact, era.polities, projection]);

  const activeProjection = era.mapMode === 'modern_aimags' ? projection : historicalProjection;
  const activePathGen = useMemo(() => geoPath(activeProjection), [activeProjection]);

  const aimagPaths = useMemo(() => {
    return mongoliaGeoJson.features.map((feature) => {
      const iso = feature.properties.shapeISO;
      const mnName = AIMAG_MN_NAMES[iso] || feature.properties.shapeName;
      const d = activePathGen(feature) || '';
      const centroid = activePathGen.centroid(feature);
      const offset = AIMAG_LABEL_OFFSETS[iso] || [0, 0];
      return {
        iso,
        name: mnName,
        d,
        cx: Number.isFinite(centroid[0]) ? centroid[0] + offset[0] : 0,
        cy: Number.isFinite(centroid[1]) ? centroid[1] + offset[1] : 0,
        isCapital: iso === 'MN-1',
        isSmall: iso === 'MN-1' || iso === 'MN-035' || iso === 'MN-037' || iso === 'MN-064',
      };
    });
  }, [activePathGen]);

  const certainty = getCertaintyMeta(era.certainty);

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.85, Math.min(4.2, Number((prev + delta).toFixed(2)))));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-interactive="true"]')) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setPan({
      x: Math.max(-420, Math.min(420, dragState.current.origX + dx)),
      y: Math.max(-260, Math.min(260, dragState.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    handleZoom(e.deltaY < 0 ? 0.22 : -0.22);
  };

  const activeAimagLabel = hoveredId
    ? AIMAG_MN_NAMES[hoveredId]
    : selectedAimagId
      ? AIMAG_MN_NAMES[selectedAimagId]
      : null;

  const activePolityObj = hoveredPolity ? era.polities.find((p) => p.id === hoveredPolity) : null;

  return (
    <div className="relative w-full bg-[#252525] border border-[#d4a85a]/15 overflow-hidden select-none">
      {/* Top bar inside the charcoal map canvas — wraps cleanly on narrow mobile viewports */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 pt-3.5 pb-1">
        <div className="pointer-events-none flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-[11px] tracking-[0.08em] text-[#d4a85a] tabular-nums shrink-0">
            {formatHistoricalYear(selectedYear)}
          </span>
          {era.mapMode !== 'unmapped' && (
            <>
              <span className="text-[#9c968b]/50" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-[#e7e1d5] truncate max-w-[260px] sm:max-w-md">
                {era.mongoliaTitle}
              </span>
            </>
          )}
          {era.certainty !== 'documented' && (
            <>
              <span className="text-[#9c968b]/50" aria-hidden="true">·</span>
              <span className="text-[11px] text-[#c8a767]">{certainty.label}</span>
            </>
          )}
        </div>

        {/* Compact interactive controls */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {onSwitchToWorld && (
            <button
              type="button"
              onClick={onSwitchToWorld}
              aria-label="Дэлхийн газрын зураг руу шилжих"
              className="inline-flex h-8 items-center gap-1.5 border border-[#d4a85a]/35 bg-black/75 px-2.5 text-[11px] font-medium text-[#f2d58e] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:bg-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe2 className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
              <span>Дэлхий</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleZoom(0.35)}
            aria-label="Газрын зураг томруулах"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.35)}
            aria-label="Газрын зураг жижигрүүлэх"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Газрын зургийн харагдацыг сэргээх"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#d4a85a]/30 bg-black/75 text-[#d4a85a] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:text-[#f2d58e] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main map canvas matching IMG_1557.png: pure #252525 charcoal backdrop with copper-gold outlines */}
      {era.mapMode === 'unmapped' ? (
        <div className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${compact ? 'h-[360px]' : 'h-[430px] sm:h-[520px]'}`}>
          <div className="flex h-16 w-16 items-center justify-center border border-dashed border-[#d4a85a]/40 bg-[#1e1e1e]">
            <UploadCloud className="h-7 w-7 text-[#d4a85a]/75" strokeWidth={1.4} aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f2d58e]">
              Түүхэн зураг хараахан оруулаагүй
            </h2>
            <p className="text-sm leading-relaxed text-[#a8a296]">
              {formatHistoricalYear(selectedYear)} орчмын баталгаатай газарзүйн хил хязгаарын мэдээлэл одоогоор ороогүй тул зохиомол хил үүсгээгүй.
            </p>
          </div>
          {onGoToUpload && (
            <button
              type="button"
              onClick={onGoToUpload}
              className="mt-1 border border-[#d4a85a]/55 bg-black/60 px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#f2d58e] transition-colors hover:border-[#f2d58e] hover:bg-[#191510] cursor-pointer"
            >
              Түүхэн газрын зураг нэмэх
            </button>
          )}
        </div>
      ) : (
        <div className={`relative w-full ${compact ? 'aspect-[16/9]' : 'h-auto sm:h-[540px] lg:h-[600px]'}`}>
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            className={`${compact ? 'h-full' : 'aspect-[16/10] sm:aspect-auto sm:h-full'} w-full touch-none cursor-grab active:cursor-grabbing`}
            role="img"
            aria-label={`${era.mongoliaTitle} — интерактив газрын зураг`}
            data-testid="mongolia-map-svg"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
          >
            <defs>
              {/* Metallic copper-gold gradient faithfully matching IMG_1557.png */}
              <linearGradient id="atlas-gold-stroke" x1="0%" y1="60%" x2="100%" y2="25%">
                <stop offset="0%" stopColor="#945a2f" />
                <stop offset="28%" stopColor="#c98e4c" />
                <stop offset="56%" stopColor="#f0d38c" />
                <stop offset="78%" stopColor="#e2bc6b" />
                <stop offset="100%" stopColor="#8e5630" />
              </linearGradient>

              <linearGradient id="atlas-gold-highlight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f9e6ad" />
                <stop offset="50%" stopColor="#e4bc69" />
                <stop offset="100%" stopColor="#b87d3f" />
              </linearGradient>

              <filter id="aimag-gold-glow" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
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
                transition: dragState.current.active ? 'none' : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Modern 21 Aimags layer */}
              {era.mapMode === 'modern_aimags' && (
                <g>
                  {aimagPaths.map((a) => {
                    const isSelected = selectedAimagId === a.iso || highlightedAimagId === a.iso;
                    const isHovered = hoveredId === a.iso;
                    const active = isSelected || isHovered;
                    return (
                      <path
                        key={a.iso}
                        d={a.d}
                        data-interactive="true"
                        data-testid={`aimag-${a.iso}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${a.name} ${a.isCapital ? 'нийслэл' : 'аймаг'}`}
                        onClick={() => onSelectAimag(a.iso)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectAimag(a.iso);
                          }
                        }}
                        onMouseEnter={() => setHoveredId(a.iso)}
                        onMouseLeave={() => setHoveredId(null)}
                        onFocus={() => setHoveredId(a.iso)}
                        onBlur={() => setHoveredId(null)}
                        fill={isSelected ? '#362e1e' : isHovered ? '#2e2920' : '#252525'}
                        stroke={active ? 'url(#atlas-gold-highlight)' : 'url(#atlas-gold-stroke)'}
                        strokeWidth={isSelected ? 2.1 : isHovered ? 1.8 : 1.35}
                        strokeLinejoin="round"
                        filter={active ? 'url(#aimag-gold-glow)' : undefined}
                        className="cursor-pointer transition-colors duration-200 focus:outline-none"
                      />
                    );
                  })}

                  {/* Aimag labels */}
                  {showLabels && (
                    <g className="pointer-events-none">
                      {aimagPaths.map((a) => {
                        if (a.isSmall && zoom < 1.35 && hoveredId !== a.iso && selectedAimagId !== a.iso) {
                          return null;
                        }
                        const isSelected = selectedAimagId === a.iso || highlightedAimagId === a.iso;
                        const isHovered = hoveredId === a.iso;
                        const active = isSelected || isHovered;
                        return (
                          <text
                            key={`lbl-${a.iso}`}
                            x={a.cx}
                            y={a.cy}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={active ? 11.5 : 9.6}
                            fontWeight={active ? 600 : 500}
                            fill={active ? '#f9e6ad' : 'rgba(232, 206, 146, 0.72)'}
                            letterSpacing="0.03em"
                            className="transition-all duration-200"
                            style={{ fontFamily: 'Manrope, sans-serif' }}
                          >
                            {a.name}
                          </text>
                        );
                      })}
                    </g>
                  )}
                </g>
              )}

              {/* Historical Polities layer (same pure charcoal & metallic copper-gold language!) */}
              {era.mapMode === 'historical_polities' && (
                <g>
                  {/* Reference outline of modern Mongolia rendered faintly for geographic orientation */}
                  <g className="pointer-events-none">
                    {aimagPaths.map((a) => (
                      <path
                        key={`ref-${a.iso}`}
                        d={a.d}
                        fill="none"
                        stroke="rgba(212, 168, 90, 0.16)"
                        strokeWidth={0.7}
                      />
                    ))}
                  </g>

                  {era.polities.map((polity) => {
                    const d = polygonToPath(polity.coordinates, activeProjection);
                    const meta = getCertaintyMeta(polity.certainty);
                    const isHovered = hoveredPolity === polity.id;
                    const labelPos = polity.labelCoord
                      ? activeProjection(polity.labelCoord)
                      : null;

                    return (
                      <g key={polity.id}>
                        <path
                          d={d}
                          data-interactive="true"
                          fill={isHovered ? '#342c1e' : 'rgba(42, 37, 28, 0.42)'}
                          stroke={isHovered ? 'url(#atlas-gold-highlight)' : 'url(#atlas-gold-stroke)'}
                          strokeWidth={isHovered ? 2.1 : 1.5}
                          strokeDasharray={meta.isDashed ? '7 5' : undefined}
                          strokeLinejoin="round"
                          filter={isHovered ? 'url(#aimag-gold-glow)' : undefined}
                          onMouseEnter={() => setHoveredPolity(polity.id)}
                          onMouseLeave={() => setHoveredPolity(null)}
                          className="cursor-pointer transition-colors duration-200"
                        />
                        {labelPos && showLabels && (
                          <g className="pointer-events-none">
                            <text
                              x={labelPos[0]}
                              y={labelPos[1]}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill={isHovered ? '#f9e6ad' : '#e8cb88'}
                              fontSize={12.5}
                              fontWeight={600}
                              letterSpacing="0.04em"
                              style={{ fontFamily: 'Cormorant Garamond, Georgia, serif' }}
                            >
                              {polity.name}
                            </text>
                            {polity.subtitle && (
                              <text
                                x={labelPos[0]}
                                y={labelPos[1] + 15}
                                textAnchor="middle"
                                fill="rgba(212, 168, 90, 0.65)"
                                fontSize={9.2}
                                style={{ fontFamily: 'Manrope, sans-serif' }}
                              >
                                {polity.subtitle}
                              </text>
                            )}
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Trade routes on regional map */}
                  {era.tradeRoutes.map((route) => {
                    const d = lineToPath(route.points, activeProjection);
                    return (
                      <path
                        key={route.id}
                        d={d}
                        fill="none"
                        stroke="#e6c675"
                        strokeWidth={1.1}
                        strokeDasharray="3 4"
                        strokeOpacity={0.7}
                        className="pointer-events-none"
                      />
                    );
                  })}
                </g>
              )}

              {/* Historical city / capital / archaeological markers */}
              {era.markers.map((marker) => {
                const pos = activeProjection([marker.lon, marker.lat]);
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
                    <circle
                      r={isActive ? 7.5 : 4.2}
                      fill={marker.type === 'capital' ? '#f2d58e' : '#c8954d'}
                      fillOpacity={0.28}
                    />
                    <circle
                      r={isActive ? 3.8 : 2.6}
                      fill={marker.type === 'capital' ? '#f9e6ad' : '#d4a85a'}
                      stroke="#181818"
                      strokeWidth={0.9}
                    />
                    {(era.mapMode !== 'modern_aimags' || zoom >= 1.25 || isActive) && (
                      <text
                        x={7}
                        y={-5}
                        fontSize={9.5}
                        fill={isActive ? '#ffffff' : '#e6cfa0'}
                        fontWeight={marker.type === 'capital' ? 600 : 500}
                        style={{ fontFamily: 'Manrope, sans-serif' }}
                      >
                        {marker.name}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Small decorative border-only outline echo of IMG_1557.png for modern map outer silhouette */}
              {era.mapMode === 'modern_aimags' && (
                <path
                  d={pathGenerator({ type: 'Point', coordinates: [106.917, 47.918] }) || ''}
                  className="hidden"
                />
              )}
            </g>
          </svg>

          {/* Subtle calligraphic gold title at the bottom of the dark charcoal map, matching IMG_1557.png */}
          <div className="pointer-events-none hidden sm:flex absolute inset-x-0 bottom-5 flex-col items-center justify-center px-4 text-center">
            <span className="font-script text-4xl lg:text-[42px] leading-tight gold-text-gradient tracking-wide">
              {era.scriptTitle}
            </span>
          </div>

          {/* Mobile non-overlapping bottom row: script title + optional reference button */}
          <div className="flex sm:hidden items-center justify-between gap-3 px-4 pb-4 pt-1">
            <span className="font-script text-[26px] leading-tight gold-text-gradient tracking-wide truncate">
              {era.scriptTitle}
            </span>
            {era.referenceImageUrl && onOpenReferenceMap && (
              <button
                type="button"
                onClick={() => onOpenReferenceMap(era.referenceImageUrl!, era.referenceCaption || era.mongoliaTitle)}
                className="inline-flex shrink-0 items-center gap-1.5 border border-[#d4a85a]/35 bg-black/80 px-2.5 py-1.5 text-[11px] font-medium text-[#e7ca84] whitespace-nowrap cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
                <span>Эх зураг</span>
              </button>
            )}
          </div>

          {/* Contextual floating tooltip on hover */}
          {(hoveredMarker || activePolityObj || activeAimagLabel) && (
            <div className="pointer-events-none hidden sm:block absolute bottom-4 left-4 z-10 max-w-xs border border-[#d4a85a]/30 bg-black/85 px-3 py-2 backdrop-blur-sm">
              {hoveredMarker ? (
                <>
                  <p className="text-xs font-semibold text-[#f2d58e]">{hoveredMarker.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#c6c0b4]">{hoveredMarker.description}</p>
                </>
              ) : activePolityObj ? (
                <>
                  <p className="text-xs font-semibold text-[#f2d58e]">{activePolityObj.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#c6c0b4]">{activePolityObj.description}</p>
                  <p className="mt-1 text-[10px] text-[#b99658]">
                    {getCertaintyMeta(activePolityObj.certainty).label}
                  </p>
                </>
              ) : (
                <p className="text-xs font-medium text-[#f2d58e]">
                  {activeAimagLabel} — түүхэн мэдээллийг үзэхийн тулд дарна уу
                </p>
              )}
            </div>
          )}

          {/* Optional authentic reference map trigger (desktop) */}
          {era.referenceImageUrl && onOpenReferenceMap && (
            <button
              type="button"
              onClick={() => onOpenReferenceMap(era.referenceImageUrl!, era.referenceCaption || era.mongoliaTitle)}
              className="hidden sm:inline-flex absolute bottom-4 right-4 z-20 items-center gap-1.5 border border-[#d4a85a]/35 bg-black/80 px-3 py-1.5 text-[11px] font-medium text-[#e7ca84] backdrop-blur-sm transition-colors hover:border-[#f2d58e] hover:bg-black cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
              <span>Эх лавлагаа зураг</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
