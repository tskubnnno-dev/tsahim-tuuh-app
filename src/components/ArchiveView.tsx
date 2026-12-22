import { useMemo, useState } from 'react';
import { Search, X, ExternalLink } from 'lucide-react';
import type { ArchiveCategory, ArchiveEntry } from '../types/atlas';
import { SafeImage } from './SafeImage';

interface ArchiveViewProps {
  entries: ArchiveEntry[];
  onJumpToAimag: (aimagId: string) => void;
  onJumpToYear: (year: number) => void;
}

const CATEGORY_TABS: { id: 'all' | ArchiveCategory; label: string }[] = [
  { id: 'all', label: 'Бүгд' },
  { id: 'artifact', label: 'Археологийн олдвор' },
  { id: 'monument', label: 'Хөшөө дурсгал' },
  { id: 'figure', label: 'Түүхэн хүн' },
  { id: 'map', label: 'Газрын зураг' },
];

const CATEGORY_LABELS: Record<ArchiveCategory, string> = {
  artifact: 'Археологийн олдвор',
  monument: 'Хөшөө дурсгал',
  figure: 'Түүхэн хүн',
  map: 'Газрын зураг',
};

export function ArchiveView({ entries, onJumpToAimag, onJumpToYear }: ArchiveViewProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ArchiveCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ArchiveEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.period.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [entries, activeCategory, query]);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 pb-24">
      <header className="border-b border-[#d4a85a]/25 pb-6">
        <h1 className="font-display text-4xl sm:text-5xl font-medium gold-text-gradient">
          Түүхэн архив
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a8a296]">
          Археологийн олдвор, хөшөө дурсгал, түүхэн хүмүүсийн хөрөг болон эх лавлагаа газрын зургийн цуглуулга.
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive category filter buttons */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Архивын ангилал">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#f2d58e] bg-[#241e13] text-[#f9e6ad]'
                      : 'border-[#d4a85a]/20 bg-[#121212] text-[#a8a296] hover:border-[#d4a85a]/50 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#d4a85a]/70"
              aria-hidden="true"
            />
            <label htmlFor="archive-search" className="sr-only">
              Архиваас хайх
            </label>
            <input
              id="archive-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Нэр, байршил, үе хайх..."
              className="h-9 w-full border border-[#d4a85a]/30 bg-[#111111] pr-3 pl-9 text-xs text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
            />
          </div>
        </div>
      </header>

      <div className="mt-4 flex items-center justify-between text-xs text-[#9c968b]">
        <span className="tabular-nums">Нийт {filtered.length} материал</span>
        {(activeCategory !== 'all' || query.trim()) && (
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setQuery('');
            }}
            className="text-[#d4a85a] hover:text-white cursor-pointer"
          >
            Шүүлтүүр цэвэрлэх
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-dashed border-[#d4a85a]/25 bg-[#0f0f0f] py-16 text-center">
          <p className="font-display text-2xl text-[#f2d58e]">Тохирох материал олдсонгүй</p>
          <p className="mt-2 text-xs text-[#9c968b]">Өөр түлхүүр үг эсвэл ангилал сонгон үзнэ үү.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group flex flex-col border border-[#d4a85a]/22 bg-[#111111] text-left transition-colors hover:border-[#f2d58e]/70 cursor-pointer"
            >
              <div className="aspect-[16/11] w-full overflow-hidden bg-[#1a1a1a]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                    item.category === 'figure' ? 'object-top' : ''
                  }`}
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] text-[#d4a85a]">
                  {CATEGORY_LABELS[item.category]}
                  <span className="mx-1.5 text-[#9c968b]/50" aria-hidden="true">·</span>
                  {item.period}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-medium leading-snug text-[#f5f2eb] group-hover:text-[#f9e6ad]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs text-[#9c968b] truncate">{item.location}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#c6c0b4] line-clamp-2">
                  {item.description}
                </p>
                <p className="mt-auto pt-3 text-[11px] text-[#857e71] truncate">
                  Эх сурвалж: {item.source}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Accession detail modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-detail-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#d4a85a]/45 bg-[#121212] p-5 sm:p-7 atlas-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#d4a85a]">
                  {CATEGORY_LABELS[selectedItem.category]}
                  <span className="mx-2 text-[#9c968b]/50" aria-hidden="true">·</span>
                  {selectedItem.period}
                </p>
                <h2
                  id="archive-detail-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-medium gold-text-gradient"
                >
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Хаах"
                className="p-1 text-[#a8a296] hover:text-white cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden border border-[#d4a85a]/20 bg-[#1a1a1a]">
              <SafeImage
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                className="max-h-[420px] w-full object-contain mx-auto"
              />
            </div>

            <dl className="mt-5 grid gap-4 border-t border-[#d4a85a]/20 pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#9c968b]">Байршил</dt>
                <dd className="mt-1 text-xs text-[#f5f2eb]">{selectedItem.location}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9c968b]">Эх сурвалж</dt>
                <dd className="mt-1 text-xs text-[#f5f2eb]">
                  {selectedItem.source}
                  {selectedItem.sourceUrl && (
                    <a
                      href={selectedItem.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-2 inline-flex items-center gap-1 text-[#d4a85a] hover:text-[#f9e6ad]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Холбоос</span>
                    </a>
                  )}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-[#d4cec2]">{selectedItem.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#d4a85a]/20 pt-4">
              {selectedItem.aimagId && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedItem.aimagId!;
                    setSelectedItem(null);
                    onJumpToAimag(id);
                  }}
                  className="border border-[#d4a85a]/50 bg-[#1b1812] px-4 py-2 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer"
                >
                  Аймгийн түүхийг нээх
                </button>
              )}
              {typeof selectedItem.yearNum === 'number' && (
                <button
                  type="button"
                  onClick={() => {
                    const y = selectedItem.yearNum!;
                    setSelectedItem(null);
                    onJumpToYear(y);
                  }}
                  className="border border-[#d4a85a]/30 bg-[#181818] px-4 py-2 text-xs font-medium text-[#e6dfc9] hover:border-[#d4a85a] cursor-pointer"
                >
                  Газрын зураг дээр тухайн үеийг үзэх
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
