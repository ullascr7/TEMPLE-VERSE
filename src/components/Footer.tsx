import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { bi } = useLanguage();

  return (
    <footer className="border-t border-stone-800 bg-[#141210] text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-serif text-xl font-semibold text-[#FAF8F4]">TempleVerse India</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-400">
              {bi(
                "Discover India's Temple Heritage. A bilingual digital archive documenting historical claims, epigraphic inscriptions, architectural styles, and verified sacred geography.",
                'ಭಾರತದ ದೇಗುಲ ಪರಂಪರೆಯನ್ನು ಅನ್ವೇಷಿಸಿ. ಐತಿಹಾಸಿಕ ದಾಖಲೆಗಳು, ಶಾಸನಗಳು, ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ದೇಗುಲ ಪರಂಪರೆಯನ್ನು ಕನ್ನಡ ಹಾಗೂ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ದಾಖಲಿಸುವ ಡಿಜಿಟಲ್ ಜ್ಞಾನ ಕೋಶ.'
              )}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-[#FAF8F4]">
              {bi('Source Methodology & Scope', 'ಆಕರ ವಿಧಾನ ಮತ್ತು ವ್ಯಾಪ್ತಿ')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-400">
              {bi(
                'Every historical claim distinguishes epigraphic and archaeological evidence from oral or religious tradition. Initial catalog entries are clearly marked as sample records until verified by curatorial review. TempleVerse India does not claim comprehensive coverage of every temple in India.',
                'ಪ್ರತಿ ಐತಿಹಾಸಿಕ ಮಾಹಿತಿಯು ಶಾಸನಾಧಾರಿತ ಪುರಾವೆಗಳನ್ನು ಜಾನಪದ ಅಥವಾ ಧಾರ್ಮಿಕ ಪರಂಪರೆಯಿಂದ ಪ್ರತ್ಯೇಕಿಸುತ್ತದೆ. ಆರಂಭಿಕ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಮಾದರಿ ದಾಖಲೆಗಳಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.'
              )}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-[#FAF8F4]">
              {bi('Archive Sections', 'ಸಂಗ್ರಹ ವಿಭಾಗಗಳು')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'explore' })}
                  className="cursor-pointer text-stone-300 transition-colors hover:text-[#E6C785]"
                >
                  {bi('Temple Explorer & Search', 'ದೇವಾಲಯಗಳ ಶೋಧನೆ')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'map' })}
                  className="cursor-pointer text-stone-300 transition-colors hover:text-[#E6C785]"
                >
                  {bi('OpenStreetMap Heritage Atlas', 'ನಕ್ಷೆ ಅನ್ವೇಷಣೆ')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'architecture' })}
                  className="cursor-pointer text-stone-300 transition-colors hover:text-[#E6C785]"
                >
                  {bi('Architectural Typologies', 'ವಾಸ್ತುಶಿಲ್ಪ ಶೈಲಿಗಳು')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'inscriptions' })}
                  className="cursor-pointer text-stone-300 transition-colors hover:text-[#E6C785]"
                >
                  {bi('Inscription & Epigraphy Library', 'ಶಾಸನ ಗ್ರಂಥಾಲಯ')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'assistant' })}
                  className="cursor-pointer text-stone-300 transition-colors hover:text-[#E6C785]"
                >
                  {bi('Grounded AI Temple Assistant', 'ದಾಖಲೆ ಆಧಾರಿತ AI ಸಹಾಯಕ')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-stone-800/80 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>TempleVerse India · Bilingual Digital Heritage Platform (English & ಕನ್ನಡ)</p>
          <p>
            {bi(
              'Map data © OpenStreetMap contributors · Photographic credits displayed on each record',
              'ನಕ್ಷೆ ಮಾಹಿತಿ © OpenStreetMap ಕೊಡುಗೆದಾರರು · ಪ್ರತಿ ಚಿತ್ರದ ಕೃತಿಸ್ವಾಮ್ಯ ವಿವರ ದಾಖಲೆಯಲ್ಲಿದೆ'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};
