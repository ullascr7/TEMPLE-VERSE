import React, { useState } from 'react';
import { BookOpen, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { AssistantResponse, TempleSummary } from '../types/temple';

interface TempleAssistantPanelProps {
  templeId?: number | null;
  templeName?: string;
  templesCatalog?: TempleSummary[];
  onSelectTempleSlug?: (slug: string) => void;
}

export const TempleAssistantPanel: React.FC<TempleAssistantPanelProps> = ({
  templeId: fixedTempleId,
  templeName,
  templesCatalog = [],
  onSelectTempleSlug,
}) => {
  const { language, setLanguage, bi } = useLanguage();
  const [selectedTempleId, setSelectedTempleId] = useState<number | ''>(fixedTempleId ?? '');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AssistantResponse | null>(null);

  const effectiveTempleId = fixedTempleId ?? (selectedTempleId ? Number(selectedTempleId) : null);

  const suggestedPrompts = fixedTempleId
    ? [
        bi(
          'What inscriptions document the patronage and date of this temple?',
          'ಈ ದೇವಾಲಯದ ಪೋಷಣೆ ಮತ್ತು ಕಾಲವನ್ನು ದಾಖಲಿಸುವ ಶಾಸನಗಳು ಯಾವುವು?'
        ),
        bi(
          'How does archaeological evidence differ from local oral legend here?',
          'ಇಲ್ಲಿನ ಪುರಾತತ್ವ ಪುರಾವೆಗಳು ಸ್ಥಳೀಯ ಐತಿಹ್ಯದಿಂದ ಹೇಗೆ ಭಿನ್ನವಾಗಿವೆ?'
        ),
        bi(
          'What architectural elements are documented, and are any details disputed?',
          'ದಾಖಲಾದ ವಾಸ್ತುಶಿಲ್ಪದ ಅಂಶಗಳು ಯಾವುವು ಮತ್ತು ಯಾವುದಾದರೂ ವಿವಾದಗಳಿವೆಯೇ?'
        ),
      ]
    : [
        bi(
          'What does epigraphic evidence say about Belur Chennakeshava Temple?',
          'ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯದ ಕುರಿತು ಶಾಸನ ಪುರಾವೆಗಳು ಏನು ಹೇಳುತ್ತವೆ?'
        ),
        bi(
          'Compare Virupaksha at Hampi with Virupaksha at Pattadakal.',
          'ಹಂಪಿಯ ವಿರೂಪಾಕ್ಷ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯಗಳ ವ್ಯತ್ಯಾಸ ತಿಳಿಸಿ.'
        ),
        bi(
          'How was the Kailasa temple at Ellora excavated?',
          'ಎಲ್ಲೋರಾದ ಕೈಲಾಸ ದೇವಾಲಯವನ್ನು ಹೇಗೆ ಕೊರೆಯಲಾಯಿತು?'
        ),
      ];

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (q.length < 3) return;
    if (promptText) setQuestion(promptText);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          templeId: effectiveTempleId,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to retrieve answer from the archive.');
      }
      setResponse(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : bi('Assistant request failed.', 'ಸಹಾಯಕ ವಿನಂತಿ ವಿಫಲವಾಗಿದೆ.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-lg border border-stone-200 bg-[#FAF8F4] p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
            {bi('Evidence-Grounded Archival Q&A', 'ದಾಖಲೆ ಆಧಾರಿತ ಜ್ಞಾನ ಸಹಾಯಕ')}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
            {templeName
              ? bi(`Ask about ${templeName}`, `${templeName} ಕುರಿತು ಪ್ರಶ್ನಿಸಿ`)
              : bi('TempleVerse Research Assistant', 'ಟೆಂಪಲ್‌ವರ್ಸ್ ಸಂಶೋಧನಾ ಸಹಾಯಕ')}
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-stone-600">
            {bi(
              'Retrieves verified claims, inscriptions, and citations from the TempleVerse database before synthesizing an answer. Distinguishes epigraphy from oral tradition.',
              'ದತ್ತಸಂಚಯದಲ್ಲಿರುವ ಶಾಸನಗಳು, ಐತಿಹಾಸಿಕ ದಾಖಲೆಗಳು ಮತ್ತು ಆಕರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಉತ್ತರಿಸುತ್ತದೆ. ಪುರಾತತ್ವ ಪುರಾವೆ ಮತ್ತು ಐತಿಹ್ಯವನ್ನು ಪ್ರತ್ಯೇಕಿಸುತ್ತದೆ.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-500">{bi('Response:', 'ಭಾಷೆ:')}</span>
          <div className="inline-flex rounded-md border border-stone-300 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                language === 'en' ? 'bg-[#1C1917] text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                language === 'kn' ? 'bg-[#1C1917] text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </div>
      </div>

      {!fixedTempleId && templesCatalog.length > 0 && (
        <div className="mt-5">
          <label className="block text-xs font-medium text-stone-700">
            {bi('Scope to a specific temple (optional)', 'ನಿರ್ದಿಷ್ಟ ದೇವಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ (ಐಚ್ಛಿಕ)')}
          </label>
          <select
            value={selectedTempleId}
            onChange={(e) => setSelectedTempleId(e.target.value ? Number(e.target.value) : '')}
            className="mt-1.5 w-full max-w-md rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A7026] focus:outline-none"
          >
            <option value="">
              {bi('Auto-detect temple from question', 'ಪ್ರಶ್ನೆಯಿಂದ ದೇವಾಲಯವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸಿ')}
            </option>
            {templesCatalog.map((t) => (
              <option key={t.id} value={t.id}>
                {bi(t.canonicalNameEn, t.canonicalNameKn)} ({t.state})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {suggestedPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleAsk(prompt)}
            className="cursor-pointer rounded-md border border-stone-300 bg-white px-3 py-1.5 text-left text-xs text-stone-700 transition-colors hover:border-[#9A7026] hover:text-[#1C1917]"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={bi(
            'Ask a historical, architectural, or epigraphic question...',
            'ಇತಿಹಾಸ, ವಾಸ್ತುಶಿಲ್ಪ ಅಥವಾ ಶಾಸನಗಳಿಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆ ಕೇಳಿ...'
          )}
          className="flex-1 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#9A7026] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 3}
          className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#9A7026] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span>{loading ? bi('Retrieving...', 'ಹುಡುಕುತ್ತಿದೆ...') : bi('Ask Archive', 'ಪ್ರಶ್ನಿಸಿ')}</span>
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-6 space-y-3 border-t border-stone-200 pt-5">
          <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-full animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-stone-200" />
        </div>
      )}

      {!loading && response && (
        <div className="mt-6 space-y-5 border-t border-stone-200 pt-6">
          {response.matchedTemple && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
              <span>
                {bi('Retrieved record:', 'ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆ:')}{' '}
                <strong className="font-medium text-[#1C1917]">
                  {bi(response.matchedTemple.canonicalNameEn, response.matchedTemple.canonicalNameKn)}
                </strong>
                {response.matchedTemple.isSampleData &&
                  ` · ${bi('Sample Archival Record', 'ಮಾದರಿ ದಾಖಲೆ')}`}
              </span>
              {onSelectTempleSlug && (
                <button
                  type="button"
                  onClick={() => onSelectTempleSlug(response.matchedTemple!.slug)}
                  className="cursor-pointer font-medium text-[#9A7026] underline-offset-4 hover:underline"
                >
                  {bi('Open Full Profile', 'ಪೂರ್ಣ ವಿವರ ನೋಡಿ')}
                </button>
              )}
            </div>
          )}

          <div className="prose prose-stone max-w-none">
            <p className="text-base leading-relaxed whitespace-pre-line text-[#1C1917]">
              {response.answer}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {response.evidenceVsTraditionNote && (
              <div className="rounded-md border border-stone-200 bg-white p-4">
                <p className="text-xs font-semibold tracking-wider text-[#9A7026] uppercase">
                  {bi('Evidence vs. Tradition', 'ಪುರಾವೆ ಮತ್ತು ಪರಂಪರೆ')}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {response.evidenceVsTraditionNote}
                </p>
              </div>
            )}

            {response.gapsOrUncertainty && (
              <div className="rounded-md border border-stone-200 bg-white p-4">
                <p className="text-xs font-semibold tracking-wider text-stone-600 uppercase">
                  {bi('Gaps & Disputed Details', 'ಅಪೂರ್ಣ / ಚರ್ಚಿತ ಅಂಶಗಳು')}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {response.gapsOrUncertainty}
                </p>
              </div>
            )}
          </div>

          {response.citationsUsed.length > 0 && (
            <div className="rounded-md border border-stone-200 bg-[#F3EFE6] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-stone-700 uppercase">
                <BookOpen className="h-4 w-4 text-[#9A7026]" />
                <span>{bi('Cited Archive Sources', 'ಉಲ್ಲೇಖಿತ ಆಕರಗಳು')}</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-xs text-stone-700">
                {response.citationsUsed.map((cite, idx) => (
                  <li key={`${cite.sourceId}-${idx}`} className="border-t border-stone-300/60 pt-2 first:border-t-0 first:pt-0">
                    <span className="font-mono text-[11px] text-[#9A7026]">[SRC-{cite.sourceId}]</span>{' '}
                    <strong className="font-medium text-[#1C1917]">{cite.title}</strong>
                    {cite.referenceDetail ? ` (${cite.referenceDetail})` : ''} — {cite.citationText}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
