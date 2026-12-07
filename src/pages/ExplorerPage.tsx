import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Compass, ExternalLink, FilterX, MapPin } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { SearchBarWithVoice } from '../components/SearchBarWithVoice';
import { TemplePlateVisual } from '../components/TemplePlateVisual';
import { useLanguage } from '../context/LanguageContext';
import { DisambiguationGroup, FilterFacets, TempleSummary } from '../types/temple';

interface ExplorerPageProps {
  initialQuery?: string;
  initialState?: string;
  initialDynasty?: string;
  initialStyle?: string;
  onNavigate: (route: AppRoute) => void;
}

interface DiscoveryResult {
  query: string;
  summary: string;
  thumbnailUrl?: string | null;
  citations: Array<{ title: string; uri: string }>;
  places: Array<{ displayName: string; lat: number | null; lon: number | null; type: string }>;
}

export const ExplorerPage: React.FC<ExplorerPageProps> = ({
  initialQuery = '',
  initialState = 'all',
  initialDynasty = 'all',
  initialStyle = 'all',
  onNavigate,
}) => {
  const { language, bi } = useLanguage();
  const [query, setQuery] = useState(initialQuery);
  const [stateFilter, setStateFilter] = useState(initialState);
  const [districtFilter, setDistrictFilter] = useState('all');
  const [dynastyFilter, setDynastyFilter] = useState(initialDynasty);
  const [styleFilter, setStyleFilter] = useState(initialStyle);
  const [deityFilter, setDeityFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [facets, setFacets] = useState<FilterFacets | null>(null);
  const [temples, setTemples] = useState<TempleSummary[]>([]);
  const [disambiguation, setDisambiguation] = useState<DisambiguationGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pan-India external discovery state
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [discoverResult, setDiscoverResult] = useState<DiscoveryResult | null>(null);
  const [requestedAddition, setRequestedAddition] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
    setStateFilter(initialState);
    setDynastyFilter(initialDynasty);
    setStyleFilter(initialStyle);
    setDistrictFilter('all');
    setDiscoverResult(null);
    setRequestedAddition(false);
  }, [initialQuery, initialState, initialDynasty, initialStyle]);

  useEffect(() => {
    fetch('/api/facets')
      .then((r) => r.json())
      .then((d) => setFacets(d))
      .catch(() => {});
  }, []);

  const runPanIndiaDiscovery = useCallback(
    async (searchText: string) => {
      const cleaned = searchText.trim();
      if (cleaned.length < 3) return;
      setDiscoverLoading(true);
      setDiscoverError(null);
      setRequestedAddition(false);
      try {
        const res = await fetch(
          `/api/discover?q=${encodeURIComponent(cleaned)}&lang=${language}`
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Pan-India lookup failed.');
        }
        setDiscoverResult(data);
      } catch (err) {
        setDiscoverError(
          err instanceof Error ? err.message : 'Unable to query external heritage index.'
        );
      } finally {
        setDiscoverLoading(false);
      }
    },
    [language]
  );

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDiscoverResult(null);
    setDiscoverError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (stateFilter !== 'all') params.set('state', stateFilter);
      if (districtFilter !== 'all') params.set('district', districtFilter);
      if (dynastyFilter !== 'all') params.set('dynasty', dynastyFilter);
      if (styleFilter !== 'all') params.set('style', styleFilter);
      if (deityFilter !== 'all') params.set('deity', deityFilter);
      if (periodFilter !== 'all') params.set('period', periodFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const res = await fetch(`/api/temples?${params.toString()}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Unable to load search results.');
      }
      const data = await res.json();
      const found: TempleSummary[] = data.temples ?? [];
      setTemples(found);
      setDisambiguation(data.disambiguationGroups ?? []);

      // Automatically invoke pan-India external lookup when query is specific and local catalog has 0 hits
      if (found.length === 0 && query.trim().length >= 3) {
        runPanIndiaDiscovery(query.trim());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  }, [
    query,
    stateFilter,
    districtFilter,
    dynastyFilter,
    styleFilter,
    deityFilter,
    periodFilter,
    statusFilter,
    runPanIndiaDiscovery,
  ]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleRequestArchiveAddition = async () => {
    if (!discoverResult) return;
    try {
      const res = await fetch('/api/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetEntity: `New Temple Request: ${discoverResult.query}`,
          suggestedChange: discoverResult.summary.slice(0, 1200),
          notes: `Requested via Pan-India Search Discovery for "${discoverResult.query}". External references: ${discoverResult.citations
            .map((c) => c.uri)
            .slice(0, 3)
            .join(', ')}`,
          submittedByEmail: 'explorer-visitor',
        }),
      });
      if (res.ok) {
        setRequestedAddition(true);
      }
    } catch {
      // Ignore error
    }
  };

  const availableDistricts =
    stateFilter !== 'all' && facets?.districtsByState?.[stateFilter]
      ? facets.districtsByState[stateFilter]
      : [];

  const clearFilters = () => {
    setQuery('');
    setStateFilter('all');
    setDistrictFilter('all');
    setDynastyFilter('all');
    setStyleFilter('all');
    setDeityFilter('all');
    setPeriodFilter('all');
    setStatusFilter('all');
    setDiscoverResult(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 text-[#1C1917]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-stone-200 pb-8">
          <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
            {bi('Pan-India Search & Catalog Explorer', 'ಅಖಿಲ ಭಾರತ ದೇವಾಲಯ ಶೋಧನೆ')}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">
            {bi('Explore Indian Temple Records', 'ಭಾರತೀಯ ದೇವಾಲಯ ದಾಖಲೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-stone-600">
            {bi(
              'Search our 40+ curated pan-India sample profiles by English name, Kannada script, alternate names, or location—or discover any temple across India via Google Search & OpenStreetMap lookup.',
              'ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡ ಹೆಸರು, ಪರ್ಯಾಯ ಹೆಸರುಗಳು, ರಾಜ್ಯ, ಜಿಲ್ಲೆ ಅಥವಾ ರಾಜವಂಶದ ಪ್ರಕಾರ ಹುಡುಕಿ — ಅಥವಾ ಭಾರತದ ಯಾವುದೇ ದೇವಾಲಯವನ್ನು ಆಕರ-ಆಧಾರಿತ ಶೋಧನೆಯ ಮೂಲಕ ಹುಡುಕಿ.'
            )}
          </p>

          <div className="mt-6 max-w-3xl">
            <SearchBarWithVoice
              value={query}
              onChange={setQuery}
              onSubmit={(q) => setQuery(q)}
              onSelectSlug={(slug) => onNavigate({ page: 'temple', slug })}
              variant="compact"
            />
          </div>
        </div>

        {/* Multi-Facet Filter Bar */}
        <div className="mt-6 grid gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('State', 'ರಾಜ್ಯ')}
            </label>
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setDistrictFilter('all');
              }}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All States', 'ಎಲ್ಲಾ ರಾಜ್ಯಗಳು')}</option>
              {(facets?.states ?? []).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('District', 'ಜಿಲ್ಲೆ')}
            </label>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              disabled={stateFilter === 'all'}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none disabled:opacity-50"
            >
              <option value="all">
                {stateFilter === 'all'
                  ? bi('Select state first', 'ಮೊದಲು ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ')
                  : bi('All Districts', 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು')}
              </option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('Dynasty', 'ರಾಜವಂಶ')}
            </label>
            <select
              value={dynastyFilter}
              onChange={(e) => setDynastyFilter(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Dynasties', 'ಎಲ್ಲಾ ರಾಜವಂಶಗಳು')}</option>
              {(facets?.dynasties ?? []).map((dyn) => (
                <option key={dyn} value={dyn}>
                  {dyn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('Architectural Style', 'ವಾಸ್ತುಶೈಲಿ')}
            </label>
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Styles', 'ಎಲ್ಲಾ ಶೈಲಿಗಳು')}</option>
              {(facets?.styles ?? []).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('Deity / Tradition', 'ಆರಾಧ್ಯ ದೈವ / ಪರಂಪರೆ')}
            </label>
            <select
              value={deityFilter}
              onChange={(e) => setDeityFilter(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Traditions', 'ಎಲ್ಲಾ ಪರಂಪರೆಗಳು')}</option>
              <option value="Shaiva">Shiva / Shaiva</option>
              <option value="Vaishnava">Vishnu / Vaishnava</option>
              <option value="Shakta">Devi / Shakta</option>
              <option value="Saura">Surya / Saura</option>
              <option value="Jain">Jain Tirthankaras</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('Historical Period', 'ಐತಿಹಾಸಿಕ ಕಾಲಘಟ್ಟ')}
            </label>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Periods', 'ಎಲ್ಲಾ ಕಾಲಘಟ್ಟಗಳು')}</option>
              <option value="early">{bi('Early Medieval (up to 9th c. CE)', 'ಪ್ರಾರಂಭಿಕ ಮಧ್ಯಯುಗ (9ನೇ ಶತಮಾನದವರೆಗೆ)')}</option>
              <option value="medieval">{bi('10th–13th Century CE', '10–13ನೇ ಶತಮಾನ')}</option>
              <option value="late">{bi('14th Century CE & Later', '14ನೇ ಶತಮಾನದ ನಂತರ')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              {bi('Heritage & Verification Status', 'ಪರಂಪರೆ ಮತ್ತು ಪರಿಶೀಲನಾ ಸ್ಥಿತಿ')}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Records', 'ಎಲ್ಲಾ ದಾಖಲೆಗಳು')}</option>
              <option value="unesco">{bi('UNESCO World Heritage Sites', 'ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆ ತಾಣಗಳು')}</option>
              <option value="sample">{bi('Sample Records (Unverified)', 'ಮಾದರಿ ದಾಖಲೆಗಳು')}</option>
              <option value="verified">{bi('Curator Verified Only', 'ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳು ಮಾತ್ರ')}</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-stone-300 bg-[#FAF8F4] px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-[#1C1917] hover:text-[#1C1917]"
            >
              <FilterX className="h-4 w-4" />
              <span>{bi('Reset Filters', 'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ')}</span>
            </button>
          </div>
        </div>

        {/* Duplicate Temple Name Disambiguation Banner */}
        {!loading && disambiguation.length > 0 && (
          <div className="mt-6 rounded-lg border border-[#B58938]/60 bg-[#F4EFE6] p-5">
            {disambiguation.map((group) => (
              <div key={group.sharedNameEn}>
                <p className="text-xs font-semibold tracking-wider text-[#9A7026] uppercase">
                  {bi(
                    'Multiple Temples Share This Name — Select the Exact Monument',
                    'ಒಂದೇ ಹೆಸರಿನ ಅನೇಕ ದೇವಾಲಯಗಳು — ನಿಖರವಾದ ಸ್ಮಾರಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ'
                  )}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {group.candidates.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => onNavigate({ page: 'temple', slug: cand.slug })}
                      className="cursor-pointer rounded border border-stone-300 bg-white p-3.5 text-left transition-colors hover:border-[#9A7026]"
                    >
                      <p className="font-serif text-lg font-semibold text-[#1C1917]">
                        {bi(cand.canonicalNameEn, cand.canonicalNameKn)}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-600">
                        {cand.district}, {cand.state} · {cand.dynasty} · {cand.constructionPeriod}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Result Count & Pan-India Lookup Button */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
          <p className="tabular-nums">
            {loading
              ? bi('Searching archive...', 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ...')
              : bi(
                  `${temples.length} curated record(s) matched`,
                  `${temples.length} ದೇವಾಲಯ ದಾಖಲೆಗಳು ಲಭ್ಯವಿವೆ`
                )}
          </p>
          {query.trim().length >= 3 && temples.length > 0 && !discoverResult && (
            <button
              type="button"
              onClick={() => runPanIndiaDiscovery(query.trim())}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#9A7026] hover:underline"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>
                {bi(
                  `Also search "${query.trim()}" across wider Indian web & map sources`,
                  `"${query.trim()}" ಗಾಗಿ ಬಾಹ್ಯ ಭಾರತೀಯ ಆಕರಗಳಲ್ಲೂ ಹುಡುಕಿ`
                )}
              </span>
            </button>
          )}
        </div>

        {/* Pan-India External Search-Grounded Discovery Result */}
        {(discoverLoading || discoverError || discoverResult) && (
          <section className="mt-6 rounded-lg border border-[#C59B48]/50 bg-[#F4EFE6] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-3">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#9A7026] uppercase">
                  {bi(
                    'External Pan-India Discovery · Unverified Draft Reference',
                    'ಅಖಿಲ ಭಾರತ ಬಾಹ್ಯ ಶೋಧನೆ · ಪರಿಶೀಲನೆಗೆ ಬಾಕಿಯಿರುವ ಕರಡು'
                  )}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                  {bi(`Lookup for "${query.trim()}"`, `"${query.trim()}" ಶೋಧನಾ ಫಲಿತಾಂಶ`)}
                </h2>
              </div>
              {discoverResult && !requestedAddition && (
                <button
                  type="button"
                  onClick={handleRequestArchiveAddition}
                  className="cursor-pointer rounded border border-[#1C1917] bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9A7026]"
                >
                  {bi('Queue for Curatorial Addition', 'ಸಂಗ್ರಹಕ್ಕೆ ಸೇರಿಸಲು ವಿನಂತಿಸಿ')}
                </button>
              )}
              {requestedAddition && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{bi('Queued for admin review', 'ಸಂಪಾದಕರ ಪರಿಶೀಲನೆಗೆ ಸೇರ್ಪಡೆಯಾಗಿದೆ')}</span>
                </span>
              )}
            </div>

            {discoverLoading && (
              <div className="mt-4 space-y-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-stone-300" />
                <div className="h-4 w-full animate-pulse rounded bg-stone-300" />
              </div>
            )}

            {discoverError && (
              <p className="mt-4 text-sm text-red-800">{discoverError}</p>
            )}

            {discoverResult && !discoverLoading && (
              <div className="mt-4 space-y-5">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {discoverResult.thumbnailUrl && (
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded border border-stone-300 bg-[#141210] sm:w-56">
                      <img
                        src={discoverResult.thumbnailUrl}
                        alt={discoverResult.query}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="flex-1 text-sm leading-relaxed whitespace-pre-line text-stone-800">
                    {discoverResult.summary}
                  </p>
                </div>

                {discoverResult.places.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-stone-600 uppercase">
                      {bi('OpenStreetMap India Locations', 'OpenStreetMap ಭಾರತದ ಸ್ಥಳಗಳು')}
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {discoverResult.places.map((pl, idx) => (
                        <div
                          key={`${pl.displayName}-${idx}`}
                          className="flex items-start gap-2 rounded border border-stone-300 bg-white p-3 text-xs"
                        >
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7026]" />
                          <div>
                            <p className="font-medium text-[#1C1917]">{pl.displayName}</p>
                            {pl.lat != null && pl.lon != null && (
                              <p className="mt-0.5 font-mono text-[11px] text-stone-500 tabular-nums">
                                {pl.lat.toFixed(4)}° N, {pl.lon.toFixed(4)}° E
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {discoverResult.citations.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-stone-600 uppercase">
                      {bi('Grounded Web Sources', 'ಆಧಾರಿತ ವೆಬ್ ಆಕರಗಳು')}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {discoverResult.citations.map((cite) => (
                        <li key={cite.uri}>
                          <a
                            href={cite.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#9A7026] hover:underline"
                          >
                            <span>{cite.title}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Error / Empty / Curated Results */}
        {error ? (
          <div className="mt-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchResults}
              className="cursor-pointer rounded border border-red-300 bg-white px-3 py-1.5 text-xs font-medium"
            >
              {bi('Retry', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')}
            </button>
          </div>
        ) : loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-lg border border-stone-200 bg-stone-100" />
            ))}
          </div>
        ) : temples.length === 0 ? (
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-10 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {bi(
                'No matching curated temple profile in the sample database',
                'ಮಾದರಿ ದತ್ತಸಂಚಯದಲ್ಲಿ ಹೊಂದಾಣಿಕೆಯ ದೇವಾಲಯ ಕಂಡುಬಂದಿಲ್ಲ'
              )}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600">
              {bi(
                'See the External Pan-India Discovery summary above (when searched) or reset your filters to browse all 40 pan-India sample records.',
                'ಮೇಲಿನ ಅಖಿಲ ಭಾರತ ಬಾಹ್ಯ ಶೋಧನಾ ವಿವರವನ್ನು ನೋಡಿ ಅಥವಾ ಎಲ್ಲಾ 40 ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ನೋಡಲು ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ.'
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 cursor-pointer rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#9A7026]"
            >
              {bi('Show All 40 Sample Records', 'ಎಲ್ಲಾ 40 ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಿ')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {temples.map((temple) => (
              <article
                key={temple.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-colors hover:border-[#B58938]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                  className="aspect-[4/3] w-full cursor-pointer text-left"
                >
                  <TemplePlateVisual
                    imageUrl={temple.primaryImage?.imageUrl}
                    alt={temple.canonicalNameEn}
                    title={bi(temple.canonicalNameEn, temple.canonicalNameKn)}
                    subtitle={`${temple.district}, ${temple.state}`}
                    architecturalStyle={temple.architecturalStyle}
                    className="h-full w-full"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs text-stone-500">
                      <span>{temple.district}, {temple.state}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {temple.isSampleData
                          ? bi('Sample Data', 'ಮಾದರಿ ದತ್ತಾಂಶ')
                          : bi('Verified Profile', 'ಪರಿಶೀಲಿತ ದಾಖಲೆ')}
                      </span>
                    </p>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                        className="cursor-pointer text-left hover:text-[#9A7026]"
                      >
                        {bi(temple.canonicalNameEn, temple.canonicalNameKn)}
                      </button>
                    </h2>

                    {language === 'en' && temple.canonicalNameKn && (
                      <p className="mt-0.5 text-sm text-stone-500">{temple.canonicalNameKn}</p>
                    )}

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
                      {bi(temple.overviewEn, temple.overviewKn)}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-stone-100 pt-3 text-xs text-stone-500">
                    <div className="flex items-center justify-between">
                      <span className="truncate pr-2">
                        {temple.dynasty || temple.architecturalStyle}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                        className="shrink-0 cursor-pointer font-medium text-[#9A7026] hover:underline"
                      >
                        {bi('Open Profile →', 'ವಿವರ ನೋಡಿ →')}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
