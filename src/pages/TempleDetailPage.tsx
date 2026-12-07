import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, MapPin, Maximize2, ScrollText, X } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { TempleAssistantPanel } from '../components/TempleAssistantPanel';
import { TemplePlateVisual } from '../components/TemplePlateVisual';
import { useLanguage } from '../context/LanguageContext';
import { TempleDetail } from '../types/temple';

interface TempleDetailPageProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
}

export const TempleDetailPage: React.FC<TempleDetailPageProps> = ({ slug, onNavigate }) => {
  const { language, bi } = useLanguage();
  const [temple, setTemple] = useState<TempleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      setReadProgress(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  // Public correction form state
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [corrTarget, setCorrTarget] = useState('Historical Overview');
  const [corrSuggested, setCorrSuggested] = useState('');
  const [corrNotes, setCorrNotes] = useState('');
  const [corrEmail, setCorrEmail] = useState('');
  const [corrSubmitting, setCorrSubmitting] = useState(false);
  const [corrResult, setCorrResult] = useState<string | null>(null);
  const [corrError, setCorrError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setActiveImageIdx(0);
    fetch(`/api/temples/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Temple profile not found.');
        }
        return res.json();
      })
      .then((data: TempleDetail) => {
        if (active) setTemple(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load temple profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!temple) return;
    setCorrSubmitting(true);
    setCorrError(null);
    setCorrResult(null);
    try {
      const res = await fetch('/api/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templeId: temple.id,
          targetEntity: `${temple.canonicalNameEn} — ${corrTarget}`,
          suggestedChange: corrSuggested,
          notes: corrNotes,
          submittedByEmail: corrEmail || 'public-reader',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit correction.');
      setCorrResult(
        bi(
          'Thank you. Your correction has been queued for curatorial review and will not alter verified records until approved.',
          'ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ತಿದ್ದುಪಡಿ ಸಲಹೆಯನ್ನು ಸಂಪಾದಕೀಯ ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.'
        )
      );
      setCorrSuggested('');
      setCorrNotes('');
    } catch (err) {
      setCorrError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setCorrSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-stone-200" />
        <div className="mt-6 h-96 animate-pulse rounded-lg bg-stone-200" />
      </div>
    );
  }

  if (error || !temple) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
          {bi('Temple Record Unavailable', 'ದೇವಾಲಯ ದಾಖಲೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h1>
        <p className="mt-2 text-sm text-stone-600">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'explore' })}
          className="mt-6 cursor-pointer rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white"
        >
          {bi('Return to Explorer', 'ಅನ್ವೇಷಣೆಗೆ ಹಿಂತಿರುಗಿ')}
        </button>
      </div>
    );
  }

  const activeImage = temple.images[activeImageIdx] ?? null;
  const alternateNames = temple.names.filter((n) => !n.isPrimary);

  return (
    <div className="bg-[#FBF8F2] pb-20 text-[#1C1917]">
      {/* Thin Compositor-Only Reading Depth Hairline */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-0.5 bg-transparent">
        <div
          className="h-full w-full origin-left bg-[#C89232] transition-transform duration-100"
          style={{ transform: `scaleX(${readProgress})` }}
        />
      </div>

      {/* Top Breadcrumb & Sample Banner */}
      <div className="border-b border-stone-200 bg-[#F3ECE0]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'explore' })}
            className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-stone-700 hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{bi('Back to Temple Explorer', 'ದೇವಾಲಯ ಸೂಚಿಗೆ ಹಿಂತಿರುಗಿ')}</span>
          </button>

          <p className="text-stone-600">
            {temple.isSampleData
              ? bi(
                  'Sample Archival Record · Unverified Demonstration Entry',
                  'ಮಾದರಿ ದಾಖಲೆ · ಪರಿಶೀಲನೆಗೆ ಬಾಕಿಯಿರುವ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ನಮೂದು'
                )
              : bi('Curator Verified Archival Profile', 'ಪರಿಶೀಲಿತ ದಾಖಲೆ')}
          </p>
        </div>
      </div>

      <article className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Museum Monograph Header */}
        <header className="border-b border-stone-300 pb-8">
          <p className="font-mono text-xs tracking-widest text-[#9A7026] uppercase">
            {temple.state} · {temple.district}
            {temple.locality ? ` · ${temple.locality}` : ''}
          </p>

          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#1C1917] sm:text-5xl">
            {bi(temple.canonicalNameEn, temple.canonicalNameKn)}
          </h1>

          {language === 'en' && temple.canonicalNameKn && (
            <p className="mt-2 font-sans text-xl text-stone-600">{temple.canonicalNameKn}</p>
          )}
          {language === 'kn' && (
            <p className="mt-2 font-serif text-xl text-stone-600">{temple.canonicalNameEn}</p>
          )}

          {alternateNames.length > 0 && (
            <p className="mt-3 text-xs text-stone-600">
              <span className="font-medium text-stone-800">
                {bi('Also documented as:', 'ಇತರ ಹೆಸರುಗಳು:')}{' '}
              </span>
              {alternateNames.map((n) => n.nameText).join(' · ')}
            </p>
          )}
        </header>

        {/* Sticky Monograph Jump Navigation */}
        <nav
          aria-label={bi('Monograph sections', 'ಲೇಖನದ ವಿಭಾಗಗಳು')}
          className="sticky top-[68px] z-20 -mx-4 mt-6 flex items-center gap-5 overflow-x-auto border-b border-stone-200 bg-[#FAF8F4]/95 px-4 py-3 text-xs font-medium text-stone-600 backdrop-blur-sm sm:mx-0 sm:px-0"
        >
          <a href="#sec-overview" className="shrink-0 whitespace-nowrap hover:text-[#9A7026]">
            {bi('Overview', 'ಹಿನ್ನೆಲೆ')}
          </a>
          {temple.historicalEvents.length > 0 && (
            <a href="#sec-timeline" className="shrink-0 whitespace-nowrap hover:text-[#9A7026]">
              {bi('Timeline', 'ಕಾಲಾನುಕ್ರಮ')}
            </a>
          )}
          {temple.architecturalFeatures.length > 0 && (
            <a href="#sec-architecture" className="shrink-0 whitespace-nowrap hover:text-[#9A7026]">
              {bi('Architecture', 'ವಾಸ್ತುಶಿಲ್ಪ')}
            </a>
          )}
          {(temple.claims.length > 0 || temple.inscriptions.length > 0) && (
            <a href="#sec-evidence" className="shrink-0 whitespace-nowrap hover:text-[#9A7026]">
              {bi('Inscriptions & Evidence', 'ಶಾಸನ ಮತ್ತು ಪುರಾವೆ')}
            </a>
          )}
          {temple.traditions.length > 0 && (
            <a href="#sec-traditions" className="shrink-0 whitespace-nowrap hover:text-[#9A7026]">
              {bi('Traditions', 'ಪರಂಪರೆ')}
            </a>
          )}
          <a href="#sec-assistant" className="shrink-0 whitespace-nowrap text-[#9A7026] hover:underline">
            {bi('AI Research Q&A', 'AI ಸಂಶೋಧನಾ ಸಹಾಯಕ')}
          </a>
        </nav>

        {/* Primary Visual + Accession Metadata Grid */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-stone-200 bg-[#141210]">
              <TemplePlateVisual
                imageUrl={activeImage?.imageUrl}
                alt={activeImage?.captionEn || temple.canonicalNameEn}
                title={bi(temple.canonicalNameEn, temple.canonicalNameKn)}
                subtitle={`${temple.district}, ${temple.state}`}
                architecturalStyle={temple.architecturalStyle}
                className="h-full w-full"
              />
              {activeImage && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={bi('Inspect high-resolution plate', 'ಚಿತ್ರವನ್ನು ದೊಡ್ಡದಾಗಿ ನೋಡಿ')}
                  className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#C59B48]/50 bg-[#141210]/85 px-3 py-1.5 text-xs font-medium text-[#FAF8F4] opacity-90 transition-opacity hover:border-[#E6C785] hover:opacity-100"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#E6C785]" />
                  <span>{bi('Inspect Plate', 'ಚಿತ್ರ ವೀಕ್ಷಿಸಿ')}</span>
                </button>
              )}
            </div>

            {temple.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {temple.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded border-2 ${
                      idx === activeImageIdx ? 'border-[#9A7026]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.captionEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Mandatory Image Credit & Licence Plate */}
            {activeImage && (
              <div className="mt-3 rounded border border-stone-200 bg-white p-4 text-xs text-stone-600">
                <p className="font-serif text-sm italic text-[#1C1917]">
                  {bi(activeImage.captionEn, activeImage.captionKn)}
                </p>
                <div className="mt-2 grid gap-1 border-t border-stone-100 pt-2 sm:grid-cols-2">
                  <p>
                    <strong className="font-medium text-stone-800">{bi('Creator:', 'ಚಿತ್ರಕಾರರು:')}</strong>{' '}
                    {activeImage.creator}
                  </p>
                  <p>
                    <strong className="font-medium text-stone-800">{bi('Licence:', 'ಪರವಾನಗಿ:')}</strong>{' '}
                    {activeImage.licence}
                  </p>
                  <p>
                    <strong className="font-medium text-stone-800">{bi('Source:', 'ಮೂಲ:')}</strong>{' '}
                    {activeImage.originalSource}
                  </p>
                  <p>
                    <strong className="font-medium text-stone-800">{bi('Permission:', 'ಅನುಮತಿ ಸ್ಥಿತಿ:')}</strong>{' '}
                    {activeImage.permissionStatus}
                  </p>
                </div>
                <p className="mt-1.5 text-[11px] text-stone-500">{activeImage.attribution}</p>
              </div>
            )}
          </div>

          {/* Accession Metadata Definition List (hides unavailable fields) */}
          <div className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {bi('Documentary Profile', 'ದಾಖಲೆ ಸಾರಾಂಶ')}
            </h2>

            <dl className="mt-4 divide-y divide-stone-100 text-sm">
              <div className="py-3">
                <dt className="text-xs font-medium text-stone-500 uppercase">{bi('Location', 'ಸ್ಥಳ')}</dt>
                <dd className="mt-1 text-[#1C1917]">
                  {temple.locality ? `${temple.locality}, ` : ''}
                  {temple.district}, {temple.state}
                </dd>
              </div>

              {temple.coordinatesVerified &&
                temple.latitude != null &&
                temple.longitude != null && (
                  <div className="py-3">
                    <dt className="text-xs font-medium text-stone-500 uppercase">
                      {bi('Verified Coordinates', 'ದೃಢೀಕೃತ ನಿರ್ದೇಶಾಂಕಗಳು')}
                    </dt>
                    <dd className="mt-1 flex items-center gap-2 font-mono text-xs text-[#1C1917] tabular-nums">
                      <MapPin className="h-3.5 w-3.5 text-[#9A7026]" />
                      <span>
                        {temple.latitude.toFixed(4)}° N, {temple.longitude.toFixed(4)}° E
                      </span>
                    </dd>
                  </div>
                )}

              {(temple.primaryDeityEn || temple.religiousTradition) && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">
                    {bi('Deity & Tradition', 'ಆರಾಧ್ಯ ದೈವ ಮತ್ತು ಪರಂಪರೆ')}
                  </dt>
                  <dd className="mt-1 text-[#1C1917]">
                    {bi(temple.primaryDeityEn, temple.primaryDeityKn)}
                    {temple.religiousTradition ? ` · ${temple.religiousTradition}` : ''}
                  </dd>
                </div>
              )}

              {temple.dynasty && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">{bi('Dynasty', 'ರಾಜವಂಶ')}</dt>
                  <dd className="mt-1 text-[#1C1917]">{temple.dynasty}</dd>
                </div>
              )}

              {(temple.patronBuilderEn || temple.patronBuilderKn) && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">
                    {bi('Documented Patron / Builder', 'ನಿರ್ಮಾತೃ / ಪೋಷಕರು')}
                  </dt>
                  <dd className="mt-1 text-[#1C1917]">
                    {bi(temple.patronBuilderEn, temple.patronBuilderKn)}
                  </dd>
                </div>
              )}

              {temple.constructionPeriod && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">
                    {bi('Construction Period', 'ನಿರ್ಮಾಣ ಕಾಲಘಟ್ಟ')}
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-[#1C1917] tabular-nums">
                    {temple.constructionPeriod}
                  </dd>
                </div>
              )}

              {temple.architecturalStyle && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">
                    {bi('Architectural Classification', 'ವಾಸ್ತುಶಿಲ್ಪ ಶೈಲಿ')}
                  </dt>
                  <dd className="mt-1 text-[#1C1917]">{temple.architecturalStyle}</dd>
                  {temple.styleEvidenceNote && (
                    <dd className="mt-1 text-xs leading-relaxed text-stone-500">
                      {temple.styleEvidenceNote}
                    </dd>
                  )}
                </div>
              )}

              {temple.conservationStatus && (
                <div className="py-3">
                  <dt className="text-xs font-medium text-stone-500 uppercase">
                    {bi('Conservation Status', 'ಸಂರಕ್ಷಣಾ ಸ್ಥಿತಿ')}
                  </dt>
                  <dd className="mt-1 text-[#1C1917]">{temple.conservationStatus}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Historical Overview */}
        <section id="sec-overview" className="mt-14 max-w-3xl scroll-mt-32">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
            {bi('Historical Overview', 'ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ')}
          </h2>
          <p className="mt-4 text-base leading-loose text-stone-800 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:text-[#9A7026]">
            {bi(temple.overviewEn, temple.overviewKn)}
          </p>
        </section>

        {/* Timeline of Construction & Additions */}
        {temple.historicalEvents.length > 0 && (
          <section id="sec-timeline" className="mt-14 scroll-mt-32 border-t border-stone-200 pt-10">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Timeline of Construction & Later Additions', 'ನಿರ್ಮಾಣ ಮತ್ತು ನಂತರದ ಸೇರ್ಪಡೆಗಳ ಕಾಲಾನುಕ್ರಮ')}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {temple.historicalEvents.map((ev) => (
                <div key={ev.id} className="rounded-lg border border-stone-200 bg-white p-5">
                  <p className="font-mono text-xs font-medium text-[#9A7026] tabular-nums">
                    {ev.dateLabel} · {ev.eventType}
                    {ev.dynasty ? ` · ${ev.dynasty}` : ''}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917]">
                    {bi(ev.titleEn, ev.titleKn)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {bi(ev.descriptionEn, ev.descriptionKn)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Architecture & Engineering */}
        {temple.architecturalFeatures.length > 0 && (
          <section id="sec-architecture" className="mt-14 scroll-mt-32 border-t border-stone-200 pt-10">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Architecture & Engineering', 'ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ತಾಂತ್ರಿಕ ವಿನ್ಯಾಸ')}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {temple.architecturalFeatures.map((feat) => (
                <div key={feat.id} className="rounded-lg border border-stone-200 bg-white p-6">
                  <p className="text-xs font-medium tracking-wider text-[#9A7026] uppercase">
                    {feat.category}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                    {bi(feat.featureNameEn, feat.featureNameKn)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    {bi(feat.descriptionEn, feat.descriptionKn)}
                  </p>
                  {feat.evidenceNote && (
                    <p className="mt-3 border-t border-stone-100 pt-2 text-xs text-stone-500">
                      {feat.evidenceNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Documented Historical Claims & Archaeological Evidence */}
        {(temple.claims.length > 0 || temple.inscriptions.length > 0) && (
          <section id="sec-evidence" className="mt-14 scroll-mt-32 border-t border-stone-200 pt-10">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Inscriptions & Archaeological Evidence', 'ಶಾಸನಗಳು ಮತ್ತು ಪುರಾತತ್ವ ಪುರಾವೆಗಳು')}
            </h2>

            {temple.claims.length > 0 && (
              <div className="mt-6 space-y-4">
                {temple.claims.map((claim) => (
                  <div key={claim.id} className="rounded-lg border border-stone-200 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium tracking-wider text-[#9A7026] uppercase">
                        {claim.claimCategory} · {claim.epistemicStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="text-stone-500">
                        {claim.verificationStatus === 'sample'
                          ? bi('Sample Claim', 'ಮಾದರಿ ದಾಖಲೆ')
                          : bi('Verified Claim', 'ಪರಿಶೀಲಿತ ದಾಖಲೆ')}
                      </span>
                    </div>
                    <p className="mt-2 text-base leading-relaxed text-[#1C1917]">
                      {bi(claim.claimTextEn, claim.claimTextKn)}
                    </p>
                    {claim.sources.length > 0 && (
                      <div className="mt-3 border-t border-stone-100 pt-3 text-xs text-stone-600">
                        {claim.sources.map((src) => (
                          <p key={src.id} className="mt-1">
                            <span className="font-mono text-[#9A7026]">[SRC-{src.id}]</span>{' '}
                            {src.citationText}
                            {src.pageOrReference ? ` (${src.pageOrReference})` : ''}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {temple.inscriptions.length > 0 && (
              <div className="mt-8 space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {bi('Associated Inscriptions', 'ಸಂಬಂಧಿತ ಶಾಸನ ದಾಖಲೆಗಳು')}
                </h3>
                {temple.inscriptions.map((ins) => (
                  <div key={ins.id} className="rounded-lg border border-stone-200 bg-[#F4EFE6] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#9A7026]">
                        <ScrollText className="h-3.5 w-3.5" />
                        {ins.inscriptionNumber}
                      </span>
                      <span className="text-xs text-stone-600">
                        {ins.language} · {ins.script} {ins.dateEstimate ? `· ${ins.dateEstimate}` : ''}
                      </span>
                    </div>
                    <h4 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
                      {bi(ins.titleEn, ins.titleKn)}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-stone-700">
                      {bi(ins.summaryEn, ins.summaryKn)}
                    </p>
                    {(ins.translationExcerptEn || ins.translationExcerptKn) && (
                      <blockquote className="mt-3 border-t border-stone-300/60 pt-3 font-serif text-base italic text-stone-800">
                        “{bi(ins.translationExcerptEn, ins.translationExcerptKn)}”
                      </blockquote>
                    )}
                    <p className="mt-2 text-xs text-stone-500">
                      {bi('Source Institution:', 'ಆಕರ ಸಂಸ್ಥೆ:')} {ins.sourceInstitution}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Legends, Traditional Accounts & Cultural Significance */}
        {temple.traditions.length > 0 && (
          <section id="sec-traditions" className="mt-14 scroll-mt-32 border-t border-stone-200 pt-10">
            <p className="text-xs font-medium tracking-widest text-stone-500 uppercase">
              {bi(
                'Distinguished from Epigraphic & Archaeological Records',
                'ಶಾಸನ ಹಾಗೂ ಪುರಾತತ್ವ ಪುರಾವೆಗಳಿಂದ ಪ್ರತ್ಯೇಕಿತ ವಿಭಾಗ'
              )}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Legends, Traditional Accounts & Cultural Significance', 'ಐತಿಹ್ಯಗಳು, ಸ್ಥಳಪುರಾಣ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ')}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {temple.traditions.map((trad) => (
                <div key={trad.id} className="rounded-lg border border-stone-200 bg-white p-6">
                  <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
                    {trad.traditionType.replace(/_/g, ' ')}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                    {bi(trad.titleEn, trad.titleKn)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    {bi(trad.descriptionEn, trad.descriptionKn)}
                  </p>
                  {trad.sourceNote && (
                    <p className="mt-3 text-xs text-stone-500">{trad.sourceNote}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Temples */}
        {temple.relatedTemples.length > 0 && (
          <section className="mt-14 border-t border-stone-200 pt-10">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
              {bi('Related Temples', 'ಸಂಬಂಧಿತ ದೇವಾಲಯಗಳು')}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {temple.relatedTemples.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'temple', slug: rel.slug })}
                  className="cursor-pointer rounded-lg border border-stone-200 bg-white p-5 text-left transition-colors hover:border-[#9A7026]"
                >
                  <p className="text-xs text-stone-500">
                    {rel.district}, {rel.state}
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                    {bi(rel.canonicalNameEn, rel.canonicalNameKn)}
                  </p>
                  <p className="mt-1 text-xs text-stone-600">{rel.architecturalStyle}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* References & Citations */}
        {temple.references.length > 0 && (
          <section className="mt-14 border-t border-stone-200 pt-10">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#9A7026]" />
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
                {bi('Historical References & Citations', 'ಐತಿಹಾಸಿಕ ಆಕರಗಳು ಮತ್ತು ಉಲ್ಲೇಖಗಳು')}
              </h2>
            </div>
            <ol className="mt-5 space-y-3 rounded-lg border border-stone-200 bg-white p-6 text-sm text-stone-700">
              {temple.references.map((ref) => (
                <li key={ref.id} className="border-b border-stone-100 pb-3 last:border-b-0 last:pb-0">
                  <span className="font-mono text-xs text-[#9A7026]">[SRC-{ref.id}]</span>{' '}
                  {ref.citationText}
                  {ref.url && (
                    <span className="ml-2 text-xs text-stone-500">({ref.authorOrInstitution})</span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Embedded Grounded AI Q&A */}
        <div id="sec-assistant" className="mt-14 scroll-mt-32">
          <TempleAssistantPanel
            templeId={temple.id}
            templeName={bi(temple.canonicalNameEn, temple.canonicalNameKn)}
          />
        </div>

        {/* Public Correction Submission (Queued for Admin Review) */}
        <section className="mt-10 rounded-lg border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                {bi('Submit a Scholarly Correction or Source Tip', 'ತಿದ್ದುಪಡಿ ಅಥವಾ ಹೆಚ್ಚುವರಿ ಆಕರ ಮಾಹಿತಿ ಸೂಚಿಸಿ')}
              </h3>
              <p className="mt-1 text-xs text-stone-600">
                {bi(
                  'Public suggestions enter our moderation queue and require authorized curatorial approval before modifying verified profiles.',
                  'ಸಾರ್ವಜನಿಕ ಸಲಹೆಗಳು ಸಂಪಾದಕರ ಪರಿಶೀಲನಾ ಪಟ್ಟಿಗೆ ಸೇರುತ್ತವೆ. ಅನುಮೋದನೆಯ ನಂತರವೇ ದಾಖಲೆ ಬದಲಾಗುತ್ತದೆ.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCorrectionForm((p) => !p)}
              className="cursor-pointer rounded border border-stone-300 px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#9A7026]"
            >
              {showCorrectionForm
                ? bi('Hide Form', 'ಫಾರ್ಮ್ ಮುಚ್ಚಿ')
                : bi('Suggest Correction', 'ತಿದ್ದುಪಡಿ ಸೂಚಿಸಿ')}
            </button>
          </div>

          {showCorrectionForm && (
            <form onSubmit={handleSubmitCorrection} className="mt-5 space-y-4 border-t border-stone-200 pt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {bi('Section / Field', 'ವಿಭಾಗ')}
                  </label>
                  <select
                    value={corrTarget}
                    onChange={(e) => setCorrTarget(e.target.value)}
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                  >
                    <option value="Historical Overview">Historical Overview</option>
                    <option value="Kannada Translation">Kannada Translation</option>
                    <option value="Inscription Record">Inscription Record</option>
                    <option value="Coordinates / Location">Coordinates / Location</option>
                    <option value="Image Attribution">Image Attribution</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {bi('Your Email (optional)', 'ನಿಮ್ಮ ಇಮೇಲ್ (ಐಚ್ಛಿಕ)')}
                  </label>
                  <input
                    type="email"
                    value={corrEmail}
                    onChange={(e) => setCorrEmail(e.target.value)}
                    placeholder="researcher@example.org"
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  {bi('Suggested Text or Correction (optional)', 'ಸೂಚಿಸಿದ ತಿದ್ದುಪಡಿ ಪಠ್ಯ')}
                </label>
                <input
                  type="text"
                  value={corrSuggested}
                  onChange={(e) => setCorrSuggested(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  {bi('Evidence / Citation Notes (required)', 'ಪುರಾವೆ / ಆಕರ ವಿವರಗಳು (ಕಡ್ಡಾಯ)')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={corrNotes}
                  onChange={(e) => setCorrNotes(e.target.value)}
                  placeholder={bi(
                    'Please cite the inscription volume, ASI memoir, or archival record supporting your suggestion...',
                    'ದಯವಿಟ್ಟು ಶಾಸನ ಸಂಪುಟ, ಪುರಾತತ್ವ ವರದಿ ಅಥವಾ ಆಕರದ ವಿವರಗಳನ್ನು ನೀಡಿ...'
                  )}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              {corrError && <p className="text-xs text-red-700">{corrError}</p>}
              {corrResult && (
                <p className="flex items-center gap-2 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{corrResult}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={corrSubmitting}
                className="cursor-pointer rounded bg-[#1C1917] px-5 py-2 text-sm font-medium text-white hover:bg-[#9A7026] disabled:opacity-50"
              >
                {corrSubmitting ? bi('Submitting...', 'ಸಲ್ಲಿಸುತ್ತಿದೆ...') : bi('Submit for Review', 'ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಿ')}
              </button>
            </form>
          )}
        </section>
      </article>

      {/* High-Resolution Image Plate Lightbox Modal */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.captionEn || temple.canonicalNameEn}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-lg border border-[#C59B48]/40 bg-[#141210] text-[#FAF8F4] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label={bi('Close plate viewer', 'ಮುಚ್ಚಿ')}
              className="absolute top-3 right-3 z-10 cursor-pointer rounded-full bg-[#141210]/85 p-2 text-stone-200 transition-colors hover:bg-[#C59B48] hover:text-[#141210]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-h-[75vh] overflow-hidden bg-black">
              <img
                src={activeImage.imageUrl}
                alt={activeImage.captionEn}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[75vh] w-full object-contain"
              />
            </div>
            <div className="border-t border-stone-800 px-6 py-4 text-xs text-stone-300">
              <p className="font-serif text-base text-[#FAF8F4]">
                {bi(activeImage.captionEn, activeImage.captionKn)}
              </p>
              <p className="mt-1 text-stone-400">
                {activeImage.creator} · {activeImage.licence} · {activeImage.attribution}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
