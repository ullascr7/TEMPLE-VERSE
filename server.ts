import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  createHistoricalClaim,
  createInscriptionRecord,
  createReviewItem,
  createSource,
  createTempleImageRecord,
  getFilterFacets,
  getTempleDetailBySlug,
  listAdminReviews,
  listAllInscriptions,
  listSources,
  listTemples,
  listTimelineEvents,
  resolveReviewItem,
  retrieveEvidenceForAssistant,
  updateTemplePublishStatus,
  upsertTemple,
} from './src/db/queries.ts';
import { AuthRequest, requireAdmin, requireAuth } from './src/middleware/auth.ts';
import {
  discoverIndianTempleWithGrounding,
  extractStructuredTempleData,
  generateGroundedTempleAnswer,
} from './src/server/gemini.ts';

function isValidHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parsePositiveInt(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'AI query limit reached for this minute. Please wait briefly.' },
  });

  const submissionLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 12,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Submission rate limit reached. Please wait a moment.' },
  });

  app.use('/api', generalLimiter);

  // Public Catalog & Search Routes
  app.get('/api/temples', async (req, res) => {
    try {
      const result = await listTemples({
        q: typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : undefined,
        state: typeof req.query.state === 'string' ? req.query.state : undefined,
        district: typeof req.query.district === 'string' ? req.query.district : undefined,
        dynasty: typeof req.query.dynasty === 'string' ? req.query.dynasty : undefined,
        style: typeof req.query.style === 'string' ? req.query.style : undefined,
        deity: typeof req.query.deity === 'string' ? req.query.deity : undefined,
        period: typeof req.query.period === 'string' ? req.query.period : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        limit: req.query.limit ? parsePositiveInt(req.query.limit) ?? undefined : undefined,
      });
      res.json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load temples.';
      res.status(500).json({ error: message });
    }
  });

  // Pan-India external discovery (Google Search grounded Gemini + OpenStreetMap Nominatim India)
  app.get('/api/discover', aiLimiter, async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
      const lang = req.query.lang === 'kn' ? 'kn' : 'en';
      if (q.length < 3) {
        res.status(400).json({ error: 'Please enter at least 3 characters to search across India.' });
        return;
      }

      const nominatimPromise = fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&limit=4&q=${encodeURIComponent(
          `${q} temple India`
        )}`,
        {
          headers: {
            'User-Agent': 'TempleVerseIndia/1.0 (https://templeverse.example)',
            'Accept-Language': 'en',
          },
          signal: AbortSignal.timeout(4500),
        }
      )
        .then(async (r) => (r.ok ? r.json() : []))
        .catch(() => []);

      const [grounded, osmPlaces] = await Promise.all([
        discoverIndianTempleWithGrounding(q, lang),
        nominatimPromise,
      ]);

      const places = Array.isArray(osmPlaces)
        ? osmPlaces.slice(0, 4).map((p: Record<string, unknown>) => ({
            displayName: typeof p.display_name === 'string' ? p.display_name : '',
            lat: typeof p.lat === 'string' ? Number(p.lat) : null,
            lon: typeof p.lon === 'string' ? Number(p.lon) : null,
            type: typeof p.type === 'string' ? p.type : 'place',
          }))
        : [];

      res.json({
        query: q,
        summary: grounded.summary,
        citations: grounded.citations,
        thumbnailUrl: grounded.thumbnailUrl,
        places,
      });
    } catch (error: unknown) {
      console.error('Discovery error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to perform external pan-India lookup.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/facets', async (_req, res) => {
    try {
      const facets = await getFilterFacets();
      res.json(facets);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load filters.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/temples/:slug', async (req, res) => {
    try {
      const slug = req.params.slug?.trim();
      if (!slug || slug.length > 140) {
        res.status(400).json({ error: 'Invalid temple identifier.' });
        return;
      }
      const temple = await getTempleDetailBySlug(slug, false);
      if (!temple) {
        res.status(404).json({ error: 'Temple record not found.' });
        return;
      }
      res.json(temple);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load temple detail.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/inscriptions', async (req, res) => {
    try {
      const rows = await listAllInscriptions({
        q: typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : undefined,
        language: typeof req.query.language === 'string' ? req.query.language : undefined,
        script: typeof req.query.script === 'string' ? req.query.script : undefined,
      });
      res.json({ inscriptions: rows });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load inscriptions.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/timeline', async (_req, res) => {
    try {
      const events = await listTimelineEvents();
      res.json({ events });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load timeline.';
      res.status(500).json({ error: message });
    }
  });

  // Public user correction submission (never edits verified data directly; queued for admin review)
  app.post('/api/corrections', submissionLimiter, async (req, res) => {
    try {
      const { templeId, targetEntity, notes, suggestedChange, submittedByEmail } = req.body ?? {};
      if (typeof notes !== 'string' || notes.trim().length < 10 || notes.length > 2000) {
        res.status(400).json({ error: 'Please provide detailed notes (10 to 2000 characters).' });
        return;
      }
      if (typeof targetEntity !== 'string' || !targetEntity.trim()) {
        res.status(400).json({ error: 'Target field or temple section is required.' });
        return;
      }
      const validTempleId = templeId ? parsePositiveInt(templeId) : null;
      const created = await createReviewItem({
        templeId: validTempleId,
        reviewType: 'user_correction',
        targetEntity: targetEntity.trim().slice(0, 200),
        proposedPayload:
          typeof suggestedChange === 'string' && suggestedChange.trim()
            ? { suggestedChange: suggestedChange.trim().slice(0, 1500) }
            : null,
        notes: notes.trim(),
        submittedByEmail:
          typeof submittedByEmail === 'string' ? submittedByEmail.trim().slice(0, 160) : 'public-contributor',
        status: 'pending',
      });
      res.status(201).json({
        message: 'Correction queued for editorial review.',
        review: created,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to submit correction.';
      res.status(500).json({ error: message });
    }
  });

  // Grounded Gemini RAG Assistant
  app.post('/api/assistant/ask', aiLimiter, async (req, res) => {
    try {
      const { question, templeId, language } = req.body ?? {};
      if (typeof question !== 'string' || question.trim().length < 3 || question.length > 1000) {
        res.status(400).json({ error: 'Please enter a question between 3 and 1000 characters.' });
        return;
      }
      const lang = language === 'kn' ? 'kn' : 'en';
      const parsedTempleId = templeId ? parsePositiveInt(templeId) : null;

      const retrieved = await retrieveEvidenceForAssistant(parsedTempleId, question.trim());
      const answer = await generateGroundedTempleAnswer(question.trim(), lang, retrieved);

      res.json({
        ...answer,
        matchedTemple: retrieved.temple
          ? {
              id: retrieved.temple.id,
              slug: retrieved.temple.slug,
              canonicalNameEn: retrieved.temple.canonicalNameEn,
              canonicalNameKn: retrieved.temple.canonicalNameKn,
              isSampleData: retrieved.temple.isSampleData,
            }
          : null,
      });
    } catch (error: unknown) {
      console.error('Assistant error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to generate grounded answer.';
      res.status(500).json({ error: message });
    }
  });

  // Authenticated User Profile Endpoint
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.dbUser });
  });

  // Protected Admin Routes
  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const [allTemplesResult, reviews, allSources] = await Promise.all([
        listTemples({ includeDrafts: true }),
        listAdminReviews(),
        listSources(),
      ]);
      res.json({
        temples: allTemplesResult.temples,
        reviews,
        sources: allSources,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load admin overview.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/temples', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      if (
        typeof body.slug !== 'string' ||
        typeof body.canonicalNameEn !== 'string' ||
        typeof body.state !== 'string' ||
        typeof body.district !== 'string' ||
        typeof body.overviewEn !== 'string'
      ) {
        res.status(400).json({
          error: 'Required fields: slug, canonicalNameEn, state, district, and overviewEn.',
        });
        return;
      }

      const saved = await upsertTemple({
        id: body.id ? parsePositiveInt(body.id) ?? undefined : undefined,
        slug: body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        canonicalNameEn: body.canonicalNameEn.trim(),
        canonicalNameKn: typeof body.canonicalNameKn === 'string' ? body.canonicalNameKn.trim() || null : null,
        state: body.state.trim(),
        district: body.district.trim(),
        locality: typeof body.locality === 'string' ? body.locality.trim() || null : null,
        latitude: typeof body.latitude === 'number' ? body.latitude : null,
        longitude: typeof body.longitude === 'number' ? body.longitude : null,
        coordinatesVerified: Boolean(body.coordinatesVerified),
        primaryDeityEn: typeof body.primaryDeityEn === 'string' ? body.primaryDeityEn.trim() || null : null,
        primaryDeityKn: typeof body.primaryDeityKn === 'string' ? body.primaryDeityKn.trim() || null : null,
        religiousTradition: typeof body.religiousTradition === 'string' ? body.religiousTradition.trim() || null : null,
        dynasty: typeof body.dynasty === 'string' ? body.dynasty.trim() || null : null,
        architecturalStyle: typeof body.architecturalStyle === 'string' ? body.architecturalStyle.trim() || null : null,
        styleEvidenceNote: typeof body.styleEvidenceNote === 'string' ? body.styleEvidenceNote.trim() || null : null,
        constructionPeriod: typeof body.constructionPeriod === 'string' ? body.constructionPeriod.trim() || null : null,
        patronBuilderEn: typeof body.patronBuilderEn === 'string' ? body.patronBuilderEn.trim() || null : null,
        patronBuilderKn: typeof body.patronBuilderKn === 'string' ? body.patronBuilderKn.trim() || null : null,
        overviewEn: body.overviewEn.trim(),
        overviewKn: typeof body.overviewKn === 'string' ? body.overviewKn.trim() || null : null,
        conservationStatus: typeof body.conservationStatus === 'string' ? body.conservationStatus.trim() || null : null,
        unescoSite: Boolean(body.unescoSite),
        verificationStatus:
          body.verificationStatus === 'verified' || body.verificationStatus === 'draft'
            ? body.verificationStatus
            : 'sample',
        isPublished: typeof body.isPublished === 'boolean' ? body.isPublished : false,
        isSampleData: body.verificationStatus !== 'verified',
      });

      res.status(201).json({ temple: saved });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to save temple record.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/temples/:id/publish', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid temple ID.' });
        return;
      }
      const isPublished = Boolean(req.body?.isPublished);
      const verificationStatus =
        req.body?.verificationStatus === 'verified' || req.body?.verificationStatus === 'draft'
          ? req.body.verificationStatus
          : 'sample';

      const updated = await updateTemplePublishStatus(
        id,
        isPublished,
        verificationStatus,
        req.dbUser!.uid
      );
      if (!updated) {
        res.status(404).json({ error: 'Temple not found.' });
        return;
      }
      res.json({ temple: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to update status.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/sources', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { title, authorOrInstitution, publicationYear, sourceType, url, citationText, reliabilityTier } =
        req.body ?? {};
      if (typeof title !== 'string' || typeof authorOrInstitution !== 'string' || typeof citationText !== 'string') {
        res.status(400).json({ error: 'title, authorOrInstitution, and citationText are required.' });
        return;
      }
      if (typeof url === 'string' && url.trim() && !isValidHttpUrl(url.trim())) {
        res.status(400).json({ error: 'Source URL must use http:// or https://.' });
        return;
      }
      const created = await createSource({
        title: title.trim(),
        authorOrInstitution: authorOrInstitution.trim(),
        publicationYear: typeof publicationYear === 'string' ? publicationYear.trim() || null : null,
        sourceType: typeof sourceType === 'string' ? sourceType : 'scholarly_monograph',
        url: typeof url === 'string' && url.trim() ? url.trim() : null,
        citationText: citationText.trim(),
        reliabilityTier: typeof reliabilityTier === 'string' ? reliabilityTier : 'institutional_archive',
      });
      res.status(201).json({ source: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create source.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/claims', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { templeId, claimCategory, epistemicStatus, claimTextEn, claimTextKn, sourceId, excerpt, pageOrReference } =
        req.body ?? {};
      const validTempleId = parsePositiveInt(templeId);
      if (!validTempleId || typeof claimTextEn !== 'string' || !claimTextEn.trim()) {
        res.status(400).json({ error: 'templeId and claimTextEn are required.' });
        return;
      }
      const created = await createHistoricalClaim({
        templeId: validTempleId,
        claimCategory: typeof claimCategory === 'string' ? claimCategory : 'architecture',
        epistemicStatus: typeof epistemicStatus === 'string' ? epistemicStatus : 'historical_record',
        claimTextEn: claimTextEn.trim(),
        claimTextKn: typeof claimTextKn === 'string' ? claimTextKn.trim() || undefined : undefined,
        sourceId: sourceId ? parsePositiveInt(sourceId) ?? undefined : undefined,
        excerpt: typeof excerpt === 'string' ? excerpt.trim() : undefined,
        pageOrReference: typeof pageOrReference === 'string' ? pageOrReference.trim() : undefined,
        verificationStatus: 'verified',
      });
      res.status(201).json({ claim: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save claim.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/inscriptions', requireAuth, requireAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      const validTempleId = parsePositiveInt(body.templeId);
      if (
        !validTempleId ||
        typeof body.inscriptionNumber !== 'string' ||
        typeof body.titleEn !== 'string' ||
        typeof body.language !== 'string' ||
        typeof body.script !== 'string' ||
        typeof body.sourceInstitution !== 'string' ||
        typeof body.summaryEn !== 'string'
      ) {
        res.status(400).json({ error: 'All mandatory inscription metadata fields are required.' });
        return;
      }
      const created = await createInscriptionRecord({
        templeId: validTempleId,
        inscriptionNumber: body.inscriptionNumber.trim(),
        titleEn: body.titleEn.trim(),
        titleKn: typeof body.titleKn === 'string' ? body.titleKn.trim() || null : null,
        language: body.language.trim(),
        script: body.script.trim(),
        dateEstimate: typeof body.dateEstimate === 'string' ? body.dateEstimate.trim() || null : null,
        dynastyContext: typeof body.dynastyContext === 'string' ? body.dynastyContext.trim() || null : null,
        sourceInstitution: body.sourceInstitution.trim(),
        summaryEn: body.summaryEn.trim(),
        summaryKn: typeof body.summaryKn === 'string' ? body.summaryKn.trim() || null : null,
        translationExcerptEn:
          typeof body.translationExcerptEn === 'string' ? body.translationExcerptEn.trim() || null : null,
        translationExcerptKn:
          typeof body.translationExcerptKn === 'string' ? body.translationExcerptKn.trim() || null : null,
        sourceId: body.sourceId ? parsePositiveInt(body.sourceId) : null,
        verificationStatus: 'verified',
      });
      res.status(201).json({ inscription: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save inscription.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/images', requireAuth, requireAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      const validTempleId = parsePositiveInt(body.templeId);
      if (
        !validTempleId ||
        typeof body.imageUrl !== 'string' ||
        typeof body.captionEn !== 'string' ||
        typeof body.originalSource !== 'string' ||
        typeof body.creator !== 'string' ||
        typeof body.licence !== 'string' ||
        typeof body.attribution !== 'string'
      ) {
        res.status(400).json({ error: 'Photograph URL, caption, creator, source, licence, and attribution are required.' });
        return;
      }
      const imgUrl = body.imageUrl.trim();
      if (!imgUrl.startsWith('/src/assets/') && !isValidHttpUrl(imgUrl)) {
        res.status(400).json({ error: 'Image URL must be an archival asset path or http(s) URL.' });
        return;
      }
      const created = await createTempleImageRecord({
        templeId: validTempleId,
        imageUrl: imgUrl,
        captionEn: body.captionEn.trim(),
        captionKn: typeof body.captionKn === 'string' ? body.captionKn.trim() || null : null,
        isPrimary: Boolean(body.isPrimary),
        originalSource: body.originalSource.trim(),
        creator: body.creator.trim(),
        licence: body.licence.trim(),
        attribution: body.attribution.trim(),
        permissionStatus: typeof body.permissionStatus === 'string' ? body.permissionStatus : 'permitted',
      });
      res.status(201).json({ image: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save photograph record.';
      res.status(500).json({ error: message });
    }
  });

  // AI-Assisted Data Extraction into Admin Review Queue (requires approval before publishing)
  app.post('/api/admin/extract', requireAuth, requireAdmin, aiLimiter, async (req: AuthRequest, res) => {
    try {
      const { templeId, sourceText, templeNameHint } = req.body ?? {};
      const validTempleId = parsePositiveInt(templeId);
      if (!validTempleId || typeof sourceText !== 'string' || sourceText.trim().length < 20) {
        res.status(400).json({ error: 'Select a temple and provide at least 20 characters of source text.' });
        return;
      }

      const extracted = await extractStructuredTempleData(
        sourceText.trim().slice(0, 6000),
        typeof templeNameHint === 'string' ? templeNameHint : undefined
      );

      const queued = await createReviewItem({
        templeId: validTempleId,
        reviewType: 'ai_extraction',
        targetEntity: `${templeNameHint || 'Temple #' + validTempleId} — AI Extracted Draft`,
        proposedPayload: extracted,
        notes: extracted.cautionNotes,
        submittedByEmail: req.dbUser?.email ?? 'admin',
        status: 'pending',
      });

      res.status(201).json({ extracted, review: queued });
    } catch (error: unknown) {
      console.error('Admin AI extraction failed:', error);
      const message = error instanceof Error ? error.message : 'AI extraction failed.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/admin/reviews/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      const status = req.body?.status;
      if (!id || (status !== 'approved' && status !== 'rejected')) {
        res.status(400).json({ error: 'Valid review ID and status (approved/rejected) are required.' });
        return;
      }
      const updated = await resolveReviewItem(id, status, req.dbUser!.uid);
      if (!updated) {
        res.status(404).json({ error: 'Review item not found.' });
        return;
      }
      res.json({ review: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to resolve review.';
      res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or static production assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TempleVerse India server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
