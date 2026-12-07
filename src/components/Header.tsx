import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export type AppRoute =
  | { page: 'home' }
  | { page: 'explore'; initialQuery?: string; initialState?: string; initialDynasty?: string; initialStyle?: string }
  | { page: 'temple'; slug: string }
  | { page: 'map' }
  | { page: 'architecture' }
  | { page: 'inscriptions' }
  | { page: 'assistant'; templeId?: number }
  | { page: 'admin' };

interface HeaderProps {
  currentPage: AppRoute['page'];
  onNavigate: (route: AppRoute) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const { language, toggleLanguage, bi } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ page: AppRoute['page']; en: string; kn: string; route: AppRoute }> = [
    { page: 'explore', en: 'Explore', kn: 'ಅನ್ವೇಷಿಸಿ', route: { page: 'explore' } },
    { page: 'map', en: 'Map', kn: 'ನಕ್ಷೆ', route: { page: 'map' } },
    { page: 'architecture', en: 'Architecture', kn: 'ವಾಸ್ತುಶಿಲ್ಪ', route: { page: 'architecture' } },
    { page: 'inscriptions', en: 'Inscriptions', kn: 'ಶಾಸನಗಳು', route: { page: 'inscriptions' } },
    { page: 'assistant', en: 'Assistant', kn: 'ಸಹಾಯಕ', route: { page: 'assistant' } },
  ];

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-[#120F0D]/95 text-[#FBF8F2] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="cursor-pointer whitespace-nowrap shrink-0 font-serif text-xl font-semibold tracking-wide text-[#FBF8F2] transition-colors hover:text-[#E6C473] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89232]"
        >
          TempleVerse India
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89232] ${
                  active
                    ? 'border-[#C89232] text-[#E6C473]'
                    : 'border-transparent text-stone-300 hover:border-stone-600 hover:text-white'
                }`}
              >
                {bi(item.en, item.kn)}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav({ page: 'admin' })}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89232] ${
              currentPage === 'admin'
                ? 'border-[#C89232] text-[#E6C473]'
                : 'border-transparent text-stone-300 hover:border-stone-600 hover:text-white'
            }`}
          >
            {bi('Admin', 'ನಿರ್ವಹಣೆ')}
          </button>
        </nav>

        {/* Zone 3: 1 primary action (Language switcher) + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'en' ? 'Switch to Kannada' : 'Switch to English'}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded border border-[#C89232]/60 bg-[#C89232]/15 px-3.5 py-2 text-xs font-medium tracking-wide text-[#E6C473] transition-colors hover:bg-[#C89232] hover:text-[#120F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89232]"
          >
            {language === 'en' ? 'ಕನ್ನಡ / EN' : 'English / ಕ'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-stone-700 text-stone-200 hover:border-stone-500 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-800 bg-[#141210] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`flex min-h-[44px] items-center rounded px-3 text-left text-sm font-medium ${
                  currentPage === item.page
                    ? 'bg-[#B58938]/20 text-[#E6C785]'
                    : 'text-stone-200 hover:bg-stone-900'
                }`}
              >
                {bi(item.en, item.kn)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav({ page: 'admin' })}
              className={`flex min-h-[44px] items-center rounded px-3 text-left text-sm font-medium ${
                currentPage === 'admin'
                  ? 'bg-[#B58938]/20 text-[#E6C785]'
                  : 'text-stone-200 hover:bg-stone-900'
              }`}
            >
              {bi('Admin Curatorial Console', 'ನಿರ್ವಾಹಕ ಸಂಪಾದಕೀಯ ಕೇಂದ್ರ')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
