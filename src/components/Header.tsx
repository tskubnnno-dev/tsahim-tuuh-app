import { Compass, BookOpen, Map, Archive, User, Shuffle } from 'lucide-react';
import type { NavTab } from '../types/atlas';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onRandomDiscovery: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; mobileIcon: typeof Compass }[] = [
  { id: 'home', label: 'Нүүр', mobileIcon: Compass },
  { id: 'map', label: 'Түүхэн газрын зураг', mobileIcon: Map },
  { id: 'archive', label: 'Архив', mobileIcon: Archive },
  { id: 'academy', label: 'Түүхийн академи', mobileIcon: BookOpen },
  { id: 'profile', label: 'Профайл', mobileIcon: User },
];

export function Header({ activeTab, onSelectTab, onRandomDiscovery }: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#d4a85a]/20 bg-black/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-xl font-semibold tracking-[0.14em] text-[#f2d58e] transition-opacity hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ЦАХИМ ТҮҮХ
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Үндсэн цэс"
            className="hidden md:flex items-center gap-6 lg:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 text-[13px] font-medium tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#f2d58e]'
                      : 'text-[#a8a296] hover:text-[#f5f2eb]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[1.5px] bg-gradient-to-r from-[#a86f3b] via-[#f2d58e] to-[#a86f3b]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={onRandomDiscovery}
            className="inline-flex items-center gap-2 border border-[#d4a85a]/55 bg-[#1b1812] px-3.5 py-2 text-xs font-medium tracking-[0.03em] text-[#f2d58e] transition-colors hover:border-[#f2d58e] hover:bg-[#2a2419] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#d4a85a]" aria-hidden="true" />
            <span className="hidden sm:inline">Санамсаргүй аймаг нээх</span>
            <span className="sm:hidden">Санамсаргүй</span>
          </button>
        </div>
      </header>

      {/* Mobile bottom navigation bar — compact height to respect <=15% sticky cap */}
      <nav
        aria-label="Гар утасны үндсэн цэс"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#d4a85a]/25 bg-black/95 backdrop-blur-sm md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.mobileIcon;
          const isActive = activeTab === item.id;
          const shortLabel =
            item.id === 'map'
              ? 'Зураг'
              : item.id === 'academy'
                ? 'Академи'
                : item.label;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[#f2d58e]' : 'text-[#8c867c]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              <span className="truncate max-w-full whitespace-nowrap">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
