import React, { useCallback, useEffect, useState } from 'react';
import { Check, LogOut, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminReviewRecord, SourceRecord, TempleSummary } from '../types/temple';

type AdminTab = 'temples' | 'records' | 'extract' | 'reviews';

export const AdminDashboardPage: React.FC = () => {
  const { firebaseUser, dbUser, loading: authLoading, authError, signInWithGoogle, logout, getIdToken } =
    useAuth();
  const { bi } = useLanguage();

  const [activeTab, setActiveTab] = useState<AdminTab>('temples');
  const [temples, setTemples] = useState<TempleSummary[]>([]);
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add/Edit Temple form state
  const [tSlug, setTSlug] = useState('');
  const [tNameEn, setTNameEn] = useState('');
  const [tNameKn, setTNameKn] = useState('');
  const [tState, setTState] = useState('Karnataka');
  const [tDistrict, setTDistrict] = useState('');
  const [tDynasty, setTDynasty] = useState('');
  const [tStyle, setTStyle] = useState('');
  const [tPeriod, setTPeriod] = useState('');
  const [tPatronEn, setTPatronEn] = useState('');
  const [tOverviewEn, setTOverviewEn] = useState('');
  const [tOverviewKn, setTOverviewKn] = useState('');
  const [tVerification, setTVerification] = useState('sample');

  // Add Source form state
  const [sTitle, setSTitle] = useState('');
  const [sAuthor, setSAuthor] = useState('');
  const [sYear, setSYear] = useState('');
  const [sUrl, setSUrl] = useState('');
  const [sCitation, setSCitation] = useState('');

  // Add Claim form state
  const [cTempleId, setCTempleId] = useState<number>(1);
  const [cCategory, setCCategory] = useState('chronology');
  const [cEpistemic, setCEpistemic] = useState('archaeological_evidence');
  const [cTextEn, setCTextEn] = useState('');
  const [cTextKn, setCTextKn] = useState('');
  const [cSourceId, setCSourceId] = useState<number | ''>('');

  // Add Inscription form state
  const [iTempleId, setITempleId] = useState<number>(1);
  const [iNumber, setINumber] = useState('');
  const [iTitleEn, setITitleEn] = useState('');
  const [iLang, setILang] = useState('Old Kannada');
  const [iScript, setIScript] = useState('Kannada');
  const [iInst, setIInst] = useState('');
  const [iSummaryEn, setISummaryEn] = useState('');

  // Add Image Credit form state
  const [imgTempleId, setImgTempleId] = useState<number>(1);
  const [imgUrl, setImgUrl] = useState('');
  const [imgCaptionEn, setImgCaptionEn] = useState('');
  const [imgCreator, setImgCreator] = useState('');
  const [imgSource, setImgSource] = useState('');
  const [imgLicence, setImgLicence] = useState('CC BY-SA 4.0');
  const [imgAttribution, setImgAttribution] = useState('');

  // AI Extraction form state
  const [exTempleId, setExTempleId] = useState<number>(1);
  const [exText, setExText] = useState('');
  const [exLoading, setExLoading] = useState(false);

  const loadAdminOverview = useCallback(async () => {
    if (!firebaseUser || dbUser?.role !== 'admin') return;
    setDataLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load admin console.');
      setTemples(data.temples ?? []);
      setReviews(data.reviews ?? []);
      setSources(data.sources ?? []);
      if (data.temples?.length > 0) {
        setCTempleId(data.temples[0].id);
        setITempleId(data.temples[0].id);
        setImgTempleId(data.temples[0].id);
        setExTempleId(data.temples[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin load failed.');
    } finally {
      setDataLoading(false);
    }
  }, [firebaseUser, dbUser, getIdToken]);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  const authedFetch = async (url: string, options: RequestInit = {}) => {
    const token = await getIdToken();
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  };

  const handleSaveTemple = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch('/api/admin/temples', {
        method: 'POST',
        body: JSON.stringify({
          slug: tSlug,
          canonicalNameEn: tNameEn,
          canonicalNameKn: tNameKn,
          state: tState,
          district: tDistrict,
          dynasty: tDynasty,
          architecturalStyle: tStyle,
          constructionPeriod: tPeriod,
          patronBuilderEn: tPatronEn,
          overviewEn: tOverviewEn,
          overviewKn: tOverviewKn,
          verificationStatus: tVerification,
          isPublished: true,
        }),
      });
      setSuccessMsg('Temple record saved to PostgreSQL.');
      setTSlug('');
      setTNameEn('');
      setTNameKn('');
      setTOverviewEn('');
      setTOverviewKn('');
      await loadAdminOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save temple.');
    }
  };

  const handleTogglePublish = async (temple: TempleSummary, nextPublished: boolean, nextStatus: string) => {
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch(`/api/admin/temples/${temple.id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: nextPublished, verificationStatus: nextStatus }),
      });
      setSuccessMsg(`Updated publication status for ${temple.canonicalNameEn}.`);
      await loadAdminOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch('/api/admin/sources', {
        method: 'POST',
        body: JSON.stringify({
          title: sTitle,
          authorOrInstitution: sAuthor,
          publicationYear: sYear,
          url: sUrl,
          citationText: sCitation,
        }),
      });
      setSuccessMsg('Source citation recorded.');
      setSTitle('');
      setSAuthor('');
      setSYear('');
      setSUrl('');
      setSCitation('');
      await loadAdminOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Source save failed.');
    }
  };

  const handleCreateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch('/api/admin/claims', {
        method: 'POST',
        body: JSON.stringify({
          templeId: cTempleId,
          claimCategory: cCategory,
          epistemicStatus: cEpistemic,
          claimTextEn: cTextEn,
          claimTextKn: cTextKn,
          sourceId: cSourceId || undefined,
        }),
      });
      setSuccessMsg('Historical claim linked and saved.');
      setCTextEn('');
      setCTextKn('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Claim save failed.');
    }
  };

  const handleCreateInscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch('/api/admin/inscriptions', {
        method: 'POST',
        body: JSON.stringify({
          templeId: iTempleId,
          inscriptionNumber: iNumber,
          titleEn: iTitleEn,
          language: iLang,
          script: iScript,
          sourceInstitution: iInst,
          summaryEn: iSummaryEn,
        }),
      });
      setSuccessMsg('Inscription record added.');
      setINumber('');
      setITitleEn('');
      setIInst('');
      setISummaryEn('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inscription save failed.');
    }
  };

  const handleCreateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch('/api/admin/images', {
        method: 'POST',
        body: JSON.stringify({
          templeId: imgTempleId,
          imageUrl: imgUrl,
          captionEn: imgCaptionEn,
          creator: imgCreator,
          originalSource: imgSource,
          licence: imgLicence,
          attribution: imgAttribution,
        }),
      });
      setSuccessMsg('Photograph record with licence attribution added.');
      setImgUrl('');
      setImgCaptionEn('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image credit save failed.');
    }
  };

  const handleRunExtraction = async (e: React.FormEvent) => {
    e.preventDefault();
    setExLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const targetTemple = temples.find((t) => t.id === exTempleId);
      await authedFetch('/api/admin/extract', {
        method: 'POST',
        body: JSON.stringify({
          templeId: exTempleId,
          templeNameHint: targetTemple?.canonicalNameEn,
          sourceText: exText,
        }),
      });
      setSuccessMsg(
        'AI extraction complete. Structured claims and draft Kannada summary have been queued for approval in the Review Queue tab.'
      );
      setExText('');
      await loadAdminOverview();
      setActiveTab('reviews');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI extraction failed.');
    } finally {
      setExLoading(false);
    }
  };

  const handleResolveReview = async (reviewId: number, status: 'approved' | 'rejected') => {
    setError(null);
    setSuccessMsg(null);
    try {
      await authedFetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setSuccessMsg(`Review item #${reviewId} marked as ${status}.`);
      await loadAdminOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review update failed.');
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-40 animate-pulse rounded-lg bg-stone-200" />
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[#9A7026]" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1C1917]">
          {bi('Protected Curatorial Console', 'ಸಂರಕ್ಷಿತ ಸಂಪಾದಕೀಯ ಕೇಂದ್ರ')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {bi(
            'Only authenticated, authorized administrators may add or publish temple profiles, inscriptions, sources, and review AI-extracted drafts.',
            'ದೇವಾಲಯ ದಾಖಲೆಗಳು, ಶಾಸನಗಳು ಮತ್ತು AI ಕರಡುಗಳನ್ನು ಅನುಮೋದಿಸಲು ಅಧಿಕೃತ ನಿರ್ವಾಹಕರು Google ಖಾತೆಯ ಮೂಲಕ ಸೈನ್-ಇನ್ ಆಗಬೇಕು.'
          )}
        </p>
        {authError && (
          <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {authError}
          </p>
        )}
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-6 cursor-pointer rounded-md bg-[#1C1917] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#9A7026]"
        >
          {bi('Sign in with Google', 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
        </button>
      </div>
    );
  }

  if (dbUser && dbUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
          {bi('Administrator Access Required', 'ನಿರ್ವಾಹಕ ಅನುಮತಿ ಅಗತ್ಯವಿದೆ')}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Signed in as <strong>{dbUser.email}</strong> (role: {dbUser.role}). Only authorized
          administrators may edit or publish TempleVerse records.
        </p>
        <button
          type="button"
          onClick={logout}
          className="mt-6 cursor-pointer rounded border border-stone-300 px-5 py-2 text-sm font-medium"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 text-[#1C1917]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
              Curatorial Governance
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold">
              {bi('TempleVerse Admin Dashboard', 'ಟೆಂಪಲ್‌ವರ್ಸ್ ನಿರ್ವಾಹಕ ಕೇಂದ್ರ')}
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Signed in as {dbUser?.email} · Role: {dbUser?.role}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex cursor-pointer items-center gap-2 rounded border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:border-stone-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
          {[
            { id: 'temples', label: 'Temples & Publish Status' },
            { id: 'records', label: 'Sources, Claims, Inscriptions & Credits' },
            { id: 'extract', label: 'AI-Assisted Extraction' },
            { id: 'reviews', label: `Review & Corrections Queue (${reviews.filter((r) => r.review.status === 'pending').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`cursor-pointer rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#1C1917] text-[#FAF8F4]'
                  : 'border border-stone-200 bg-white text-stone-700 hover:border-[#9A7026]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-5 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-5 rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            {successMsg}
          </div>
        )}

        {/* Tab 1: Temples */}
        {activeTab === 'temples' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-5">
              <h2 className="font-serif text-2xl font-semibold">Add New Temple Profile</h2>
              <form onSubmit={handleSaveTemple} className="mt-4 space-y-3 text-sm">
                <input
                  required
                  placeholder="URL Slug (e.g. shore-temple-mahabalipuram)"
                  value={tSlug}
                  onChange={(e) => setTSlug(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <input
                  required
                  placeholder="English Canonical Name"
                  value={tNameEn}
                  onChange={(e) => setTNameEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <input
                  placeholder="Kannada Name (ಕನ್ನಡ ಹೆಸರು)"
                  value={tNameKn}
                  onChange={(e) => setTNameKn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="State"
                    value={tState}
                    onChange={(e) => setTState(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    required
                    placeholder="District"
                    value={tDistrict}
                    onChange={(e) => setTDistrict(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Dynasty"
                    value={tDynasty}
                    onChange={(e) => setTDynasty(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    placeholder="Architectural Style"
                    value={tStyle}
                    onChange={(e) => setTStyle(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Period (e.g. c. 700 CE)"
                    value={tPeriod}
                    onChange={(e) => setTPeriod(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    placeholder="Documented Patron"
                    value={tPatronEn}
                    onChange={(e) => setTPatronEn(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Historical Overview (English)"
                  value={tOverviewEn}
                  onChange={(e) => setTOverviewEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <textarea
                  rows={2}
                  placeholder="Kannada Overview (ಕನ್ನಡ ವಿವರ)"
                  value={tOverviewKn}
                  onChange={(e) => setTOverviewKn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <select
                  value={tVerification}
                  onChange={(e) => setTVerification(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                >
                  <option value="sample">Sample Record</option>
                  <option value="verified">Verified Record</option>
                  <option value="draft">Draft</option>
                </select>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#9A7026]"
                >
                  Save Temple Record
                </button>
              </form>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-7">
              <h2 className="font-serif text-2xl font-semibold">
                Existing Catalog ({dataLoading ? '...' : temples.length})
              </h2>
              <div className="mt-4 divide-y divide-stone-100">
                {temples.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium text-[#1C1917]">{t.canonicalNameEn}</p>
                      <p className="text-xs text-stone-500">
                        {t.district}, {t.state} · Status: {t.verificationStatus} ·{' '}
                        {t.isPublished ? 'Published' : 'Unpublished'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(t, !t.isPublished, t.verificationStatus)}
                        className="cursor-pointer rounded border border-stone-300 px-2.5 py-1 text-xs hover:border-[#9A7026]"
                      >
                        {t.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleTogglePublish(
                            t,
                            true,
                            t.verificationStatus === 'verified' ? 'sample' : 'verified'
                          )
                        }
                        className="cursor-pointer rounded border border-[#9A7026]/50 px-2.5 py-1 text-xs text-[#9A7026] hover:bg-[#9A7026] hover:text-white"
                      >
                        {t.verificationStatus === 'verified' ? 'Mark Sample' : 'Approve as Verified'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Sources, Claims, Inscriptions, Photo Credits */}
        {activeTab === 'records' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Add Source */}
            <div className="rounded-lg border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold">Add Source Reference</h2>
              <form onSubmit={handleCreateSource} className="mt-4 space-y-3 text-sm">
                <input
                  required
                  placeholder="Source Title"
                  value={sTitle}
                  onChange={(e) => setSTitle(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Author / Institution"
                    value={sAuthor}
                    onChange={(e) => setSAuthor(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    placeholder="Year"
                    value={sYear}
                    onChange={(e) => setSYear(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <input
                  placeholder="Reference URL (https://...)"
                  value={sUrl}
                  onChange={(e) => setSUrl(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Full Bibliographic Citation"
                  value={sCitation}
                  onChange={(e) => setSCitation(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded bg-[#1C1917] px-4 py-2 text-xs font-medium text-white hover:bg-[#9A7026]"
                >
                  Save Source Document
                </button>
              </form>
            </div>

            {/* Add Historical Claim */}
            <div className="rounded-lg border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold">Add Historical Claim</h2>
              <form onSubmit={handleCreateClaim} className="mt-4 space-y-3 text-sm">
                <select
                  value={cTempleId}
                  onChange={(e) => setCTempleId(Number(e.target.value))}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                >
                  {temples.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.canonicalNameEn}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  >
                    <option value="chronology">Chronology</option>
                    <option value="patronage">Patronage</option>
                    <option value="architecture">Architecture</option>
                    <option value="significance">Significance</option>
                  </select>
                  <select
                    value={cEpistemic}
                    onChange={(e) => setCEpistemic(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  >
                    <option value="archaeological_evidence">Archaeological Evidence</option>
                    <option value="historical_record">Historical Record</option>
                    <option value="disputed">Disputed</option>
                    <option value="traditional_account">Traditional Account</option>
                  </select>
                </div>
                <select
                  value={cSourceId}
                  onChange={(e) => setCSourceId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                >
                  <option value="">Link Evidence Source (recommended)</option>
                  {sources.map((s) => (
                    <option key={s.id} value={s.id}>
                      [SRC-{s.id}] {s.title}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  placeholder="Claim Text (English)"
                  value={cTextEn}
                  onChange={(e) => setCTextEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <textarea
                  rows={2}
                  placeholder="Claim Text (Kannada)"
                  value={cTextKn}
                  onChange={(e) => setCTextKn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded bg-[#1C1917] px-4 py-2 text-xs font-medium text-white hover:bg-[#9A7026]"
                >
                  Save Claim
                </button>
              </form>
            </div>

            {/* Add Inscription */}
            <div className="rounded-lg border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold">Add Inscription Record</h2>
              <form onSubmit={handleCreateInscription} className="mt-4 space-y-3 text-sm">
                <select
                  value={iTempleId}
                  onChange={(e) => setITempleId(Number(e.target.value))}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                >
                  {temples.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.canonicalNameEn}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Inscription Number (e.g. EC V, Belur 3)"
                    value={iNumber}
                    onChange={(e) => setINumber(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    required
                    placeholder="Source Institution"
                    value={iInst}
                    onChange={(e) => setIInst(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <input
                  required
                  placeholder="Inscription Title (English)"
                  value={iTitleEn}
                  onChange={(e) => setITitleEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Language"
                    value={iLang}
                    onChange={(e) => setILang(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    required
                    placeholder="Script"
                    value={iScript}
                    onChange={(e) => setIScript(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Summary (English)"
                  value={iSummaryEn}
                  onChange={(e) => setISummaryEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded bg-[#1C1917] px-4 py-2 text-xs font-medium text-white hover:bg-[#9A7026]"
                >
                  Save Inscription
                </button>
              </form>
            </div>

            {/* Add Photograph & Licence */}
            <div className="rounded-lg border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold">Add Photograph & Licence Metadata</h2>
              <form onSubmit={handleCreateImage} className="mt-4 space-y-3 text-sm">
                <select
                  value={imgTempleId}
                  onChange={(e) => setImgTempleId(Number(e.target.value))}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                >
                  {temples.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.canonicalNameEn}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Image URL (https://... or /src/assets/...)"
                  value={imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <input
                  required
                  placeholder="Caption (English)"
                  value={imgCaptionEn}
                  onChange={(e) => setImgCaptionEn(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Photographer / Creator"
                    value={imgCreator}
                    onChange={(e) => setImgCreator(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                  <input
                    required
                    placeholder="Licence (e.g. CC BY-SA 4.0)"
                    value={imgLicence}
                    onChange={(e) => setImgLicence(e.target.value)}
                    className="w-full rounded border border-stone-300 px-3 py-2"
                  />
                </div>
                <input
                  required
                  placeholder="Original Source Archive"
                  value={imgSource}
                  onChange={(e) => setImgSource(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <input
                  required
                  placeholder="Full Attribution String"
                  value={imgAttribution}
                  onChange={(e) => setImgAttribution(e.target.value)}
                  className="w-full rounded border border-stone-300 px-3 py-2"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded bg-[#1C1917] px-4 py-2 text-xs font-medium text-white hover:bg-[#9A7026]"
                >
                  Save Photograph Record
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 3: AI-Assisted Extraction */}
        {activeTab === 'extract' && (
          <div className="mt-8 max-w-3xl rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex items-center gap-2 text-[#9A7026]">
              <Sparkles className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                AI-Assisted Archival Extraction (Draft Queue)
              </h2>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              Paste a scholarly excerpt or epigraphic digest below. Gemini extracts structured JSON
              claims, inscriptions, architectural features, and a draft Kannada summary—always held
              in the Review Queue until an authorized administrator approves publication.
            </p>

            <form onSubmit={handleRunExtraction} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700">Target Temple</label>
                <select
                  value={exTempleId}
                  onChange={(e) => setExTempleId(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                >
                  {temples.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.canonicalNameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Archival Source Passage
                </label>
                <textarea
                  required
                  rows={6}
                  value={exText}
                  onChange={(e) => setExText(e.target.value)}
                  placeholder="Paste verified historical or epigraphic source text to extract structured claims..."
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={exLoading}
                className="cursor-pointer rounded bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#9A7026] disabled:opacity-50"
              >
                {exLoading ? 'Extracting Draft...' : 'Extract Structured Draft into Review Queue'}
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Review & Corrections Queue */}
        {activeTab === 'reviews' && (
          <div className="mt-8 space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              Editorial Review & Audit History ({reviews.length})
            </h2>
            {reviews.map(({ review, templeNameEn }) => (
              <div key={review.id} className="rounded-lg border border-stone-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#9A7026]">
                    #{review.id} · {review.reviewType.toUpperCase()} · {review.status.toUpperCase()}
                  </span>
                  <span className="text-stone-500">
                    {templeNameEn ? `${templeNameEn} · ` : ''}
                    Submitted by {review.submittedByEmail || 'system'}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
                  {review.targetEntity}
                </h3>
                <p className="mt-2 text-sm text-stone-700">{review.notes}</p>
                {review.proposedPayload != null && (
                  <pre className="mt-3 max-h-48 overflow-auto rounded bg-stone-100 p-3 font-mono text-xs text-stone-800">
                    {JSON.stringify(review.proposedPayload, null, 2)}
                  </pre>
                )}

                {review.status === 'pending' && (
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleResolveReview(review.id, 'approved')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-emerald-800 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-900"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReview(review.id, 'rejected')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-red-300 px-3.5 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
