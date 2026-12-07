import React, { useCallback, useEffect, useState } from 'react';
import { ScrollText, Search } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { useLanguage } from '../context/LanguageContext';
import { InscriptionRecord, SourceRecord } from '../types/temple';

interface InscriptionLibraryRow {
  inscription: InscriptionRecord;
  temple: {
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    state: string;
    district: string;
  };
  source: SourceRecord | null;
}

interface InscriptionLibraryPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const InscriptionLibraryPage: React.FC<InscriptionLibraryPageProps> = ({ onNavigate }) => {
  const { bi } = useLanguage();
  const [rows, setRows] = useState<InscriptionLibraryRow[]>([]);
  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (languageFilter !== 'all') params.set('language', languageFilter);
      const res = await fetch(`/api/inscriptions?${params.toString()}`);
      if (!res.ok) throw new Error('Unable to load inscriptions.');
      const data = await res.json();
      setRows(data.inscriptions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inscriptions.');
    } finally {
      setLoading(false);
    }
  }, [query, languageFilter]);

  useEffect(() => {
    loadInscriptions();
  }, [loadInscriptions]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-12 text-[#1C1917]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-stone-200 pb-8">
          <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
            {bi('Epigraphic Corpus', 'ಶಾಸನ ಸಂಗ್ರಹ')}
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold sm:text-5xl">
            {bi('Inscription Library', 'ಶಾಸನ ಗ್ರಂಥಾಲಯ')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-stone-600">
            {bi(
              'Browse documented stone and copper-plate inscriptions with script metadata, source institutions, and translated excerpts.',
              'ಕಲ್ಲಿನ ಮತ್ತು ತಾಮ್ರಪತ್ರ ಶಾಸನಗಳ ಲಿಪಿ, ಭಾಷೆ, ಆಕರ ಸಂಸ್ಥೆ ಮತ್ತು ಅನುವಾದದ ಭಾಗಗಳನ್ನು ಇಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.'
            )}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute top-3 left-3.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={bi(
                  'Search by inscription number, temple name, or keyword...',
                  'ಶಾಸನ ಸಂಖ್ಯೆ, ದೇವಾಲಯ ಅಥವಾ ವಿಷಯದ ಮೂಲಕ ಹುಡುಕಿ...'
                )}
                className="w-full rounded-md border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-[#9A7026] focus:outline-none"
              />
            </div>

            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label={bi('Filter by inscription language', 'ಶಾಸನದ ಭಾಷೆ ಫಿಲ್ಟರ್')}
              className="rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Languages', 'ಎಲ್ಲಾ ಭಾಷೆಗಳು')}</option>
              <option value="Kannada">Kannada / Old Kannada</option>
              <option value="Sanskrit">Sanskrit</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>
        </header>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-lg bg-stone-200" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-10 text-center">
            <p className="text-sm text-stone-600">
              {bi('No inscriptions match the current filter.', 'ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಶಾಸನಗಳು ಕಂಡುಬಂದಿಲ್ಲ.')}
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {rows.map(({ inscription, temple, source }) => (
              <article key={inscription.id} className="rounded-lg border border-stone-200 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#9A7026]">
                    <ScrollText className="h-3.5 w-3.5" />
                    {inscription.inscriptionNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                    className="cursor-pointer font-medium text-[#1C1917] hover:text-[#9A7026] hover:underline"
                  >
                    {bi(temple.canonicalNameEn, temple.canonicalNameKn)} ({temple.state}) →
                  </button>
                </div>

                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                  {bi(inscription.titleEn, inscription.titleKn)}
                </h2>

                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-500">
                  <div>
                    <dt className="inline font-medium text-stone-700">{bi('Language:', 'ಭಾಷೆ:')} </dt>
                    <dd className="inline">{inscription.language}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-stone-700">{bi('Script:', 'ಲಿಪಿ:')} </dt>
                    <dd className="inline">{inscription.script}</dd>
                  </div>
                  {inscription.dateEstimate && (
                    <div>
                      <dt className="inline font-medium text-stone-700">{bi('Date:', 'ಕಾಲ:')} </dt>
                      <dd className="inline font-mono tabular-nums">{inscription.dateEstimate}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="inline font-medium text-stone-700">{bi('Institution:', 'ಆಕರ ಸಂಸ್ಥೆ:')} </dt>
                    <dd className="inline">{inscription.sourceInstitution}</dd>
                  </div>
                </dl>

                <p className="mt-4 text-sm leading-relaxed text-stone-700">
                  {bi(inscription.summaryEn, inscription.summaryKn)}
                </p>

                {(inscription.translationExcerptEn || inscription.translationExcerptKn) && (
                  <blockquote className="mt-4 rounded border border-stone-200 bg-[#FAF8F4] p-4 font-serif text-base italic text-stone-800">
                    “{bi(inscription.translationExcerptEn, inscription.translationExcerptKn)}”
                  </blockquote>
                )}

                {source && (
                  <p className="mt-3 text-xs text-stone-500">
                    {bi('Bibliographic Reference:', 'ಗ್ರಂಥಸೂಚಿ:')} {source.citationText}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
