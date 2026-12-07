import React, { useEffect, useState } from 'react';
import { AppRoute } from '../components/Header';
import { TempleAssistantPanel } from '../components/TempleAssistantPanel';
import { useLanguage } from '../context/LanguageContext';
import { TempleSummary } from '../types/temple';

interface AssistantPageProps {
  initialTempleId?: number;
  onNavigate: (route: AppRoute) => void;
}

export const AssistantPage: React.FC<AssistantPageProps> = ({ initialTempleId, onNavigate }) => {
  const { bi } = useLanguage();
  const [temples, setTemples] = useState<TempleSummary[]>([]);

  useEffect(() => {
    fetch('/api/temples')
      .then((r) => r.json())
      .then((d) => setTemples(d.temples ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-12 text-[#1C1917]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 border-b border-stone-200 pb-6">
          <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
            {bi('Retrieval-Augmented Heritage Q&A', 'ದಾಖಲೆ ಆಧಾರಿತ ಪ್ರಶ್ನೋತ್ತರ')}
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold">
            {bi('AI Temple Assistant', 'AI ದೇವಾಲಯ ಸಂಶೋಧನಾ ಸಹಾಯಕ')}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            {bi(
              'Questions are answered by retrieving verified records and sources from the TempleVerse PostgreSQL archive first, then synthesizing a cited answer in English or Kannada.',
              'ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸುವ ಮುನ್ನ TempleVerse ದತ್ತಸಂಚಯದಿಂದ ಸಂಬಂಧಿತ ದಾಖಲೆ ಮತ್ತು ಆಕರಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತದೆ.'
            )}
          </p>
        </header>

        <TempleAssistantPanel
          templeId={initialTempleId}
          templesCatalog={temples}
          onSelectTempleSlug={(slug) => onNavigate({ page: 'temple', slug })}
        />
      </div>
    </div>
  );
};
