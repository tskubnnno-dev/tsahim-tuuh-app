import { useState } from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, Plus, X, MapPin, ScrollText } from 'lucide-react';
import type { AimagRecord, ArchiveEntry, HistoricalFigure, SumRecord } from '../types/atlas';
import { SafeImage } from './SafeImage';

interface AimagDetailViewProps {
  aimag: AimagRecord;
  relatedUserEntries: ArchiveEntry[];
  isBookmarked: boolean;
  savedNote: string;
  onToggleBookmark: (aimagId: string) => void;
  onSaveNote: (aimagId: string, note: string) => void;
  onBackToMap: () => void;
  onJumpToAdmin: (aimagId: string) => void;
  onJumpToYear: (year: number) => void;
}

export function AimagDetailView({
  aimag,
  relatedUserEntries,
  isBookmarked,
  savedNote,
  onToggleBookmark,
  onSaveNote,
  onBackToMap,
  onJumpToAdmin,
  onJumpToYear,
}: AimagDetailViewProps) {
  const [selectedSum, setSelectedSum] = useState<SumRecord | null>(null);
  const [selectedFigure, setSelectedFigure] = useState<HistoricalFigure | null>(null);
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const handleSaveNote = () => {
    onSaveNote(aimag.id, noteDraft);
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 pb-24">
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4a85a]/25 pb-5">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-[#d4a85a] transition-colors hover:text-[#f9e6ad] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Газрын зураг руу буцах</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(aimag.id)}
            className="inline-flex items-center gap-1.5 border border-[#d4a85a]/40 bg-[#141414] px-3 py-2 text-xs font-medium text-[#f2d58e] transition-colors hover:border-[#f2d58e] cursor-pointer"
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5 text-[#f2d58e]" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
            )}
            <span>{isBookmarked ? 'Хадгалсан' : 'Хадгалах'}</span>
          </button>

          <button
            type="button"
            onClick={() => onJumpToAdmin(aimag.id)}
            className="inline-flex items-center gap-1.5 border border-[#d4a85a]/55 bg-[#1b1812] px-3.5 py-2 text-xs font-medium text-[#f2d58e] transition-colors hover:border-[#f2d58e] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Мэдээлэл нэмэх</span>
          </button>
        </div>
      </div>

      {/* Hero Title Block */}
      <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="text-xs tracking-[0.06em] text-[#d4a85a]">
            {aimag.englishName}
            <span className="mx-2 text-[#9c968b]/50" aria-hidden="true">·</span>
            Төв: {aimag.center}
            {aimag.establishedYear && (
              <>
                <span className="mx-2 text-[#9c968b]/50" aria-hidden="true">·</span>
                {aimag.establishedYear}
              </>
            )}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight gold-text-gradient">
            {aimag.name} {aimag.id === 'MN-1' ? '' : 'аймаг'}
          </h1>
          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-[#d9d3c7]">
            {aimag.shortHistory}
          </p>
        </div>

        <dl className="lg:col-span-4 grid grid-cols-2 gap-4 border-t border-[#d4a85a]/20 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          <div>
            <dt className="text-[11px] text-[#9c968b]">Сум, дүүрэг</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#f2d58e] tabular-nums">
              {aimag.sums.length}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#9c968b]">Архив ба олдвор</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#f2d58e] tabular-nums">
              {aimag.artifacts.length + aimag.monuments.length + relatedUserEntries.length}
            </dd>
          </div>
          <div className="col-span-2 border-t border-[#d4a85a]/15 pt-3">
            <dt className="text-[11px] text-[#9c968b]">Эртний нэршил</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#e6dfc9]">{aimag.ancientName}</dd>
          </div>
        </dl>
      </header>

      {/* Main Content Grid: Structured 14-section Atlas Dossier */}
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Left 8 columns: Figures, Artifacts, Monuments, Geography, Ethnicity, Events */}
        <div className="lg:col-span-8 space-y-12">
          {/* 1. Geography & Ethnic Heritage */}
          <section className="grid gap-8 border-t border-[#d4a85a]/25 pt-6 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
                Газар нутгийн түүх
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c6c0b4]">
                {aimag.geographyHistory}
              </p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
                Угсаатан, нүүдэл хөдөлгөөн
              </h2>
              <p className="mt-3 text-xs font-medium text-[#e7ca84]">
                {aimag.ethnicGroups.join(' · ')}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#c6c0b4]">
                {aimag.ethnicOriginMigration}
              </p>
            </div>
          </section>

          {/* 2. Historical Figures */}
          <section className="border-t border-[#d4a85a]/25 pt-6">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f2d58e]">
              Түүхэн хаад, жанжин, алдартнууд
            </h2>
            {aimag.figures.length === 0 ? (
              <div className="mt-4 border border-dashed border-[#d4a85a]/25 bg-[#121212] p-5 text-sm text-[#9c968b]">
                Энэ аймгийн түүхэн хүмүүсийн дэлгэрэнгүй намтар, хөрөг зургийг одоогоор оруулаагүй байна. «Мэдээлэл нэмэх» товчоор өөрөө нэмж болно.
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {aimag.figures.map((fig) => (
                  <article
                    key={fig.id}
                    className="flex flex-col border border-[#d4a85a]/25 bg-[#121212] transition-colors hover:border-[#f2d58e]/60"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#1a1a1a]">
                      <SafeImage
                        src={fig.portraitUrl}
                        alt={fig.name}
                        className="h-full w-full object-cover object-top"
                        fallbackLabel="Хөрөг зураг оруулаагүй"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[11px] font-mono text-[#d4a85a]">{fig.lifespan}</p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#f5f2eb]">
                        {fig.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#a8a296]">{fig.role}</p>
                      <p className="mt-3 text-xs leading-relaxed text-[#c6c0b4] line-clamp-3">
                        {fig.biography}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedFigure(fig)}
                        className="mt-4 self-start text-xs font-medium text-[#f2d58e] underline underline-offset-4 hover:text-white cursor-pointer"
                      >
                        Намтар, гавьяаг бүрэн унших
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 3. Archaeological Artifacts */}
          <section className="border-t border-[#d4a85a]/25 pt-6">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f2d58e]">
              Археологийн олдвор
            </h2>
            {aimag.artifacts.length === 0 ? (
              <div className="mt-4 border border-dashed border-[#d4a85a]/25 bg-[#121212] p-5 text-sm text-[#9c968b]">
                Археологийн олдворын зураг, бүртгэл хараахан нэмэгдээгүй байна.
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {aimag.artifacts.map((art) => (
                  <article
                    key={art.id}
                    className="border border-[#d4a85a]/25 bg-[#121212]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#1a1a1a]">
                      <SafeImage
                        src={art.imageUrl}
                        alt={art.name}
                        className="h-full w-full object-cover"
                        fallbackLabel="Олдворын зураг оруулаагүй"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] text-[#d4a85a]">
                        {art.period}
                        <span className="mx-1.5 text-[#9c968b]/50" aria-hidden="true">·</span>
                        {art.sumName}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#f5f2eb]">
                        {art.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#c6c0b4]">
                        {art.description}
                      </p>
                      <p className="mt-2.5 text-[11px] text-[#a8a296]">
                        Ач холбогдол: {art.significance}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] text-[#8d867a]">
                        Олдсон он: {art.discoveredYear}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 4. Monuments, Tombs, Ancient Cities, Inscriptions */}
          <section className="border-t border-[#d4a85a]/25 pt-6">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f2d58e]">
              Хөшөө дурсгал, эртний хот суурин ба бичээс
            </h2>
            {aimag.monuments.length === 0 && aimag.historicalInscriptions.length === 0 ? (
              <p className="mt-4 text-sm text-[#9c968b]">
                Бүртгэгдсэн хөшөө дурсгал, бичээсийн мэдээлэл одоогоор ороогүй байна.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {aimag.monuments.map((mon) => (
                  <div
                    key={mon.id}
                    className="grid gap-4 border border-[#d4a85a]/20 bg-[#121212] p-4 sm:grid-cols-12"
                  >
                    {mon.imageUrl && (
                      <div className="sm:col-span-4 aspect-[4/3] overflow-hidden bg-[#1a1a1a]">
                        <SafeImage src={mon.imageUrl} alt={mon.name} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className={mon.imageUrl ? 'sm:col-span-8' : 'sm:col-span-12'}>
                      <p className="text-[11px] text-[#d4a85a]">
                        {mon.type === 'city'
                          ? 'Эртний хот суурин'
                          : mon.type === 'tomb'
                            ? 'Булш, бунхан'
                            : mon.type === 'inscription'
                              ? 'Түүхэн бичээс'
                              : 'Хөшөө дурсгал'}
                        <span className="mx-1.5 text-[#9c968b]/50" aria-hidden="true">·</span>
                        {mon.period}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-medium text-[#f5f2eb]">
                        {mon.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#a8a296]">
                        <MapPin className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
                        <span>{mon.location}</span>
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#c6c0b4]">{mon.description}</p>
                    </div>
                  </div>
                ))}

                {aimag.historicalInscriptions.length > 0 && (
                  <div className="border-t border-[#d4a85a]/15 pt-4">
                    <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.04em] text-[#e7ca84]">
                      <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Түүхэн бичээс, баримт бичиг</span>
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#c6c0b4]">
                      {aimag.historicalInscriptions.map((ins, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-[#d4a85a]" aria-hidden="true">•</span>
                          <span>{ins}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 5. User-contributed Archive Records for this Aimag */}
          {relatedUserEntries.length > 0 && (
            <section className="border-t border-[#d4a85a]/25 pt-6">
              <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
                Хэрэглэгчийн нэмсэн бүртгэлүүд
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {relatedUserEntries.map((entry) => (
                  <article key={entry.id} className="border border-[#d4a85a]/30 bg-[#14120e]">
                    {entry.imageUrl && (
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <SafeImage src={entry.imageUrl} alt={entry.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="p-4">
                      <p className="text-[11px] text-[#d4a85a]">{entry.period}</p>
                      <h3 className="mt-1 font-display text-lg font-medium text-[#f5f2eb]">{entry.title}</h3>
                      <p className="mt-1.5 text-xs text-[#c6c0b4]">{entry.description}</p>
                      <p className="mt-2 text-[11px] text-[#9c968b]">Эх сурвалж: {entry.source}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right 4 columns: Timeline Events, Sums List, Researcher Note, Sources */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Historical Events */}
          <section className="border border-[#d4a85a]/22 bg-[#0e0e0e] p-5">
            <h2 className="font-display text-xl font-medium text-[#f2d58e]">
              Түүхэн үйл явдлууд
            </h2>
            {aimag.events.length === 0 ? (
              <p className="mt-3 text-xs text-[#9c968b]">Үйл явдлын он тоолол одоогоор нэмэгдээгүй байна.</p>
            ) : (
              <ol className="mt-4 space-y-4">
                {aimag.events.map((ev, i) => (
                  <li key={i} className="border-b border-[#d4a85a]/15 pb-3 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[#f2d58e] tabular-nums">
                        {ev.yearLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToYear(ev.yearNum)}
                        className="text-[11px] text-[#d4a85a] hover:text-white underline underline-offset-2 cursor-pointer"
                      >
                        Зургаар үзэх
                      </button>
                    </div>
                    <h3 className="mt-1 text-sm font-medium text-[#f5f2eb]">{ev.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#a8a296]">{ev.description}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Sums / Districts Directory (clickable to open Sum Detail!) */}
          <section className="border border-[#d4a85a]/22 bg-[#0e0e0e] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-medium text-[#f2d58e]">
                Сумд ({aimag.sums.length})
              </h2>
              <span className="text-[11px] text-[#9c968b]">Сум дээр дарж үзнэ үү</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {aimag.sums.map((sum) => (
                <button
                  key={sum.id}
                  type="button"
                  onClick={() => setSelectedSum(sum)}
                  className={`border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                    sum.isPlaceholder
                      ? 'border-[#d4a85a]/15 bg-[#151515] text-[#a8a296] hover:border-[#d4a85a]/45 hover:text-white'
                      : 'border-[#d4a85a]/50 bg-[#1e1911] text-[#f2d58e] hover:border-[#f2d58e]'
                  }`}
                >
                  {sum.name}
                </button>
              ))}
            </div>
          </section>

          {/* Personal Research Note */}
          <section className="border border-[#d4a85a]/22 bg-[#0e0e0e] p-5">
            <h2 className="font-display text-xl font-medium text-[#f2d58e]">
              Миний судалгааны тэмдэглэл
            </h2>
            <label htmlFor="aimag-note" className="sr-only">
              Судалгааны тэмдэглэл
            </label>
            <textarea
              id="aimag-note"
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={`${aimag.name} аймгийн талаарх өөрийн тэмдэглэл...`}
              className="mt-3 w-full border border-[#d4a85a]/25 bg-black p-3 text-xs leading-relaxed text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
            />
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleSaveNote}
                className="border border-[#d4a85a]/50 bg-[#1b1812] px-3.5 py-1.5 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer"
              >
                Тэмдэглэл хадгалах
              </button>
              {noteSavedFeedback && (
                <span className="text-[11px] text-[#e7ca84]">Хадгалагдлаа</span>
              )}
            </div>
          </section>

          {/* Sources */}
          <section className="border-t border-[#d4a85a]/20 pt-4">
            <h2 className="text-xs font-semibold tracking-[0.04em] text-[#d4a85a]">
              Эх сурвалж
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#a8a296]">
              {aimag.sources.map((src, i) => (
                <li key={i}>• {src.title}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {/* Sum Detail Modal */}
      {selectedSum && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sum-modal-title"
          onClick={() => setSelectedSum(null)}
        >
          <div
            className="w-full max-w-lg border border-[#d4a85a]/45 bg-[#121212] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] text-[#d4a85a]">{aimag.name} аймаг</p>
                <h2 id="sum-modal-title" className="mt-1 font-display text-3xl font-medium gold-text-gradient">
                  {selectedSum.name} сум
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSum(null)}
                aria-label="Хаах"
                className="p-1 text-[#a8a296] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#d4cec2]">{selectedSum.historicalNote}</p>
            {(selectedSum.ancientSite || selectedSum.keyMonument) && (
              <dl className="mt-5 grid gap-3 border-t border-[#d4a85a]/20 pt-4 sm:grid-cols-2">
                {selectedSum.ancientSite && (
                  <div>
                    <dt className="text-[11px] text-[#9c968b]">Эртний дурсгалт газар</dt>
                    <dd className="mt-0.5 text-xs font-medium text-[#f2d58e]">{selectedSum.ancientSite}</dd>
                  </div>
                )}
                {selectedSum.keyMonument && (
                  <div>
                    <dt className="text-[11px] text-[#9c968b]">Онцлох хөшөө дурсгал</dt>
                    <dd className="mt-0.5 text-xs font-medium text-[#f2d58e]">{selectedSum.keyMonument}</dd>
                  </div>
                )}
              </dl>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSum(null);
                  onJumpToAdmin(aimag.id);
                }}
                className="border border-[#d4a85a]/50 bg-[#1b1812] px-4 py-2 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer"
              >
                Сумын мэдээлэл нэмэх
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Historical Figure Full Biography Modal */}
      {selectedFigure && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="figure-modal-title"
          onClick={() => setSelectedFigure(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#d4a85a]/45 bg-[#121212] p-6 atlas-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#d4a85a]">{selectedFigure.lifespan}</p>
                <h2 id="figure-modal-title" className="mt-1 font-display text-3xl font-medium gold-text-gradient">
                  {selectedFigure.name}
                </h2>
                <p className="mt-1 text-xs text-[#a8a296]">{selectedFigure.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFigure(null)}
                aria-label="Хаах"
                className="p-1 text-[#a8a296] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-12">
              <div className="sm:col-span-5 aspect-[3/4] overflow-hidden bg-[#1b1b1b]">
                <SafeImage
                  src={selectedFigure.portraitUrl}
                  alt={selectedFigure.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="sm:col-span-7 space-y-4 text-sm leading-relaxed text-[#d4cec2]">
                <div>
                  <h3 className="text-xs font-semibold text-[#e7ca84]">Намтар</h3>
                  <p className="mt-1 text-xs leading-relaxed">{selectedFigure.biography}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#e7ca84]">Хийсэн үйл хэрэг</h3>
                  <ul className="mt-1 space-y-1 text-xs">
                    {selectedFigure.deeds.map((d, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[#d4a85a]" aria-hidden="true">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#e7ca84]">Түүхэн гавьяа</h3>
                  <p className="mt-1 text-xs">{selectedFigure.legacy}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#e7ca84]">Аймагтай холбогдох түүх</h3>
                  <p className="mt-1 text-xs">{selectedFigure.relationToAimag}</p>
                </div>
                {selectedFigure.source && (
                  <p className="border-t border-[#d4a85a]/15 pt-2 text-[11px] text-[#9c968b]">
                    Эх сурвалж: {selectedFigure.source}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
