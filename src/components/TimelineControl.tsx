import { useState } from 'react';
import { Play, Pause, Search } from 'lucide-react';
import {
  QUICK_YEAR_PRESETS,
  TIMELINE_TICKS,
  formatHistoricalYear,
  getCertaintyMeta,
  parseHistoricalYear,
} from '../utils/timeline';
import type { EraDefinition } from '../types/atlas';

interface TimelineControlProps {
  selectedYear: number;
  activeEra: EraDefinition;
  isPlaying: boolean;
  onSelectYear: (year: number) => void;
  onTogglePlay: () => void;
}

export function TimelineControl({
  selectedYear,
  activeEra,
  isPlaying,
  onSelectYear,
  onTogglePlay,
}: TimelineControlProps) {
  const [manualInput, setManualInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseHistoricalYear(manualInput);
    if (parsed === null) {
      setInputError('Жнь: "МЭ 1206 он", "МЭӨ 209 он", "1271" гэж оруулна уу.');
      return;
    }
    setInputError(null);
    onSelectYear(parsed);
  };

  const certainty = getCertaintyMeta(activeEra.certainty);

  return (
    <section
      aria-label="Цаг хугацааны машин"
      className="w-full border border-[#d4a85a]/22 bg-[#0d0d0d] px-4 py-4 sm:px-6"
    >
      {/* Top row: current year, presets, and manual year input */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Цаг хугацааны аялал зогсоох' : 'Цаг хугацааны аялал эхлүүлэх'}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#d4a85a]/45 bg-[#1b1812] text-[#f2d58e] transition-colors hover:border-[#f2d58e] cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
            )}
          </button>

          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-sm font-medium text-[#f2d58e] tabular-nums">
                {formatHistoricalYear(selectedYear)}
              </span>
              <span className="text-[#9c968b]/50" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-[#e7e1d5]">{activeEra.label}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#9c968b]">
              {certainty.label}
              {activeEra.certainty === 'approximate' || activeEra.certainty === 'research_zone'
                ? ' — тасархай шугамаар ялгав'
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_YEAR_PRESETS.map((preset) => {
              const isActive = selectedYear === preset.year;
              return (
                <button
                  key={preset.year}
                  type="button"
                  onClick={() => {
                    setInputError(null);
                    onSelectYear(preset.year);
                  }}
                  className={`border px-2.5 py-1.5 font-mono text-[11px] tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#f2d58e] bg-[#2a2316] text-[#f9e6ad]'
                      : 'border-[#d4a85a]/25 bg-[#151515] text-[#c4bca9] hover:border-[#d4a85a]/60 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleManualSubmit} className="flex items-center gap-1.5">
            <label htmlFor="manual-year-input" className="sr-only">
              Он гараар оруулах
            </label>
            <input
              id="manual-year-input"
              type="text"
              value={manualInput}
              onChange={(e) => {
                setManualInput(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder="Жнь: 1206, МЭӨ 209"
              className="h-8 w-48 border border-[#d4a85a]/30 bg-black px-2.5 font-mono text-xs text-white placeholder:text-[#78736a] focus:border-[#f2d58e] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1 border border-[#d4a85a]/50 bg-[#1b1812] px-3 text-xs font-medium text-[#f2d58e] transition-colors hover:border-[#f2d58e] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3 w-3" aria-hidden="true" />
              <span>Үзэх</span>
            </button>
          </form>
        </div>
      </div>

      {inputError && (
        <p className="mt-2 text-xs text-[#e09d63]" role="alert">
          {inputError}
        </p>
      )}

      {/* Horizontal scrollable century rail */}
      <div className="mt-4 overflow-x-auto pb-2 atlas-scrollbar">
        <div className="flex items-stretch gap-1 min-w-max">
          {TIMELINE_TICKS.map((tick) => {
            const isSelected =
              selectedYear === tick.year ||
              (activeEra.displayYear === tick.year &&
                Math.abs(selectedYear - tick.year) < 40);
            return (
              <button
                key={tick.id}
                type="button"
                onClick={() => {
                  setInputError(null);
                  onSelectYear(tick.year);
                }}
                aria-pressed={isSelected}
                className={`group flex min-w-[68px] flex-col items-center gap-1.5 border px-2 py-2 text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-[#f2d58e] bg-[#241e13] text-[#f9e6ad]'
                    : 'border-transparent bg-[#151515] text-[#9c968b] hover:border-[#d4a85a]/35 hover:text-[#e7e1d5]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-[1.5px] transition-colors ${
                    isSelected ? 'bg-[#f2d58e]' : 'bg-[#d4a85a]/35 group-hover:bg-[#d4a85a]'
                  }`}
                />
                <span className="text-[11px] font-medium tabular-nums">{tick.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
