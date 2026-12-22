import { useState, useRef } from 'react';
import { Upload, Pencil, Trash2, Bookmark, Check, RotateCcw } from 'lucide-react';
import type { AimagRecord, ArchiveCategory, ArchiveEntry } from '../types/atlas';
import { SafeImage } from './SafeImage';
import { parseHistoricalYear } from '../utils/timeline';

interface ProfileAdminViewProps {
  aimags: AimagRecord[];
  userEntries: ArchiveEntry[];
  bookmarkedAimagIds: string[];
  preselectedAimagId?: string | null;
  onSaveEntry: (entry: ArchiveEntry) => void;
  onDeleteEntry: (id: string) => void;
  onOpenAimag: (aimagId: string) => void;
}

const CATEGORY_OPTIONS: { value: ArchiveCategory; label: string }[] = [
  { value: 'artifact', label: 'Археологийн олдвор' },
  { value: 'monument', label: 'Хөшөө дурсгал' },
  { value: 'figure', label: 'Түүхэн хүн' },
  { value: 'map', label: 'Түүхэн газрын зураг' },
];

export function ProfileAdminView({
  aimags,
  userEntries,
  bookmarkedAimagIds,
  preselectedAimagId,
  onSaveEntry,
  onDeleteEntry,
  onOpenAimag,
}: ProfileAdminViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArchiveCategory>('artifact');
  const [aimagId, setAimagId] = useState(preselectedAimagId || 'MN-039');
  const [sumName, setSumName] = useState('');
  const [location, setLocation] = useState('');
  const [period, setPeriod] = useState('');
  const [yearInput, setYearInput] = useState('');
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const selectedAimag = aimags.find((a) => a.id === aimagId);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('artifact');
    setAimagId(preselectedAimagId || 'MN-039');
    setSumName('');
    setLocation('');
    setPeriod('');
    setYearInput('');
    setDescription('');
    setSource('');
    setSourceUrl('');
    setImageUrl('');
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('Зургийн хэмжээ 3MB-аас бага байх шаардлагатай.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !period.trim() || !source.trim()) {
      setErrorMsg('Гарчиг, хамаарах үе болон эх сурвалжийг заавал бөглөнө үү.');
      return;
    }

    const parsedYear = yearInput.trim() ? parseHistoricalYear(yearInput) : null;
    const computedLocation =
      location.trim() ||
      [selectedAimag ? `${selectedAimag.name} аймаг` : '', sumName ? `${sumName} сум` : '']
        .filter(Boolean)
        .join(', ') ||
      'Монгол Улс';

    const entry: ArchiveEntry = {
      id: editingId || `usr-${Date.now()}`,
      title: title.trim(),
      category,
      aimagId: aimagId || undefined,
      sumName: sumName || undefined,
      location: computedLocation,
      period: period.trim(),
      yearNum: parsedYear ?? undefined,
      description: description.trim() || 'Хэрэглэгчийн нэмсэн түүхэн судалгааны материал.',
      source: source.trim(),
      sourceUrl: sourceUrl.trim() || undefined,
      imageUrl: imageUrl || undefined,
      isUserCreated: true,
    };

    onSaveEntry(entry);
    setSavedMsg(editingId ? 'Бүртгэлийг амжилттай шинэчиллээ.' : 'Шинэ материал архивт нэмэгдлээ.');
    resetForm();
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleEdit = (entry: ArchiveEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setCategory(entry.category);
    setAimagId(entry.aimagId || 'MN-039');
    setSumName(entry.sumName || '');
    setLocation(entry.location);
    setPeriod(entry.period);
    setYearInput(entry.yearNum ? String(entry.yearNum) : '');
    setDescription(entry.description);
    setSource(entry.source);
    setSourceUrl(entry.sourceUrl || '');
    setImageUrl(entry.imageUrl || '');
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bookmarkedAimags = aimags.filter((a) => bookmarkedAimagIds.includes(a.id));

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 pb-24">
      <header className="border-b border-[#d4a85a]/25 pb-6">
        <h1 className="font-display text-4xl sm:text-5xl font-medium gold-text-gradient">
          Профайл ба мэдээлэл оруулах
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a8a296]">
          Өөрийн судалж олсон түүхэн газрын зураг, хөрөг, археологийн олдвор, хөшөө дурсгалаа эндээс нэмж, засаж, устгах боломжтой. Бүртгэлүүд хөтөч дээр хадгалагдаж, цаашид Firebase өгөгдлийн санд шууд холбогдох бүтэцтэй.
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left 7 cols: Admin Create / Edit Form */}
        <section className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-[#d4a85a]/30 bg-[#101010] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#d4a85a]/20 pb-3">
              <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
                {editingId ? 'Бүртгэл засах' : 'Шинэ материал нэмэх'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 text-xs text-[#a8a296] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Болих</span>
                </button>
              )}
            </div>

            {errorMsg && (
              <p className="border border-[#b56b38]/40 bg-[#1e1510] p-3 text-xs text-[#e6b388]" role="alert">
                {errorMsg}
              </p>
            )}
            {savedMsg && (
              <p className="inline-flex w-full items-center gap-2 border border-[#d4a85a]/40 bg-[#1e1a12] p-3 text-xs text-[#f2d58e]">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{savedMsg}</span>
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="admin-title" className="block text-xs font-medium text-[#d4a85a]">
                  Гарчиг / Нэр *
                </label>
                <input
                  id="admin-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Жнь: Хүннүгийн хүрэл толь"
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-category" className="block text-xs font-medium text-[#d4a85a]">
                  Төрөл *
                </label>
                <select
                  id="admin-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ArchiveCategory)}
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white focus:border-[#f2d58e] focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admin-period" className="block text-xs font-medium text-[#d4a85a]">
                  Хамаарах үе *
                </label>
                <input
                  id="admin-period"
                  type="text"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="Жнь: МЭӨ I зуун"
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-aimag" className="block text-xs font-medium text-[#d4a85a]">
                  Аймаг сонгох
                </label>
                <select
                  id="admin-aimag"
                  value={aimagId}
                  onChange={(e) => {
                    setAimagId(e.target.value);
                    setSumName('');
                  }}
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white focus:border-[#f2d58e] focus:outline-none"
                >
                  {aimags.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admin-sum" className="block text-xs font-medium text-[#d4a85a]">
                  Сум сонгох
                </label>
                <select
                  id="admin-sum"
                  value={sumName}
                  onChange={(e) => setSumName(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white focus:border-[#f2d58e] focus:outline-none"
                >
                  <option value="">Сум сонгоогүй</option>
                  {selectedAimag?.sums.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admin-location" className="block text-xs font-medium text-[#d4a85a]">
                  Нарийвчилсан байршил
                </label>
                <input
                  id="admin-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Жнь: Гол модны 2-р талбай"
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-year" className="block text-xs font-medium text-[#d4a85a]">
                  Он цаг (заавал биш)
                </label>
                <input
                  id="admin-year"
                  type="text"
                  value={yearInput}
                  onChange={(e) => setYearInput(e.target.value)}
                  placeholder="Жнь: 1206 эсвэл МЭӨ 209"
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 font-mono text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="admin-desc" className="block text-xs font-medium text-[#d4a85a]">
                  Тайлбар
                </label>
                <textarea
                  id="admin-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Түүхэн тайлбар, олдсон нөхцөл, ач холбогдол..."
                  className="mt-1.5 w-full border border-[#d4a85a]/25 bg-black p-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-source" className="block text-xs font-medium text-[#d4a85a]">
                  Эх сурвалж *
                </label>
                <input
                  id="admin-source"
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="Жнь: ШУА-ийн Археологийн хүрээлэн"
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-source-url" className="block text-xs font-medium text-[#d4a85a]">
                  Эх сурвалжийн холбоос
                </label>
                <input
                  id="admin-source-url"
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full border border-[#d4a85a]/25 bg-black px-3 text-sm text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                />
              </div>

              {/* Image Upload */}
              <div className="sm:col-span-2">
                <span className="block text-xs font-medium text-[#d4a85a]">Зураг оруулах</span>
                <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="inline-flex h-10 items-center gap-2 border border-[#d4a85a]/45 bg-[#1b1812] px-4 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Компьютерээс зураг сонгох</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={imageUrl.startsWith('data:') ? '' : imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Эсвэл зургийн зам / URL оруулах"
                    aria-label="Зургийн URL"
                    className="h-10 flex-1 border border-[#d4a85a]/25 bg-black px-3 text-xs text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
                  />
                </div>
                {imageUrl && (
                  <div className="mt-3 flex items-start gap-3">
                    <div className="h-24 w-36 overflow-hidden border border-[#d4a85a]/30 bg-[#1a1a1a]">
                      <SafeImage src={imageUrl} alt="Оруулсан зургийн урьдчилан харах" className="h-full w-full object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-xs text-[#a8a296] hover:text-white cursor-pointer"
                    >
                      Зураг арилгах
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#d4a85a]/20 pt-4">
              <button
                type="submit"
                className="border border-[#f2d58e] bg-[#2a2214] px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#f9e6ad] transition-colors hover:bg-[#382d1a] cursor-pointer"
              >
                {editingId ? 'Өөрчлөлт хадгалах' : 'Архивт нэмэх'}
              </button>
            </div>
          </form>
        </section>

        {/* Right 5 cols: Bookmarked Aimags + User Entries List */}
        <aside className="lg:col-span-5 space-y-8">
          <section className="border border-[#d4a85a]/25 bg-[#0e0e0e] p-5">
            <h2 className="flex items-center gap-2 font-display text-2xl font-medium text-[#f2d58e]">
              <Bookmark className="h-4 w-4 text-[#d4a85a]" aria-hidden="true" />
              <span>Хадгалсан аймгууд</span>
            </h2>
            {bookmarkedAimags.length === 0 ? (
              <p className="mt-3 text-xs text-[#9c968b]">Одоогоор хадгалсан аймаг байхгүй байна.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {bookmarkedAimags.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onOpenAimag(a.id)}
                    className="border border-[#d4a85a]/45 bg-[#1b1812] px-3 py-1.5 text-xs font-medium text-[#f2d58e] hover:border-[#f2d58e] cursor-pointer"
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="border border-[#d4a85a]/25 bg-[#0e0e0e] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
                Миний нэмсэн материалууд
              </h2>
              <span className="font-mono text-xs text-[#9c968b] tabular-nums">
                {userEntries.length}
              </span>
            </div>

            {userEntries.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#9c968b]">
                Та зүүн талын маягтаар өөрийн зураг, түүхэн баримтаа оруулахад энд харагдаж, архивт автоматаар нэмэгдэнэ.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {userEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex gap-3 border border-[#d4a85a]/20 bg-[#141414] p-3"
                  >
                    {entry.imageUrl && (
                      <div className="h-16 w-20 shrink-0 overflow-hidden bg-[#1e1e1e]">
                        <SafeImage src={entry.imageUrl} alt={entry.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#f5f2eb]">{entry.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#d4a85a] truncate">{entry.period}</p>
                      <p className="mt-0.5 text-[11px] text-[#9c968b] truncate">{entry.location}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(entry)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#e7ca84] hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Засах</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#d48b63] hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Устгах</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
