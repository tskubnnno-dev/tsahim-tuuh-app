import { useState } from 'react';
import { Send, Loader2, BookOpenCheck, AlertCircle, MapPin } from 'lucide-react';
import type { AiHistoryResponse } from '../types/atlas';
import { HISTORICAL_ERAS } from '../data/erasData';
import { formatHistoricalYear } from '../utils/timeline';

interface AcademyViewProps {
  selectedYear: number;
  selectedAimagName?: string | null;
  onJumpToYear: (year: number) => void;
}

const SAMPLE_QUESTIONS = [
  '1206 онд Их Монгол Улс байгуулагдсан түүхэн ач холбогдол юу вэ?',
  'Ноён уул болон Гол модны Хүннүгийн булшнаас ямар чухал олдворууд илэрсэн бэ?',
  'Хойд Цэнхэрийн агуйн хадны зураг дэлхийн түүхэнд ямар байр суурь эзэлдэг вэ?',
  'Орхоны хөндийд яагаад олон нүүдэлчин улс нийслэлээ байгуулсан бэ?',
];

interface ChatItem {
  id: string;
  question: string;
  response?: AiHistoryResponse;
  error?: string;
}

export function AcademyView({ selectedYear, selectedAimagName, onJumpToYear }: AcademyViewProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ChatItem[]>([]);

  const askQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    const itemId = `q-${Date.now()}`;
    setHistory((prev) => [{ id: itemId, question: trimmed }, ...prev]);
    setQuestion('');
    setLoading(true);

    try {
      const contextParts = [`Сонгосон он: ${formatHistoricalYear(selectedYear)}`];
      if (selectedAimagName) {
        contextParts.push(`Сонгосон аймаг: ${selectedAimagName}`);
      }

      const res = await fetch('/api/ai-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          context: contextParts.join(', '),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setHistory((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? { ...item, error: data?.error || 'Хариулт авахад алдаа гарлаа.' }
              : item
          )
        );
      } else {
        setHistory((prev) =>
          prev.map((item) =>
            item.id === itemId ? { ...item, response: data as AiHistoryResponse } : item
          )
        );
      }
    } catch {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, error: 'Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.' }
            : item
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askQuestion(question);
  };

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 pb-24">
      <header className="border-b border-[#d4a85a]/25 pb-6">
        <h1 className="font-display text-4xl sm:text-5xl font-medium gold-text-gradient">
          Түүхийн академи
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a8a296]">
          Монгол болон дэлхийн түүхийн талаарх асуултаа эх сурвалжтайгаар нягтлан судалж, цаг үеийн харьцуулалтыг үзнэ үү.
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left 7 cols: AI History Assistant */}
        <section className="lg:col-span-7 space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#f2d58e]">
              Түүхийн AI туслах
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9c968b]">
              Баталгаатай эх сурвалжгүй мэдээллийг баталгаатай баримт мэт үзүүлэхгүй бөгөөд таамаглал болон судалгааны асуудлыг тусад нь ялгаж тэмдэглэнэ.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 border border-[#d4a85a]/30 bg-[#111111] p-4">
            <label htmlFor="ai-history-input" className="block text-xs font-medium text-[#e7ca84]">
              Түүхийн асуулт
            </label>
            <textarea
              id="ai-history-input"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Жишээ нь: Хүннүгийн эзэнт гүрэн Хань улстай хэрхэн харилцаж байсан бэ?"
              className="w-full border border-[#d4a85a]/25 bg-black p-3 text-sm leading-relaxed text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#8d867a]">
                Одоогийн он: {formatHistoricalYear(selectedYear)}
              </span>
              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="inline-flex items-center gap-2 border border-[#d4a85a]/60 bg-[#231d12] px-4 py-2 text-xs font-medium text-[#f9e6ad] transition-colors hover:border-[#f2d58e] disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{loading ? 'Судалж байна...' : 'Асуух'}</span>
              </button>
            </div>
          </form>

          {/* Suggested questions */}
          <div className="space-y-2">
            <p className="text-[11px] text-[#9c968b]">Жишээ асуултууд:</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void askQuestion(q)}
                  disabled={loading}
                  className="border border-[#d4a85a]/20 bg-[#101010] p-3 text-left text-xs leading-relaxed text-[#c6c0b4] transition-colors hover:border-[#d4a85a]/60 hover:text-[#f2d58e] cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Conversation responses */}
          {history.length > 0 && (
            <div className="space-y-5 pt-2">
              {history.map((item) => (
                <article
                  key={item.id}
                  className="border border-[#d4a85a]/25 bg-[#121212] p-5 space-y-4"
                >
                  <p className="font-display text-xl font-medium text-[#f9e6ad]">
                    {item.question}
                  </p>

                  {!item.response && !item.error && (
                    <div className="flex items-center gap-2 text-xs text-[#a8a296]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d4a85a]" />
                      <span>Түүхэн сурвалжуудыг нягталж байна...</span>
                    </div>
                  )}

                  {item.error && (
                    <div className="flex items-start gap-2 border border-[#b56b38]/40 bg-[#1e1510] p-3 text-xs text-[#e6b388]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.error}</span>
                    </div>
                  )}

                  {item.response && (
                    <>
                      <p className="text-sm leading-relaxed text-[#e3ddd2] whitespace-pre-line">
                        {item.response.answer}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d4a85a]/15 pt-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#d4a85a]">
                          <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.response.certaintyNote}</span>
                        </span>

                        {typeof item.response.suggestedYear === 'number' &&
                          item.response.suggestedYear < 2026 && (
                            <button
                              type="button"
                              onClick={() => onJumpToYear(item.response!.suggestedYear)}
                              className="inline-flex items-center gap-1 text-[11px] text-[#f2d58e] underline underline-offset-4 hover:text-white cursor-pointer"
                            >
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              <span>{formatHistoricalYear(item.response.suggestedYear)} руу очих</span>
                            </button>
                          )}
                      </div>

                      {item.response.sources && item.response.sources.length > 0 && (
                        <div className="border-t border-[#d4a85a]/15 pt-3">
                          <h3 className="text-[11px] font-semibold text-[#c8a767]">
                            Холбогдох эх сурвалжууд
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-xs text-[#b5afa4]">
                            {item.response.sources.map((s, idx) => (
                              <li key={idx}>
                                <span className="text-[#e7e1d5]">{s.title}</span>
                                {s.type && <span className="text-[#8d867a]"> · {s.type}</span>}
                                {s.note && <span className="block text-[11px] text-[#9c968b]">{s.note}</span>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.response.followUpQuestions && item.response.followUpQuestions.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.response.followUpQuestions.slice(0, 3).map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => void askQuestion(fq)}
                              className="border border-[#d4a85a]/25 bg-black px-2.5 py-1.5 text-[11px] text-[#d4a85a] hover:border-[#f2d58e] cursor-pointer"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Right 5 cols: Synchronized Mongolia vs World Timeline Table */}
        <aside className="lg:col-span-5">
          <div className="border border-[#d4a85a]/25 bg-[#0e0e0e] p-5">
            <h2 className="font-display text-2xl font-medium text-[#f2d58e]">
              Монгол ба Дэлхийн түүхийн зэрэгцүүлэл
            </h2>
            <p className="mt-1.5 text-xs text-[#9c968b]">
              Цаг үеийг сонгон газрын зураг дээр шууд харна уу.
            </p>

            <div className="mt-5 divide-y divide-[#d4a85a]/15">
              {HISTORICAL_ERAS.filter((e) => e.mapMode !== 'unmapped').map((era) => (
                <div key={era.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-[#f2d58e]">
                      {era.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToYear(era.displayYear)}
                      className="text-[11px] text-[#d4a85a] hover:text-white underline underline-offset-2 cursor-pointer"
                    >
                      Зургаар үзэх
                    </button>
                  </div>
                  <div className="mt-2 grid gap-2 text-xs leading-relaxed">
                    <p className="text-[#dfd8ca]">
                      <span className="text-[#c8a767]">Монгол: </span>
                      {era.parallelComparison.mongolia}
                    </p>
                    <p className="text-[#a8a296]">
                      <span className="text-[#8f897e]">Дэлхий: </span>
                      {era.parallelComparison.world}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
