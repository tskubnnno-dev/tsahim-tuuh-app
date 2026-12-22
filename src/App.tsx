import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe2, Map as MapIcon, X, ArrowRight, Shuffle, Eye, EyeOff } from 'lucide-react';
import type { ArchiveEntry, MapScope, NavTab } from './types/atlas';
import { AIMAGS_DATA } from './data/aimagsData';
import { HISTORICAL_ERAS, UNMAPPED_FALLBACK_ERA } from './data/erasData';
import { INITIAL_ARCHIVE_ENTRIES } from './data/archiveData';
import {
  TIMELINE_TICKS,
  formatHistoricalYear,
  getCertaintyMeta,
  pickRandomAimagId,
  resolveEraForYear,
} from './utils/timeline';
import {
  loadAimagNotes,
  loadBookmarkedAimags,
  loadUserArchiveEntries,
  removeUserArchiveEntry,
  saveAimagNote,
  saveBookmarkedAimags,
  upsertUserArchiveEntry,
} from './services/storageService';
import { Header } from './components/Header';
import { MongoliaMap } from './components/MongoliaMap';
import { WorldMap } from './components/WorldMap';
import { TimelineControl } from './components/TimelineControl';
import { AimagDetailView } from './components/AimagDetailView';
import { ArchiveView } from './components/ArchiveView';
import { AcademyView } from './components/AcademyView';
import { ProfileAdminView } from './components/ProfileAdminView';
import { SafeImage } from './components/SafeImage';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [mapScope, setMapScope] = useState<MapScope>('mongolia');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedAimagId, setSelectedAimagId] = useState<string | null>(null);
  const [highlightedAimagId, setHighlightedAimagId] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState<boolean>(false);
  const [referenceModal, setReferenceModal] = useState<{ url: string; caption: string } | null>(null);
  const [adminPreselectAimag, setAdminPreselectAimag] = useState<string | null>(null);

  const [userEntries, setUserEntries] = useState<ArchiveEntry[]>(() => loadUserArchiveEntries());
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => loadBookmarkedAimags());
  const [aimagNotes, setAimagNotes] = useState<Record<string, string>>(() => loadAimagNotes());
  const randomTimerRef = useRef<number | null>(null);

  const activeEra = useMemo(() => {
    return resolveEraForYear(selectedYear, HISTORICAL_ERAS) ?? UNMAPPED_FALLBACK_ERA;
  }, [selectedYear]);

  const allArchiveEntries = useMemo(() => {
    return [...userEntries, ...INITIAL_ARCHIVE_ENTRIES];
  }, [userEntries]);

  const selectedAimag = useMemo(() => {
    if (!selectedAimagId) return null;
    return AIMAGS_DATA.find((a) => a.id === selectedAimagId) ?? null;
  }, [selectedAimagId]);

  // Auto-advance timeline tour when playing
  useEffect(() => {
    if (!isPlayingTimeline) return;
    const majorYears = [2026, 1950, 1760, 1479, 1206, 750, -209, -1000];
    const timer = window.setInterval(() => {
      setSelectedYear((curr) => {
        const idx = majorYears.findIndex((y) => Math.abs(curr - y) < 35);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % majorYears.length;
        return majorYears[nextIdx];
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isPlayingTimeline]);

  useEffect(() => {
    return () => {
      if (randomTimerRef.current) window.clearTimeout(randomTimerRef.current);
    };
  }, []);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== 'home' && tab !== 'map') {
      setSelectedAimagId(null);
      setIsPlayingTimeline(false);
    }
    if (tab === 'home') {
      setSelectedAimagId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAimag = (aimagId: string) => {
    setHighlightedAimagId(aimagId);
    setSelectedAimagId(aimagId);
    setIsPlayingTimeline(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandomDiscovery = () => {
    const pickedId = pickRandomAimagId(AIMAGS_DATA, selectedAimagId);
    setSelectedAimagId(null);
    setMapScope('mongolia');
    setSelectedYear(2026);
    setActiveTab('home');
    setHighlightedAimagId(pickedId);
    setIsPlayingTimeline(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (randomTimerRef.current) window.clearTimeout(randomTimerRef.current);
    randomTimerRef.current = window.setTimeout(() => {
      setSelectedAimagId(pickedId);
    }, 520);
  };

  const handleToggleBookmark = (aimagId: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(aimagId)
        ? prev.filter((id) => id !== aimagId)
        : [...prev, aimagId];
      saveBookmarkedAimags(next);
      return next;
    });
  };

  const handleSaveNote = (aimagId: string, note: string) => {
    const next = saveAimagNote(aimagId, note);
    setAimagNotes(next);
  };

  const handleSaveArchiveEntry = (entry: ArchiveEntry) => {
    setUserEntries((prev) => upsertUserArchiveEntry(prev, entry));
  };

  const handleDeleteArchiveEntry = (id: string) => {
    setUserEntries((prev) => removeUserArchiveEntry(prev, id));
  };

  const handleJumpToYear = (year: number) => {
    setSelectedYear(year);
    setSelectedAimagId(null);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToAdmin = (aimagId: string) => {
    setAdminPreselectAimag(aimagId);
    setSelectedAimagId(null);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const featuredAimags = useMemo(() => AIMAGS_DATA.filter((a) => a.isFeatured), []);
  const certaintyMeta = getCertaintyMeta(activeEra.certainty);

  return (
    <div className="min-h-screen bg-black text-[#f5f2eb] flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onRandomDiscovery={handleRandomDiscovery}
      />

      <main className="flex-1 w-full">
        {/* Aimag History Page (overrides map when an aimag is selected) */}
        {selectedAimag && (activeTab === 'home' || activeTab === 'map') ? (
          <AimagDetailView
            aimag={selectedAimag}
            relatedUserEntries={userEntries.filter((e) => e.aimagId === selectedAimag.id)}
            isBookmarked={bookmarkedIds.includes(selectedAimag.id)}
            savedNote={aimagNotes[selectedAimag.id] || ''}
            onToggleBookmark={handleToggleBookmark}
            onSaveNote={handleSaveNote}
            onBackToMap={() => setSelectedAimagId(null)}
            onJumpToAdmin={handleJumpToAdmin}
            onJumpToYear={handleJumpToYear}
          />
        ) : activeTab === 'home' ? (
          <div className="mx-auto w-full max-w-[1400px] px-4 pt-6 pb-24 sm:px-6 lg:px-8">
            {/* Hero Map Stage — faithfully echoing IMG_1557.png: pure black void + dark charcoal #252525 canvas + metallic gold lines */}
            <div className="space-y-4">
              {mapScope === 'mongolia' ? (
                <MongoliaMap
                  era={activeEra}
                  selectedYear={selectedYear}
                  selectedAimagId={selectedAimagId}
                  highlightedAimagId={highlightedAimagId}
                  showLabels={showLabels}
                  onSelectAimag={handleSelectAimag}
                  onSwitchToWorld={() => setMapScope('world')}
                  onOpenReferenceMap={(url, caption) => setReferenceModal({ url, caption })}
                  onGoToUpload={() => handleSelectTab('profile')}
                />
              ) : (
                <WorldMap
                  era={activeEra}
                  selectedYear={selectedYear}
                  onSwitchToMongolia={() => setMapScope('mongolia')}
                />
              )}

              {/* Historical Timeline Machine directly beneath the map */}
              <TimelineControl
                selectedYear={selectedYear}
                activeEra={activeEra}
                isPlaying={isPlayingTimeline}
                onSelectYear={(y) => {
                  setIsPlayingTimeline(false);
                  setSelectedYear(y);
                }}
                onTogglePlay={() => setIsPlayingTimeline((p) => !p)}
              />
            </div>

            {/* Parallel Era Insight & Quick Exploration Row */}
            <section className="mt-10 grid gap-8 border-t border-[#d4a85a]/20 pt-8 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-[11px] font-mono tracking-[0.06em] text-[#d4a85a]">
                  {formatHistoricalYear(selectedYear)}
                  <span className="mx-2 text-[#9c968b]/50" aria-hidden="true">·</span>
                  {activeEra.label}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight gold-text-gradient text-balance">
                  {mapScope === 'mongolia' ? activeEra.mongoliaTitle : activeEra.worldTitle}
                </h1>
                <p className="text-sm leading-relaxed text-[#c6c0b4]">
                  {mapScope === 'mongolia' ? activeEra.mongoliaSummary : activeEra.worldSummary}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleRandomDiscovery}
                    className="inline-flex items-center gap-2 border border-[#d4a85a]/55 bg-[#1b1812] px-4 py-2 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Санамсаргүй аймаг нээх</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapScope(mapScope === 'mongolia' ? 'world' : 'mongolia')}
                    className="inline-flex items-center gap-2 border border-[#d4a85a]/25 bg-[#121212] px-4 py-2 text-xs font-medium text-[#dfd8ca] hover:border-[#d4a85a]/60 cursor-pointer"
                  >
                    {mapScope === 'mongolia' ? (
                      <Globe2 className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
                    ) : (
                      <MapIcon className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
                    )}
                    <span>{mapScope === 'mongolia' ? 'Дэлхийн түүх рүү' : 'Монгол руу буцах'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2 lg:border-l lg:border-[#d4a85a]/15 lg:pl-8">
                <div>
                  <h2 className="text-xs font-semibold tracking-[0.04em] text-[#d4a85a]">
                    Монголын нутагт
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#d9d3c7]">
                    {activeEra.parallelComparison.mongolia}
                  </p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold tracking-[0.04em] text-[#d4a85a]">
                    Дэлхий дахинд
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#a8a296]">
                    {activeEra.parallelComparison.world}
                  </p>
                </div>

                {/* Featured Aimags quick links */}
                <div className="sm:col-span-2 border-t border-[#d4a85a]/15 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold tracking-[0.04em] text-[#e7ca84]">
                      Онцлох аймгийн түүх
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('archive')}
                      className="inline-flex items-center gap-1 text-[11px] text-[#d4a85a] hover:text-white cursor-pointer"
                    >
                      <span>Бүх архив</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {featuredAimags.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => handleSelectAimag(a.id)}
                        className="border border-[#d4a85a]/28 bg-[#121212] px-3 py-1.5 text-xs text-[#e6dfc9] transition-colors hover:border-[#f2d58e] hover:text-[#f9e6ad] cursor-pointer"
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : activeTab === 'map' ? (
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 pb-24 sm:px-6 lg:px-8 space-y-5">
            <div className="flex flex-col gap-4 border-b border-[#d4a85a]/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-medium gold-text-gradient">
                  Түүхэн газрын зураг
                </h1>
                <p className="mt-1 text-xs text-[#9c968b]">
                  {certaintyMeta.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex border border-[#d4a85a]/30 bg-[#111111]">
                  <button
                    type="button"
                    onClick={() => setMapScope('mongolia')}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mapScope === 'mongolia'
                        ? 'bg-[#2a2214] text-[#f9e6ad]'
                        : 'text-[#a8a296] hover:text-white'
                    }`}
                  >
                    Монгол
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapScope('world')}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mapScope === 'world'
                        ? 'bg-[#2a2214] text-[#f9e6ad]'
                        : 'text-[#a8a296] hover:text-white'
                    }`}
                  >
                    Дэлхий
                  </button>
                </div>

                {mapScope === 'mongolia' && (
                  <button
                    type="button"
                    onClick={() => setShowLabels((s) => !s)}
                    className="inline-flex h-9 items-center gap-1.5 border border-[#d4a85a]/30 bg-[#111111] px-3 text-xs text-[#d9d3c7] hover:border-[#d4a85a] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {showLabels ? (
                      <Eye className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-[#9c968b]" aria-hidden="true" />
                    )}
                    <span>Нэршил</span>
                  </button>
                )}
              </div>
            </div>

            {mapScope === 'mongolia' ? (
              <MongoliaMap
                era={activeEra}
                selectedYear={selectedYear}
                selectedAimagId={selectedAimagId}
                highlightedAimagId={highlightedAimagId}
                showLabels={showLabels}
                onSelectAimag={handleSelectAimag}
                onSwitchToWorld={() => setMapScope('world')}
                onOpenReferenceMap={(url, caption) => setReferenceModal({ url, caption })}
                onGoToUpload={() => handleSelectTab('profile')}
              />
            ) : (
              <WorldMap
                era={activeEra}
                selectedYear={selectedYear}
                onSwitchToMongolia={() => setMapScope('mongolia')}
              />
            )}

            <TimelineControl
              selectedYear={selectedYear}
              activeEra={activeEra}
              isPlaying={isPlayingTimeline}
              onSelectYear={(y) => {
                setIsPlayingTimeline(false);
                setSelectedYear(y);
              }}
              onTogglePlay={() => setIsPlayingTimeline((p) => !p)}
            />

            {/* Synchronized Mongolia / World Comparison Strip */}
            <div className="grid gap-6 border border-[#d4a85a]/20 bg-[#0d0d0d] p-5 md:grid-cols-2">
              <div>
                <h2 className="font-display text-xl font-medium text-[#f2d58e]">
                  {activeEra.mongoliaTitle}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#c6c0b4]">
                  {activeEra.mongoliaSummary}
                </p>
              </div>
              <div className="md:border-l md:border-[#d4a85a]/15 md:pl-6">
                <h2 className="font-display text-xl font-medium text-[#f2d58e]">
                  {activeEra.worldTitle}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#c6c0b4]">
                  {activeEra.worldSummary}
                </p>
              </div>
            </div>

            {/* All 21 Aimags directory strip for easy mobile/accessibility selection */}
            {activeEra.mapMode === 'modern_aimags' && (
              <section className="border-t border-[#d4a85a]/20 pt-5">
                <h2 className="text-xs font-semibold tracking-[0.04em] text-[#d4a85a]">
                  Монгол Улсын 21 аймаг, нийслэл
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {AIMAGS_DATA.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleSelectAimag(a.id)}
                      className="border border-[#d4a85a]/22 bg-[#121212] px-2.5 py-1.5 text-xs text-[#d9d3c7] transition-colors hover:border-[#f2d58e] hover:text-[#f9e6ad] cursor-pointer"
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : activeTab === 'archive' ? (
          <ArchiveView
            entries={allArchiveEntries}
            onJumpToAimag={(id) => {
              setActiveTab('home');
              handleSelectAimag(id);
            }}
            onJumpToYear={handleJumpToYear}
          />
        ) : activeTab === 'academy' ? (
          <AcademyView
            selectedYear={selectedYear}
            selectedAimagName={selectedAimag?.name}
            onJumpToYear={handleJumpToYear}
          />
        ) : (
          <ProfileAdminView
            aimags={AIMAGS_DATA}
            userEntries={userEntries}
            bookmarkedAimagIds={bookmarkedIds}
            preselectedAimagId={adminPreselectAimag}
            onSaveEntry={handleSaveArchiveEntry}
            onDeleteEntry={handleDeleteArchiveEntry}
            onOpenAimag={(id) => {
              setActiveTab('home');
              handleSelectAimag(id);
            }}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="hidden md:block border-t border-[#d4a85a]/15 bg-black py-5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-8 text-xs text-[#7c766b]">
          <span>ЦАХИМ ТҮҮХ — Интерактив түүхэн атлас</span>
          <span className="tabular-nums">
            {TIMELINE_TICKS.length} түүхэн үе · 21 аймаг · {allArchiveEntries.length} архивын материал
          </span>
        </div>
      </footer>

      {/* Authentic Historical Reference Map Modal */}
      {referenceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ref-map-title"
          onClick={() => setReferenceModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#d4a85a]/45 bg-[#121212] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#d4a85a]/20">
              <h2 id="ref-map-title" className="font-display text-2xl font-medium text-[#f2d58e]">
                {referenceModal.caption}
              </h2>
              <button
                type="button"
                onClick={() => setReferenceModal(null)}
                aria-label="Хаах"
                className="p-1 text-[#a8a296] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 bg-[#1d1d1d] p-2">
              <SafeImage
                src={referenceModal.url}
                alt={referenceModal.caption}
                className="max-h-[72vh] w-full object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
