import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, MapPin, ScrollText, Shuffle } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { SearchBarWithVoice } from '../components/SearchBarWithVoice';
import { TemplePlateVisual } from '../components/TemplePlateVisual';
import { useLanguage } from '../context/LanguageContext';
import { TempleSummary } from '../types/temple';

interface TimelineEntry {
  event: {
    id: number;
    dateLabel: string;
    titleEn: string;
    titleKn: string | null;
    descriptionEn: string;
    descriptionKn: string | null;
    dynasty: string | null;
    eventType: string;
  };
  temple: {
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    state: string;
  };
}

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const REGIONAL_SPOTLIGHT_SLUGS = [
  {
    regionEn: 'North & Himalayas',
    regionKn: 'ಉತ್ತರ ಮತ್ತು ಹಿಮಾಲಯ',
    subEn: 'Kedarnath · Badrinath · Kashi · Martand',
    subKn: 'ಕೇದಾರನಾಥ · ಬದರಿನಾಥ · ಕಾಶಿ · ಮಾರ್ತಾಂಡ',
    stateQuery: 'Uttarakhand',
    preferredSlug: 'kedarnath-temple',
  },
  {
    regionEn: 'South & Dravida',
    regionKn: 'ದಕ್ಷಿಣ ಮತ್ತು ದ್ರಾವಿಡ',
    subEn: 'Thanjavur · Madurai · Rameswaram · Kerala',
    subKn: 'ತಂಜಾವೂರು · ಮಧುರೈ · ರಾಮೇಶ್ವರಂ · ಕೇರಳ',
    stateQuery: 'Tamil Nadu',
    preferredSlug: 'meenakshi-amman-temple-madurai',
  },
  {
    regionEn: 'Deccan & Hoysala',
    regionKn: 'ದಖನ್ ಮತ್ತು ಹೊಯ್ಸಳ',
    subEn: 'Belur · Hampi · Badami · Lepakshi',
    subKn: 'ಬೇಲೂರು · ಹಂಪಿ · ಬಾದಾಮಿ · ಲೇಪಾಕ್ಷಿ',
    stateQuery: 'Karnataka',
    preferredSlug: 'chennakeshava-temple-belur',
  },
  {
    regionEn: 'West & Maru-Gurjara',
    regionKn: 'ಪಶ್ಚಿಮ ಮತ್ತು ಮಾರು-ಗುರ್ಜರ',
    subEn: 'Somnath · Modhera · Dilwara · Ellora',
    subKn: 'ಸೋಮನಾಥ · ಮೊಧೇರಾ · ದಿಲ್ವಾರಾ · ಎಲ್ಲೋರಾ',
    stateQuery: 'Gujarat',
    preferredSlug: 'sun-temple-modhera',
  },
  {
    regionEn: 'East & Kalinga',
    regionKn: 'ಪೂರ್ವ ಮತ್ತು ಕಳಿಂಗ',
    subEn: 'Konark · Puri · Bhubaneswar · Kamakhya',
    subKn: 'ಕೋಣಾರ್ಕ್ · ಪುರಿ · ಭುವನೇಶ್ವರ · ಕಾಮಾಖ್ಯ',
    stateQuery: 'Odisha',
    preferredSlug: 'sun-temple-konark',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { language, setLanguage, bi } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [temples, setTemples] = useState<TempleSummary[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [tRes, tlRes] = await Promise.all([fetch('/api/temples'), fetch('/api/timeline')]);
        if (!tRes.ok || !tlRes.ok) {
          throw new Error('Unable to load temple heritage catalog.');
        }
        const [tData, tlData] = await Promise.all([tRes.json(), tlRes.json()]);
        if (!active) return;
        setTemples(tData.temples ?? []);
        setTimeline(tlData.events ?? []);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load archive.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const heroSpotlightTemples = useMemo(() => {
    const preferred = [
      'meenakshi-amman-temple-madurai',
      'kedarnath-temple',
      'sun-temple-konark',
      'chennakeshava-temple-belur',
    ];
    const picked = preferred
      .map((s) => temples.find((t) => t.slug === s))
      .filter((t): t is TempleSummary => Boolean(t));
    return picked.length > 0 ? picked : temples.slice(0, 4);
  }, [temples]);

  useEffect(() => {
    if (heroSpotlightTemples.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % heroSpotlightTemples.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSpotlightTemples.length]);

  const activeSpotlight = heroSpotlightTemples[spotlightIdx] ?? temples[0] ?? null;

  const handleSearchSubmit = (q: string) => {
    onNavigate({ page: 'explore', initialQuery: q });
  };

  const handleSurpriseTemple = () => {
    if (temples.length === 0) {
      onNavigate({ page: 'explore' });
      return;
    }
    const random = temples[Math.floor(Math.random() * temples.length)];
    onNavigate({ page: 'temple', slug: random.slug });
  };

  const stateCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of temples) {
      map.set(t.state, (map.get(t.state) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [temples]);

  const dynastyCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of temples) {
      if (t.dynasty) map.set(t.dynasty, (map.get(t.dynasty) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [temples]);

  // Curated showcase picks spanning pan-India photographed monuments
  const showcaseTemples = useMemo(() => {
    const slugs = [
      'brihadeeswarar-temple-thanjavur',
      'chennakeshava-temple-belur',
      'meenakshi-amman-temple-madurai',
      'sun-temple-konark',
      'kedarnath-temple',
      'kashi-vishwanath-temple-varanasi',
      'kailasa-temple-ellora',
      'somnath-temple-gujarat',
      'ramappa-temple-palampet',
    ];
    const chosen = slugs
      .map((s) => temples.find((t) => t.slug === s))
      .filter((t): t is TempleSummary => Boolean(t));
    if (chosen.length >= 6) return chosen;
    return temples.slice(0, 9);
  }, [temples]);

  const leadTemple = showcaseTemples[0] ?? null;
  const secondaryPair = showcaseTemples.slice(1, 3);
  const regionalHighlightGrid = showcaseTemples.slice(3, 9);

  return (
    <div className="bg-[#FBF8F2] text-[#1C1917]">
      {/* Full-Width Sanctuary Hero: Warm Sacred Illumination + Interactive Monument Preview */}
      <section className="relative overflow-visible bg-[#120F0D] text-[#FBF8F2]">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/src/assets/images/hero_indian_temple_1796652085708.jpg"
            alt="Ancient Indian carved stone temple courtyard bathed in warm golden illumination"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.03] object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120F0D]/80 via-[#120F0D]/60 to-[#120F0D]" />
          <div className="sanctuary-glow pointer-events-none absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
          {/* Top Bilingual & Tagline Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C89232]/25 pb-5">
            <p className="text-xs font-medium tracking-[0.22em] text-[#E6C473] uppercase">
              {bi("Discover India's Temple Heritage", 'ಭಾರತದ ದೇಗುಲ ಪರಂಪರೆಯನ್ನು ಅನ್ವೇಷಿಸಿ')}
            </p>

            <div className="inline-flex items-center rounded border border-[#C89232]/45 bg-[#1A1612]/90 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`cursor-pointer rounded px-3.5 py-1.5 font-medium transition-colors ${
                  language === 'en'
                    ? 'bg-[#C89232] text-[#120F0D]'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('kn')}
                className={`cursor-pointer rounded px-3.5 py-1.5 font-medium transition-colors ${
                  language === 'kn'
                    ? 'bg-[#C89232] text-[#120F0D]'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>
          </div>

          {/* Main Split Hero: Emotional Typographic Anchor + Interactive Monument Window */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <h1 className="font-serif text-4xl leading-[1.06] font-semibold tracking-tight text-[#FBF8F2] sm:text-5xl lg:text-6xl">
                  {bi(
                    'Where Stone Speaks Across Centuries.',
                    'ಶತಮಾನಗಳ ಇತಿಹಾಸ ಸಾರುವ ಭಾರತದ ದೇಗುಲ ಪರಂಪರೆ.'
                  )}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-300 sm:text-lg">
                  {bi(
                    'Step inside India’s living stone archives—from snow-clad Kedarnath and Chola bronze-era Brihadeeswarar to Hoysala Belur and coastal Karnataka shrines. Search in English or Kannada, inspect epigraphy, and wander verified sacred geography.',
                    'ಕೇದಾರನಾಥದ ಹಿಮಶಿಖರಗಳಿಂದ ತಂಜಾವೂರು ಬೃಹದೀಶ್ವರ ಮತ್ತು ಬೇಲೂರಿನ ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆಯವರೆಗೆ — ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹುಡುಕಿ, ಶಾಸನಾಧಾರಿತ ಇತಿಹಾಸವನ್ನು ಅನುಭವಿಸಿ.'
                  )}
                </p>
              </div>

              {/* Central Search Bar & Curiosity Discovery Triggers */}
              <div className="mt-8">
                <SearchBarWithVoice
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleSearchSubmit}
                  onSelectSlug={(slug) => onNavigate({ page: 'temple', slug })}
                  variant="hero"
                />

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs">
                  <span className="text-stone-400">
                    {bi('Curated journeys:', 'ವಿಶೇಷ ಅನ್ವೇಷಣೆ:')}
                  </span>
                  {[
                    { label: bi('UNESCO Monuments', 'ಯುನೆಸ್ಕೋ ತಾಣಗಳು'), action: () => onNavigate({ page: 'explore', initialQuery: '' }) },
                    { label: bi('Jyotirlinga Shrines', 'ಜ್ಯೋತಿರ್ಲಿಂಗಗಳು'), action: () => handleSearchSubmit('Kedarnath') },
                    { label: bi('Hoysala Sculpture', 'ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆ'), action: () => onNavigate({ page: 'explore', initialDynasty: 'Hoysala Dynasty' }) },
                    { label: bi('Chola Granites', 'ಚೋಳರ ವಾಸ್ತುಶಿಲ್ಪ'), action: () => onNavigate({ page: 'explore', initialDynasty: 'Chola Dynasty' }) },
                    { label: bi('ಬೇಲೂರು / ಹಂಪಿ', 'ಬೇಲೂರು / ಹಂಪಿ'), action: () => handleSearchSubmit('ಹಂಪಿ') },
                  ].map((journey) => (
                    <button
                      key={journey.label}
                      type="button"
                      onClick={journey.action}
                      className="cursor-pointer whitespace-nowrap border-b border-[#C89232]/40 pb-0.5 text-stone-200 transition-colors hover:border-[#E6C473] hover:text-[#E6C473]"
                    >
                      {journey.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleSurpriseTemple}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border border-[#9E2A1B] bg-[#9E2A1B]/85 px-3 py-1 font-medium text-[#FBF8F2] transition-colors hover:bg-[#B83221]"
                  >
                    <Shuffle className="h-3 w-3" />
                    <span>{bi('Surprise Me', 'ಯಾವುದಾದರೂ ದೇಗುಲ ನೋಡಿ')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Live Monument Sanctuary Spotlight Card */}
            <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#C89232]/35 bg-[#1A1612] lg:col-span-5">
              {activeSpotlight ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'temple', slug: activeSpotlight.slug })}
                    className="group relative aspect-[16/11] w-full cursor-pointer overflow-hidden text-left"
                  >
                    <TemplePlateVisual
                      imageUrl={activeSpotlight.primaryImage?.imageUrl}
                      alt={activeSpotlight.canonicalNameEn}
                      title={bi(activeSpotlight.canonicalNameEn, activeSpotlight.canonicalNameKn)}
                      subtitle={`${activeSpotlight.district}, ${activeSpotlight.state}`}
                      architecturalStyle={activeSpotlight.architecturalStyle}
                      className="h-full w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F0D] via-[#120F0D]/25 to-transparent" />
                    <div className="absolute right-5 bottom-4 left-5">
                      <p className="font-mono text-[11px] tracking-widest text-[#E6C473] uppercase">
                        {activeSpotlight.state} · {activeSpotlight.dynasty || activeSpotlight.architecturalStyle}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-semibold text-[#FBF8F2] group-hover:text-[#E6C473]">
                        {bi(activeSpotlight.canonicalNameEn, activeSpotlight.canonicalNameKn)}
                      </h2>
                    </div>
                  </button>

                  <div className="flex flex-col justify-between gap-4 p-5">
                    <p className="line-clamp-2 text-xs leading-relaxed text-stone-300">
                      {bi(activeSpotlight.overviewEn, activeSpotlight.overviewKn)}
                    </p>

                    <div className="flex items-center justify-between border-t border-stone-800 pt-3">
                      <div className="flex items-center gap-1.5" role="tablist" aria-label="Spotlight temples">
                        {heroSpotlightTemples.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSpotlightIdx(idx)}
                            aria-label={item.canonicalNameEn}
                            className={`h-1.5 cursor-pointer rounded-sm transition-all ${
                              idx === spotlightIdx
                                ? 'w-7 bg-[#C89232]'
                                : 'w-3 bg-stone-700 hover:bg-stone-500'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: activeSpotlight.slug })}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#E6C473] hover:text-white"
                      >
                        <span>{bi('Enter Profile', 'ವಿವರ ನೋಡಿ')}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-80 animate-pulse bg-stone-900" />
              )}
            </div>
          </div>

          {/* Anchored 4-Column Archive Index Strip */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-stone-800 pt-7 sm:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-medium text-[#E6C473] tabular-nums">
                {temples.length || 40}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                {bi('Photographed Indian Monuments', 'ಭಾರತದಾದ್ಯಂತ ಛಾಯಾಚಿತ್ರ ಸಹಿತ ದೇಗುಲಗಳು')}
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#E6C473] tabular-nums">
                {stateCounts.length || 14}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                {bi('States & Cultural Regions', 'ರಾಜ್ಯಗಳು ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಪ್ರದೇಶಗಳು')}
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#E6C473] tabular-nums">
                {timeline.length || 11}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                {bi('Epigraphic Timeline Entries', 'ಶಾಸನ ಆಧಾರಿತ ಕಾಲಾನುಕ್ರಮ ದಾಖಲೆಗಳು')}
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-[#FBF8F2]">EN · ಕನ್ನಡ</p>
              <p className="mt-1 text-xs text-stone-400">
                {bi('Bilingual Archive + Pan-India Discovery', 'ದ್ವಿಭಾಷಾ ಮತ್ತು ಅಖಿಲ ಭಾರತ ಶೋಧನೆ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Curatorial Note */}
      <div className="border-b border-stone-200 bg-[#F3ECE0] px-4 py-3 text-center text-xs text-stone-700">
        {bi(
          'Archival Note: Curated entries are demonstration sample profiles until institutional sign-off. Search any Indian temple name to also query external encyclopedic & map records.',
          'ಸೂಚನೆ: ಸಂಗ್ರಹದಲ್ಲಿರುವ ಆರಂಭಿಕ ದಾಖಲೆಗಳು ಮಾದರಿಗಳಾಗಿವೆ. ಭಾರತದ ಯಾವುದೇ ಇತರ ದೇವಾಲಯವನ್ನು ಹುಡುಕಲು ಮೇಲಿನ ಶೋಧನಾ ಪಟ್ಟಿಯನ್ನು ಬಳಸಿ.'
        )}
      </div>

      {/* Sacred Geography Visual Mosaic: 5 Photographic Corners of India */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9E2A1B] uppercase">
              {bi('Five Sacred Horizons', 'ಭಾರತದ ಐದು ದೇಗುಲ ವಲಯಗಳು')}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              {bi('Journey Across India’s Landscapes', 'ಪ್ರಾದೇಶಿಕ ಪರಂಪರೆಯ ಪಯಣ')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'map' })}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1C1917] hover:text-[#9E2A1B]"
          >
            <MapPin className="h-4 w-4 text-[#9E2A1B]" />
            <span>{bi('Open Full India Map', 'ಭಾರತದ ನಕ್ಷೆ ತೆರೆಯಿರಿ')}</span>
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {REGIONAL_SPOTLIGHT_SLUGS.map((region) => {
            const sample = temples.find((t) => t.slug === region.preferredSlug);
            return (
              <button
                key={region.regionEn}
                type="button"
                onClick={() => onNavigate({ page: 'explore', initialState: region.stateQuery })}
                className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-lg border border-stone-200 bg-[#1A1612] text-left"
              >
                <TemplePlateVisual
                  imageUrl={sample?.primaryImage?.imageUrl}
                  alt={region.regionEn}
                  title={bi(region.regionEn, region.regionKn)}
                  subtitle={bi(region.subEn, region.subKn)}
                  architecturalStyle={sample?.architecturalStyle}
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F0D]/90 via-[#120F0D]/30 to-transparent transition-opacity group-hover:opacity-95" />
                <div className="absolute right-4 bottom-4 left-4">
                  <h3 className="font-serif text-xl font-semibold text-[#FBF8F2] group-hover:text-[#E6C473]">
                    {bi(region.regionEn, region.regionKn)}
                  </h3>
                  <p className="mt-1 text-[11px] leading-snug text-stone-300">
                    {bi(region.subEn, region.subKn)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Exhibition Broadsheet Section: Lead Monument + Companions + Pan-India Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-300 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
              {bi('Curatorial Exhibition', 'ಪ್ರಮುಖ ಸ್ಮಾರಕಗಳ ಪ್ರದರ್ಶನ')}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              {bi('Featured Sacred Monuments', 'ಆಯ್ದ ಐತಿಹಾಸಿಕ ದೇವಾಲಯಗಳು')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'explore' })}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1C1917] transition-colors hover:text-[#9E2A1B]"
          >
            <span>
              {bi(`Browse All ${temples.length} Temples`, `ಎಲ್ಲಾ ${temples.length} ದೇವಾಲಯಗಳನ್ನು ನೋಡಿ`)}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="h-[460px] animate-pulse rounded-lg bg-stone-200 lg:col-span-7" />
            <div className="space-y-6 lg:col-span-5">
              <div className="h-52 animate-pulse rounded-lg bg-stone-200" />
              <div className="h-52 animate-pulse rounded-lg bg-stone-200" />
            </div>
          </div>
        ) : (
          <>
            {leadTemple && (
              <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
                {/* Lead Monument */}
                <article className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C89232] lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'temple', slug: leadTemple.slug })}
                    className="aspect-[16/10] w-full cursor-pointer overflow-hidden text-left"
                  >
                    <TemplePlateVisual
                      imageUrl={leadTemple.primaryImage?.imageUrl}
                      alt={leadTemple.canonicalNameEn}
                      title={bi(leadTemple.canonicalNameEn, leadTemple.canonicalNameKn)}
                      subtitle={`${leadTemple.district}, ${leadTemple.state}`}
                      architecturalStyle={leadTemple.architecturalStyle}
                      className="h-full w-full"
                    />
                  </button>
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <p className="text-xs text-stone-500">
                        <span>{leadTemple.district}, {leadTemple.state}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{leadTemple.dynasty}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{leadTemple.constructionPeriod}</span>
                      </p>
                      <h3 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'temple', slug: leadTemple.slug })}
                          className="cursor-pointer text-left transition-colors hover:text-[#9E2A1B]"
                        >
                          {bi(leadTemple.canonicalNameEn, leadTemple.canonicalNameKn)}
                        </button>
                      </h3>
                      {language === 'en' && leadTemple.canonicalNameKn && (
                        <p className="mt-1 text-sm text-stone-500">{leadTemple.canonicalNameKn}</p>
                      )}
                      <p className="mt-4 text-sm leading-relaxed text-stone-700 sm:text-base">
                        {bi(leadTemple.overviewEn, leadTemple.overviewKn)}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                      <span className="text-stone-500">
                        {leadTemple.architecturalStyle} · {bi('Sample Monograph', 'ಮಾದರಿ ದಾಖಲೆ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: leadTemple.slug })}
                        className="cursor-pointer font-semibold text-[#9E2A1B] hover:underline"
                      >
                        {bi('Read Monograph →', 'ಪೂರ್ಣ ವಿವರ ಓದಿ →')}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Two Stacked Companion Features */}
                <div className="flex flex-col gap-8 lg:col-span-5">
                  {secondaryPair.map((temple) => (
                    <article
                      key={temple.id}
                      className="group flex flex-1 flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C89232] sm:flex-row lg:flex-col xl:flex-row"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                        className="aspect-[4/3] w-full shrink-0 cursor-pointer overflow-hidden sm:w-48 lg:w-full xl:w-48"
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
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-xs text-stone-500">
                            {temple.state} · {temple.dynasty}
                          </p>
                          <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917]">
                            <button
                              type="button"
                              onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                              className="cursor-pointer text-left hover:text-[#9E2A1B]"
                            >
                              {bi(temple.canonicalNameEn, temple.canonicalNameKn)}
                            </button>
                          </h3>
                          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-stone-600">
                            {bi(temple.overviewEn, temple.overviewKn)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                          className="mt-3 cursor-pointer self-start text-xs font-semibold text-[#9E2A1B] hover:underline"
                        >
                          {bi('View Profile →', 'ವಿವರ ನೋಡಿ →')}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* 6-Card Pan-India Showcase Grid */}
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {regionalHighlightGrid.map((temple) => (
                <article
                  key={temple.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C89232]"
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
                        {temple.district}, {temple.state} · {temple.dynasty}
                      </p>
                      <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#1C1917]">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                          className="cursor-pointer text-left hover:text-[#9E2A1B]"
                        >
                          {bi(temple.canonicalNameEn, temple.canonicalNameKn)}
                        </button>
                      </h3>
                      {language === 'en' && temple.canonicalNameKn && (
                        <p className="mt-0.5 text-xs text-stone-500">{temple.canonicalNameKn}</p>
                      )}
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
                        {bi(temple.overviewEn, temple.overviewKn)}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                      <span className="truncate">{temple.architecturalStyle}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'temple', slug: temple.slug })}
                        className="shrink-0 cursor-pointer font-semibold text-[#9E2A1B] hover:underline"
                      >
                        {bi('Explore →', 'ನೋಡಿ →')}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Architectural Canons Dark Sanctuary Gallery */}
      <section className="heritage-lattice-dark border-y border-stone-800 py-16 text-[#FBF8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-800 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-[#E6C473] uppercase">
                {bi('Structural Grammar of Indian Shrines', 'ವಾಸ್ತುಶಿಲ್ಪ ಪರಂಪರೆಗಳು')}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">
                {bi('Browse by Architectural Style', 'ವಾಸ್ತುಶಿಲ್ಪ ಶೈಲಿಯ ಪ್ರಕಾರ ಅನ್ವೇಷಿಸಿ')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'architecture' })}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#E6C473] hover:underline"
            >
              <span>{bi('Read Architectural Guide', 'ವಾಸ್ತುಶಿಲ್ಪ ಮಾರ್ಗದರ್ಶಿ ಓದಿ')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'Nagara',
                kn: 'ನಾಗರ ಶೈಲಿ',
                desc: bi(
                  'Curvilinear shikhara spires & amalaka crowns across North, Central, and Eastern India.',
                  'ಉತ್ತರ, ಮಧ್ಯ ಮತ್ತು ಪೂರ್ವ ಭಾರತದ ವಕ್ರರೇಖೆಯ ಶಿಖರ ಮತ್ತು ಆಮಲಕ ರಚನೆ.'
                ),
                query: 'Nagara',
                shape: 'nagara',
              },
              {
                name: 'Dravida',
                kn: 'ದ್ರಾವಿಡ ಶೈಲಿ',
                desc: bi(
                  'Terraced pyramidal vimanas, walled prakara courts, and towering gateway gopurams.',
                  'ಮೆಟ್ಟಿಲುಗಳ ಪಿರಮಿಡ್ ಆಕಾರದ ವಿಮಾನ, ಪ್ರಾಕಾರ ಮತ್ತು ಗೋಪುರಗಳು.'
                ),
                query: 'Dravida',
                shape: 'dravida',
              },
              {
                name: 'Vesara',
                kn: 'ವೇಸರ ಶೈಲಿ',
                desc: bi(
                  'Deccan synthesis featuring stellate jagati platforms and lathe-turned soapstone pillars.',
                  'ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ ಮತ್ತು ಬಳಪದ ಕಲ್ಲಿನ ಸೂಕ್ಷ್ಮ ಕೆತ್ತನೆಯ ದಖನ್ ಶೈಲಿ.'
                ),
                query: 'Vesara',
                shape: 'vesara',
              },
              {
                name: 'Rock-Cut',
                kn: 'ಬಂಡೆ ಕೊರೆದ ಶೈಲಿ',
                desc: bi(
                  'Subterranean cave halls and top-down monolithic cliff excavations at Ellora & Badami.',
                  'ಎಲ್ಲೋರಾ ಮತ್ತು ಬಾದಾಮಿಯ ಏಕಶಿಲಾ ಹಾಗೂ ಗುಹಾಂತರ ದೇವಾಲಯಗಳು.'
                ),
                query: 'Rock-cut',
                shape: 'rockcut',
              },
            ].map((styleItem) => (
              <button
                key={styleItem.name}
                type="button"
                onClick={() => onNavigate({ page: 'explore', initialStyle: styleItem.query })}
                className="group flex cursor-pointer flex-col justify-between rounded-lg border border-stone-800 bg-[#1B1713] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C89232]"
              >
                <div>
                  <svg viewBox="0 0 120 72" className="h-16 w-28" fill="none">
                    <line x1="10" y1="64" x2="110" y2="64" stroke="#C89232" strokeOpacity="0.45" />
                    {styleItem.shape === 'nagara' && (
                      <>
                        <path d="M36 64 C40 40, 48 22, 60 12 C72 22, 80 40, 84 64 Z" stroke="#E6C473" strokeWidth="1.2" />
                        <ellipse cx="60" cy="10" rx="7" ry="2.5" stroke="#E6C473" />
                      </>
                    )}
                    {styleItem.shape === 'dravida' && (
                      <>
                        <rect x="30" y="50" width="60" height="14" stroke="#E6C473" strokeWidth="1.1" />
                        <rect x="38" y="38" width="44" height="12" stroke="#E6C473" strokeWidth="1.1" />
                        <rect x="46" y="26" width="28" height="12" stroke="#E6C473" strokeWidth="1.1" />
                        <path d="M51 26 C51 16, 69 16, 69 26 Z" stroke="#E6C473" />
                      </>
                    )}
                    {styleItem.shape === 'vesara' && (
                      <>
                        <polygon points="28,64 38,50 82,50 92,64" stroke="#E6C473" strokeWidth="1.1" />
                        <polygon points="38,50 48,36 72,36 82,50" stroke="#E6C473" strokeWidth="1.1" />
                        <polygon points="48,36 60,16 72,36" stroke="#E6C473" strokeWidth="1.1" />
                      </>
                    )}
                    {styleItem.shape === 'rockcut' && (
                      <>
                        <path d="M16 64 L16 20 L34 14 L86 14 L104 20 L104 64" stroke="#78716C" strokeWidth="1" />
                        <rect x="38" y="30" width="44" height="34" stroke="#E6C473" strokeWidth="1.2" />
                        <line x1="50" y1="30" x2="50" y2="64" stroke="#E6C473" strokeOpacity="0.6" />
                        <line x1="70" y1="30" x2="70" y2="64" stroke="#E6C473" strokeOpacity="0.6" />
                      </>
                    )}
                  </svg>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#FBF8F2] group-hover:text-[#E6C473]">
                    {bi(styleItem.name, styleItem.kn)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-400">{styleItem.desc}</p>
                </div>
                <p className="mt-5 text-xs font-medium text-[#E6C473]">
                  {bi('Filter temples →', 'ದೇವಾಲಯಗಳನ್ನು ನೋಡಿ →')}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by State & Dynasty Across India */}
      <section className="heritage-lattice-light border-b border-stone-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="rounded-lg border border-stone-200 bg-[#FBF8F2] p-7 lg:col-span-7">
              <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
                {bi('Pan-India Regional Index', 'ಭಾರತದ ರಾಜ್ಯಗಳ ಸೂಚಿ')}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                {bi('Browse by State', 'ರಾಜ್ಯದ ಪ್ರಕಾರ ಅನ್ವೇಷಿಸಿ')}
              </h2>
              <div className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2">
                {stateCounts.map(([stateName, count]) => (
                  <button
                    key={stateName}
                    type="button"
                    onClick={() => onNavigate({ page: 'explore', initialState: stateName })}
                    className="flex cursor-pointer items-center justify-between border-b border-stone-200 py-3 text-left text-sm transition-colors hover:text-[#9E2A1B]"
                  >
                    <span className="font-medium text-[#1C1917]">{stateName}</span>
                    <span className="font-mono text-xs text-stone-500 tabular-nums">{count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-[#FBF8F2] p-7 lg:col-span-5">
              <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
                {bi('Historical Patronage', 'ರಾಜವಂಶ ಪೋಷಣೆ')}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                {bi('Browse by Dynasty', 'ರಾಜವಂಶದ ಪ್ರಕಾರ')}
              </h2>
              <div className="mt-6 space-y-1">
                {dynastyCounts.map(([dynastyName, count]) => (
                  <button
                    key={dynastyName}
                    type="button"
                    onClick={() => onNavigate({ page: 'explore', initialDynasty: dynastyName })}
                    className="flex w-full cursor-pointer items-center justify-between border-b border-stone-200 py-3 text-left text-sm transition-colors hover:text-[#9E2A1B]"
                  >
                    <span className="truncate pr-3 font-medium text-[#1C1917]">{dynastyName}</span>
                    <span className="font-mono text-xs text-stone-500 tabular-nums">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Historical Timeline */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
              {bi('Chronology', 'ಕಾಲಾನುಕ್ರಮಣಿಕೆ')}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Historical Timeline of Construction & Additions', 'ನಿರ್ಮಾಣ ಮತ್ತು ವಿಸ್ತರಣೆಯ ಐತಿಹಾಸಿಕ ಕಾಲರೇಖೆ')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'inscriptions' })}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1C1917] hover:text-[#9E2A1B]"
          >
            <ScrollText className="h-4 w-4 text-[#9A7026]" />
            <span>{bi('Open Inscription Library', 'ಶಾಸನ ಗ್ರಂಥಾಲಯ ತೆರೆಯಿರಿ')}</span>
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {timeline.slice(0, 6).map((entry) => (
            <div
              key={entry.event.id}
              className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-6 transition-colors hover:border-[#C89232]"
            >
              <div>
                <p className="font-mono text-xs font-medium text-[#9A7026] tabular-nums">
                  {entry.event.dateLabel} · {entry.event.dynasty || entry.temple.state}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
                  {bi(entry.event.titleEn, entry.event.titleKn)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {bi(entry.event.descriptionEn, entry.event.descriptionKn)}
                </p>
              </div>
              <div className="mt-4 border-t border-stone-100 pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'temple', slug: entry.temple.slug })}
                  className="cursor-pointer text-xs font-semibold text-[#9E2A1B] hover:underline"
                >
                  {bi(entry.temple.canonicalNameEn, entry.temple.canonicalNameKn)} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explore Temple Map & AI Assistant Band */}
      <section className="heritage-lattice-dark border-t border-stone-800 py-16 text-[#FBF8F2]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest text-[#E6C473] uppercase">
              {bi('Verified Sacred Geography & Research Assistant', 'ಭೌಗೋಳಿಕ ನಕ್ಷೆ ಮತ್ತು ಸಂಶೋಧನಾ ಸಹಾಯಕ')}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              {bi('Explore Temple Locations on OpenStreetMap', 'OpenStreetMap ನಲ್ಲಿ ದೇವಾಲಯಗಳ ಸ್ಥಳಗಳನ್ನು ಅನ್ವೇಷಿಸಿ')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              {bi(
                'Inspect 40 verified temple coordinates across India or ask our evidence-grounded AI Assistant in English or Kannada.',
                'ಭಾರತದಾದ್ಯಂತ 40 ದೃಢೀಕೃತ ದೇವಾಲಯ ಸ್ಥಳಗಳನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ ಅಥವಾ ಕನ್ನಡ ಹಾಗೂ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ AI ಸಹಾಯಕರನ್ನು ಪ್ರಶ್ನಿಸಿ.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'map' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#C89232] px-6 py-3.5 text-sm font-semibold text-[#120F0D] transition-colors hover:bg-[#E6C473]"
            >
              <MapPin className="h-4 w-4" />
              <span>{bi('Open Map Explorer', 'ನಕ್ಷೆ ತೆರೆಯಿರಿ')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'assistant' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-stone-600 px-6 py-3.5 text-sm font-medium text-[#FBF8F2] transition-colors hover:border-[#C89232] hover:text-[#E6C473]"
            >
              <Compass className="h-4 w-4" />
              <span>{bi('Ask AI Assistant', 'AI ಸಹಾಯಕರನ್ನು ಕೇಳಿ')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
