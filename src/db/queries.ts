import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminReviews,
  architecturalFeatures,
  claimSources,
  historicalClaims,
  historicalEvents,
  inscriptions,
  sources,
  templeImages,
  templeNames,
  temples,
  templeTraditions,
  translations,
} from './schema.ts';

export interface TempleFilterParams {
  q?: string;
  state?: string;
  district?: string;
  dynasty?: string;
  style?: string;
  deity?: string;
  period?: string;
  status?: string;
  includeDrafts?: boolean;
  limit?: number;
}

const SEARCH_STOP_WORDS = new Set([
  'temple',
  'temples',
  'mandir',
  'mandira',
  'kovil',
  'koyil',
  'devasthana',
  'devalaya',
  'shrine',
  'sri',
  'shri',
  'sree',
  'of',
  'at',
  'in',
  'the',
  'and',
  'ದೇವಾಲಯ',
  'ಮಂದಿರ',
  'ಶ್ರೀ',
]);

const SPELLING_ALIASES: Record<string, string[]> = {
  mysore: ['mysuru'],
  mysuru: ['mysore'],
  tanjore: ['thanjavur'],
  thanjavur: ['tanjore'],
  banaras: ['varanasi', 'kashi'],
  varanasi: ['banaras', 'kashi'],
  kashi: ['varanasi', 'banaras'],
  halebeedu: ['halebidu', 'dorasamudra'],
  halebidu: ['halebeedu', 'dorasamudra'],
  beluru: ['belur', 'velapura'],
  belur: ['beluru', 'velapura'],
  rameshwaram: ['rameswaram'],
  rameswaram: ['rameshwaram'],
  madhurai: ['madurai'],
  madurai: ['madhurai'],
  trivandrum: ['thiruvananthapuram'],
  thiruvananthapuram: ['trivandrum'],
  tirupathi: ['tirupati', 'tirumala'],
  tirupati: ['tirupathi', 'tirumala'],
  kolluru: ['kollur'],
  murdeshwar: ['murudeshwar'],
  murudeshwar: ['murdeshwar'],
  somanathapura: ['somnathpur'],
  somnathpur: ['somanathapura'],
  balaji: ['venkateswara'],
};

export async function listTemples(filters: TempleFilterParams = {}) {
  try {
    const conditions = [];

    if (!filters.includeDrafts) {
      conditions.push(eq(temples.isPublished, true));
    }
    if (filters.state && filters.state !== 'all') {
      conditions.push(eq(temples.state, filters.state));
    }
    if (filters.district && filters.district !== 'all') {
      conditions.push(eq(temples.district, filters.district));
    }
    if (filters.dynasty && filters.dynasty !== 'all') {
      conditions.push(ilike(temples.dynasty, `%${filters.dynasty}%`));
    }
    if (filters.style && filters.style !== 'all') {
      conditions.push(ilike(temples.architecturalStyle, `%${filters.style}%`));
    }
    if (filters.deity && filters.deity !== 'all') {
      conditions.push(
        or(
          ilike(temples.primaryDeityEn, `%${filters.deity}%`),
          ilike(temples.primaryDeityKn, `%${filters.deity}%`),
          ilike(temples.religiousTradition, `%${filters.deity}%`)
        )!
      );
    }
    if (filters.status && filters.status !== 'all') {
      if (filters.status === 'unesco') {
        conditions.push(eq(temples.unescoSite, true));
      } else {
        conditions.push(eq(temples.verificationStatus, filters.status));
      }
    }
    if (filters.period && filters.period !== 'all') {
      if (filters.period === 'early') {
        conditions.push(sql`${temples.centuryStart} <= 9`);
      } else if (filters.period === 'medieval') {
        conditions.push(sql`${temples.centuryStart} >= 10 AND ${temples.centuryStart} <= 13`);
      } else if (filters.period === 'late') {
        conditions.push(sql`${temples.centuryEnd} >= 14`);
      }
    }

    const q = filters.q?.trim();
    if (q) {
      const rawTokens = q
        .split(/[\s,]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const meaningfulTokens = rawTokens.filter(
        (t) => !SEARCH_STOP_WORDS.has(t.toLowerCase())
      );
      const tokensToUse = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

      for (const token of tokensToUse) {
        const lower = token.toLowerCase();
        const variants = [token, ...(SPELLING_ALIASES[lower] ?? [])];

        const variantClauses = [];
        for (const v of variants) {
          const pattern = `%${v}%`;
          const nameMatches = await db
            .select({ templeId: templeNames.templeId })
            .from(templeNames)
            .where(ilike(templeNames.nameText, pattern));
          const matchedIds = Array.from(new Set(nameMatches.map((m) => m.templeId)));

          const fieldMatch = or(
            ilike(temples.canonicalNameEn, pattern),
            ilike(temples.canonicalNameKn, pattern),
            ilike(temples.state, pattern),
            ilike(temples.district, pattern),
            ilike(temples.locality, pattern),
            ilike(temples.dynasty, pattern),
            ilike(temples.architecturalStyle, pattern),
            ilike(temples.primaryDeityEn, pattern),
            ilike(temples.primaryDeityKn, pattern),
            ilike(temples.religiousTradition, pattern),
            ilike(temples.overviewEn, pattern)
          )!;

          variantClauses.push(
            matchedIds.length > 0 ? or(fieldMatch, inArray(temples.id, matchedIds))! : fieldMatch
          );
        }

        conditions.push(variantClauses.length > 1 ? or(...variantClauses)! : variantClauses[0]);
      }
    }

    const baseQuery = db
      .select()
      .from(temples)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(temples.id));

    const rows =
      filters.limit && filters.limit > 0 ? await baseQuery.limit(filters.limit) : await baseQuery;

    if (rows.length === 0) {
      return { temples: [], disambiguationGroups: [] };
    }

    const ids = rows.map((r) => r.id);

    const [allImages, allNames, claimCounts, inscriptionCounts] = await Promise.all([
      db.select().from(templeImages).where(inArray(templeImages.templeId, ids)),
      db.select().from(templeNames).where(inArray(templeNames.templeId, ids)),
      db
        .select({
          templeId: historicalClaims.templeId,
          count: sql<number>`count(*)::int`,
        })
        .from(historicalClaims)
        .where(inArray(historicalClaims.templeId, ids))
        .groupBy(historicalClaims.templeId),
      db
        .select({
          templeId: inscriptions.templeId,
          count: sql<number>`count(*)::int`,
        })
        .from(inscriptions)
        .where(inArray(inscriptions.templeId, ids))
        .groupBy(inscriptions.templeId),
    ]);

    const imageByTemple = new Map<number, typeof allImages>();
    for (const img of allImages) {
      const list = imageByTemple.get(img.templeId) ?? [];
      list.push(img);
      imageByTemple.set(img.templeId, list);
    }

    const namesByTemple = new Map<number, typeof allNames>();
    for (const n of allNames) {
      const list = namesByTemple.get(n.templeId) ?? [];
      list.push(n);
      namesByTemple.set(n.templeId, list);
    }

    const claimCountMap = new Map(claimCounts.map((c) => [c.templeId, c.count]));
    const inscrCountMap = new Map(inscriptionCounts.map((c) => [c.templeId, c.count]));

    const enriched = rows.map((temple) => {
      const imgs = imageByTemple.get(temple.id) ?? [];
      const primaryImage = imgs.find((i) => i.isPrimary) ?? imgs[0] ?? null;
      return {
        ...temple,
        primaryImage,
        alternateNames: namesByTemple.get(temple.id) ?? [],
        claimCount: claimCountMap.get(temple.id) ?? 0,
        inscriptionCount: inscrCountMap.get(temple.id) ?? 0,
      };
    });

    // Duplicate temple name disambiguation detection (e.g. "Virupaksha Temple, Hampi" vs "Virupaksha Temple, Pattadakal")
    const baseNameMap = new Map<string, typeof enriched>();
    for (const t of enriched) {
      const base = t.canonicalNameEn.split(',')[0].trim().toLowerCase();
      const list = baseNameMap.get(base) ?? [];
      list.push(t);
      baseNameMap.set(base, list);
    }

    const disambiguationGroups = Array.from(baseNameMap.entries())
      .filter(([, list]) => list.length > 1)
      .map(([, list]) => ({
        sharedNameEn: list[0].canonicalNameEn.split(',')[0].trim(),
        sharedNameKn: list[0].canonicalNameKn?.split(',')[0].trim() ?? null,
        candidates: list.map((item) => ({
          id: item.id,
          slug: item.slug,
          canonicalNameEn: item.canonicalNameEn,
          canonicalNameKn: item.canonicalNameKn,
          district: item.district,
          state: item.state,
          dynasty: item.dynasty,
          constructionPeriod: item.constructionPeriod,
        })),
      }));

    return { temples: enriched, disambiguationGroups };
  } catch (error) {
    console.error('Failed to list temples:', error);
    throw new Error('Unable to load temple records from the archive.', { cause: error });
  }
}

export async function getTempleDetailBySlug(slug: string, includeDrafts = false) {
  try {
    const templeRows = await db
      .select()
      .from(temples)
      .where(includeDrafts ? eq(temples.slug, slug) : and(eq(temples.slug, slug), eq(temples.isPublished, true)))
      .limit(1);

    const temple = templeRows[0];
    if (!temple) return null;

    const [
      names,
      claims,
      templeInscriptions,
      features,
      events,
      images,
      traditions,
    ] = await Promise.all([
      db.select().from(templeNames).where(eq(templeNames.templeId, temple.id)),
      db.select().from(historicalClaims).where(eq(historicalClaims.templeId, temple.id)).orderBy(asc(historicalClaims.id)),
      db.select().from(inscriptions).where(eq(inscriptions.templeId, temple.id)).orderBy(asc(inscriptions.id)),
      db.select().from(architecturalFeatures).where(eq(architecturalFeatures.templeId, temple.id)).orderBy(asc(architecturalFeatures.id)),
      db.select().from(historicalEvents).where(eq(historicalEvents.templeId, temple.id)).orderBy(asc(historicalEvents.eventYearStart)),
      db.select().from(templeImages).where(eq(templeImages.templeId, temple.id)).orderBy(desc(templeImages.isPrimary), asc(templeImages.id)),
      db.select().from(templeTraditions).where(eq(templeTraditions.templeId, temple.id)).orderBy(asc(templeTraditions.id)),
    ]);

    // Fetch claim_sources and sources
    const claimIds = claims.map((c) => c.id);
    const linkedClaimSources =
      claimIds.length > 0
        ? await db
            .select({
              claimId: claimSources.claimId,
              excerpt: claimSources.excerpt,
              pageOrReference: claimSources.pageOrReference,
              source: sources,
            })
            .from(claimSources)
            .innerJoin(sources, eq(claimSources.sourceId, sources.id))
            .where(inArray(claimSources.claimId, claimIds))
        : [];

    const sourceIdsFromInscriptions = templeInscriptions
      .map((i) => i.sourceId)
      .filter((id): id is number => id !== null);
    const sourceIdsFromEvents = events
      .map((e) => e.sourceId)
      .filter((id): id is number => id !== null);
    const allDirectSourceIds = Array.from(new Set([...sourceIdsFromInscriptions, ...sourceIdsFromEvents]));

    const directSources =
      allDirectSourceIds.length > 0
        ? await db.select().from(sources).where(inArray(sources.id, allDirectSourceIds))
        : [];

    const sourceMap = new Map<number, typeof sources.$inferSelect>();
    for (const cs of linkedClaimSources) {
      sourceMap.set(cs.source.id, cs.source);
    }
    for (const s of directSources) {
      sourceMap.set(s.id, s);
    }

    const claimsWithSources = claims.map((claim) => ({
      ...claim,
      sources: linkedClaimSources
        .filter((cs) => cs.claimId === claim.id)
        .map((cs) => ({
          ...cs.source,
          excerpt: cs.excerpt,
          pageOrReference: cs.pageOrReference,
        })),
    }));

    // Related temples
    let relatedSlugs: string[] = [];
    if (temple.relatedTempleSlugs) {
      try {
        const parsed = JSON.parse(temple.relatedTempleSlugs);
        if (Array.isArray(parsed)) {
          relatedSlugs = parsed.filter((s): s is string => typeof s === 'string');
        }
      } catch {
        relatedSlugs = temple.relatedTempleSlugs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const relatedTemples =
      relatedSlugs.length > 0
        ? await db
            .select({
              id: temples.id,
              slug: temples.slug,
              canonicalNameEn: temples.canonicalNameEn,
              canonicalNameKn: temples.canonicalNameKn,
              state: temples.state,
              district: temples.district,
              dynasty: temples.dynasty,
              architecturalStyle: temples.architecturalStyle,
            })
            .from(temples)
            .where(and(inArray(temples.slug, relatedSlugs), eq(temples.isPublished, true)))
        : [];

    return {
      ...temple,
      names,
      claims: claimsWithSources,
      inscriptions: templeInscriptions.map((ins) => ({
        ...ins,
        source: ins.sourceId ? sourceMap.get(ins.sourceId) ?? null : null,
      })),
      architecturalFeatures: features,
      historicalEvents: events,
      images,
      traditions,
      references: Array.from(sourceMap.values()),
      relatedTemples,
    };
  } catch (error) {
    console.error('Failed to fetch temple detail:', error);
    throw new Error('Unable to load temple profile.', { cause: error });
  }
}

export async function getFilterFacets() {
  try {
    const published = await db
      .select({
        state: temples.state,
        district: temples.district,
        dynasty: temples.dynasty,
        architecturalStyle: temples.architecturalStyle,
        primaryDeityEn: temples.primaryDeityEn,
        religiousTradition: temples.religiousTradition,
      })
      .from(temples)
      .where(eq(temples.isPublished, true));

    const states = Array.from(new Set(published.map((t) => t.state).filter(Boolean))).sort();
    const districtsByState: Record<string, string[]> = {};
    for (const row of published) {
      if (!districtsByState[row.state]) districtsByState[row.state] = [];
      if (row.district && !districtsByState[row.state].includes(row.district)) {
        districtsByState[row.state].push(row.district);
      }
    }
    for (const stateKey of Object.keys(districtsByState)) {
      districtsByState[stateKey].sort();
    }

    const dynasties = Array.from(
      new Set(published.map((t) => t.dynasty).filter((d): d is string => Boolean(d)))
    ).sort();
    const styles = Array.from(
      new Set(published.map((t) => t.architecturalStyle).filter((s): s is string => Boolean(s)))
    ).sort();
    const traditions = Array.from(
      new Set(published.map((t) => t.religiousTradition).filter((r): r is string => Boolean(r)))
    ).sort();

    return { states, districtsByState, dynasties, styles, traditions };
  } catch (error) {
    console.error('Failed to fetch facets:', error);
    throw new Error('Unable to load catalog filters.', { cause: error });
  }
}

export async function listAllInscriptions(filters: { q?: string; language?: string; script?: string } = {}) {
  try {
    const conditions = [];
    if (filters.language && filters.language !== 'all') {
      conditions.push(ilike(inscriptions.language, `%${filters.language}%`));
    }
    if (filters.script && filters.script !== 'all') {
      conditions.push(ilike(inscriptions.script, `%${filters.script}%`));
    }
    if (filters.q?.trim()) {
      const p = `%${filters.q.trim()}%`;
      conditions.push(
        or(
          ilike(inscriptions.titleEn, p),
          ilike(inscriptions.titleKn, p),
          ilike(inscriptions.inscriptionNumber, p),
          ilike(inscriptions.summaryEn, p),
          ilike(inscriptions.sourceInstitution, p),
          ilike(temples.canonicalNameEn, p),
          ilike(temples.canonicalNameKn, p)
        )!
      );
    }

    const rows = await db
      .select({
        inscription: inscriptions,
        temple: {
          id: temples.id,
          slug: temples.slug,
          canonicalNameEn: temples.canonicalNameEn,
          canonicalNameKn: temples.canonicalNameKn,
          state: temples.state,
          district: temples.district,
        },
        source: sources,
      })
      .from(inscriptions)
      .innerJoin(temples, eq(inscriptions.templeId, temples.id))
      .leftJoin(sources, eq(inscriptions.sourceId, sources.id))
      .where(and(eq(temples.isPublished, true), ...(conditions.length ? conditions : [])))
      .orderBy(asc(inscriptions.id));

    return rows;
  } catch (error) {
    console.error('Failed to list inscriptions:', error);
    throw new Error('Unable to load inscription records.', { cause: error });
  }
}

export async function listTimelineEvents() {
  try {
    const rows = await db
      .select({
        event: historicalEvents,
        temple: {
          id: temples.id,
          slug: temples.slug,
          canonicalNameEn: temples.canonicalNameEn,
          canonicalNameKn: temples.canonicalNameKn,
          state: temples.state,
        },
      })
      .from(historicalEvents)
      .innerJoin(temples, eq(historicalEvents.templeId, temples.id))
      .where(eq(temples.isPublished, true))
      .orderBy(asc(historicalEvents.eventYearStart));
    return rows;
  } catch (error) {
    console.error('Failed to load timeline events:', error);
    throw new Error('Unable to load historical timeline.', { cause: error });
  }
}

// Retrieval helper for Gemini RAG Assistant
export async function retrieveEvidenceForAssistant(templeId: number | null, question: string) {
  try {
    let targetTemple: typeof temples.$inferSelect | null = null;

    if (templeId) {
      const found = await db
        .select()
        .from(temples)
        .where(and(eq(temples.id, templeId), eq(temples.isPublished, true)))
        .limit(1);
      targetTemple = found[0] ?? null;
    } else {
      // Match temple from question keywords
      const allTemples = await db.select().from(temples).where(eq(temples.isPublished, true));
      const lowerQ = question.toLowerCase();
      targetTemple =
        allTemples.find((t) => {
          const parts = t.canonicalNameEn.toLowerCase().split(/[,\s]+/);
          return (
            lowerQ.includes(t.canonicalNameEn.toLowerCase()) ||
            (t.canonicalNameKn && question.includes(t.canonicalNameKn)) ||
            parts.some((word) => word.length > 4 && lowerQ.includes(word)) ||
            lowerQ.includes(t.district.toLowerCase())
          );
        }) ?? null;
    }

    if (!targetTemple) {
      // Provide catalog summary so assistant can guide user without inventing facts
      const catalog = await db
        .select({
          id: temples.id,
          slug: temples.slug,
          canonicalNameEn: temples.canonicalNameEn,
          canonicalNameKn: temples.canonicalNameKn,
          state: temples.state,
          dynasty: temples.dynasty,
        })
        .from(temples)
        .where(eq(temples.isPublished, true));
      return { temple: null, catalog };
    }

    const detail = await getTempleDetailBySlug(targetTemple.slug, false);
    return { temple: detail, catalog: [] };
  } catch (error) {
    console.error('Failed to retrieve RAG evidence:', error);
    throw new Error('Unable to query archive evidence.', { cause: error });
  }
}

// Admin & Public Correction Helpers
export async function listSources() {
  try {
    return await db.select().from(sources).orderBy(desc(sources.id));
  } catch (error) {
    console.error('Failed to list sources:', error);
    throw new Error('Unable to load sources.', { cause: error });
  }
}

export async function createSource(data: typeof sources.$inferInsert) {
  try {
    const [created] = await db.insert(sources).values(data).returning();
    return created;
  } catch (error) {
    console.error('Failed to create source:', error);
    throw new Error('Unable to save source document.', { cause: error });
  }
}

export async function upsertTemple(
  data: Partial<typeof temples.$inferInsert> & {
    id?: number;
    slug: string;
    canonicalNameEn: string;
    state: string;
    district: string;
    overviewEn: string;
  }
) {
  try {
    if (data.id) {
      const { id, ...rest } = data;
      const [updated] = await db
        .update(temples)
        .set({ ...rest, updatedAt: new Date() })
        .where(eq(temples.id, id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(temples).values(data).returning();
    if (created) {
      await db.insert(templeNames).values({
        templeId: created.id,
        nameText: created.canonicalNameEn,
        languageCode: 'en',
        scriptType: 'Latin',
        nameType: 'official',
        isPrimary: true,
      });
      if (created.canonicalNameKn) {
        await db.insert(templeNames).values({
          templeId: created.id,
          nameText: created.canonicalNameKn,
          languageCode: 'kn',
          scriptType: 'Kannada',
          nameType: 'kannada',
          isPrimary: true,
        });
      }
    }
    return created;
  } catch (error) {
    console.error('Failed to upsert temple:', error);
    throw new Error('Unable to save temple record.', { cause: error });
  }
}

export async function createHistoricalClaim(data: {
  templeId: number;
  claimCategory: string;
  epistemicStatus: string;
  claimTextEn: string;
  claimTextKn?: string;
  verificationStatus?: string;
  sourceId?: number;
  excerpt?: string;
  pageOrReference?: string;
}) {
  try {
    const [claim] = await db
      .insert(historicalClaims)
      .values({
        templeId: data.templeId,
        claimCategory: data.claimCategory,
        epistemicStatus: data.epistemicStatus,
        claimTextEn: data.claimTextEn,
        claimTextKn: data.claimTextKn ?? null,
        verificationStatus: data.verificationStatus ?? 'verified',
      })
      .returning();

    if (claim && data.sourceId) {
      await db.insert(claimSources).values({
        claimId: claim.id,
        sourceId: data.sourceId,
        excerpt: data.excerpt ?? null,
        pageOrReference: data.pageOrReference ?? null,
      });
    }
    return claim;
  } catch (error) {
    console.error('Failed to create claim:', error);
    throw new Error('Unable to save historical claim.', { cause: error });
  }
}

export async function createInscriptionRecord(data: typeof inscriptions.$inferInsert) {
  try {
    const [created] = await db.insert(inscriptions).values(data).returning();
    return created;
  } catch (error) {
    console.error('Failed to create inscription:', error);
    throw new Error('Unable to save inscription record.', { cause: error });
  }
}

export async function createTempleImageRecord(data: typeof templeImages.$inferInsert) {
  try {
    const [created] = await db.insert(templeImages).values(data).returning();
    return created;
  } catch (error) {
    console.error('Failed to create temple image:', error);
    throw new Error('Unable to save photograph credit record.', { cause: error });
  }
}

export async function listAdminReviews() {
  try {
    return await db
      .select({
        review: adminReviews,
        templeNameEn: temples.canonicalNameEn,
        templeSlug: temples.slug,
      })
      .from(adminReviews)
      .leftJoin(temples, eq(adminReviews.templeId, temples.id))
      .orderBy(desc(adminReviews.createdAt));
  } catch (error) {
    console.error('Failed to list admin reviews:', error);
    throw new Error('Unable to load editorial review queue.', { cause: error });
  }
}

export async function createReviewItem(data: typeof adminReviews.$inferInsert) {
  try {
    const [created] = await db.insert(adminReviews).values(data).returning();
    return created;
  } catch (error) {
    console.error('Failed to create review item:', error);
    throw new Error('Unable to submit item for review.', { cause: error });
  }
}

export async function resolveReviewItem(
  reviewId: number,
  status: 'approved' | 'rejected',
  reviewerUid: string
) {
  try {
    const [updated] = await db
      .update(adminReviews)
      .set({
        status,
        reviewerUid,
        reviewedAt: new Date(),
      })
      .where(eq(adminReviews.id, reviewId))
      .returning();

    // If approved AI extraction has structured claims, persist them cleanly
    if (updated && status === 'approved' && updated.reviewType === 'ai_extraction' && updated.templeId && updated.proposedPayload) {
      const payload = updated.proposedPayload as {
        claims?: Array<{ claimCategory: string; epistemicStatus: string; claimTextEn: string; claimTextKn?: string }>;
        kannadaOverviewDraft?: string;
      };
      if (Array.isArray(payload.claims)) {
        for (const c of payload.claims) {
          if (c.claimTextEn) {
            await db.insert(historicalClaims).values({
              templeId: updated.templeId,
              claimCategory: c.claimCategory || 'architecture',
              epistemicStatus: c.epistemicStatus || 'historical_record',
              claimTextEn: c.claimTextEn,
              claimTextKn: c.claimTextKn ?? null,
              verificationStatus: 'verified',
            });
          }
        }
      }
      if (payload.kannadaOverviewDraft) {
        await db.insert(translations).values({
          entityType: 'temple',
          entityId: updated.templeId,
          fieldName: 'overview',
          languageCode: 'kn',
          translatedText: payload.kannadaOverviewDraft,
          translationOrigin: 'ai_draft',
          reviewStatus: 'approved',
          reviewedBy: reviewerUid,
        });
      }
    }

    return updated;
  } catch (error) {
    console.error('Failed to resolve review item:', error);
    throw new Error('Unable to update review status.', { cause: error });
  }
}

export async function updateTemplePublishStatus(
  templeId: number,
  isPublished: boolean,
  verificationStatus: string,
  reviewerUid: string
) {
  try {
    const [updated] = await db
      .update(temples)
      .set({
        isPublished,
        verificationStatus,
        isSampleData: verificationStatus === 'sample',
        updatedAt: new Date(),
      })
      .where(eq(temples.id, templeId))
      .returning();

    if (updated) {
      await db.insert(adminReviews).values({
        templeId,
        reviewType: 'profile_publish',
        targetEntity: `${updated.canonicalNameEn} (${isPublished ? 'Published' : 'Unpublished'} · ${verificationStatus})`,
        notes: `Profile status updated to ${verificationStatus}, published=${isPublished}.`,
        reviewerUid,
        status: 'approved',
        reviewedAt: new Date(),
      });
    }
    return updated;
  } catch (error) {
    console.error('Failed to update publish status:', error);
    throw new Error('Unable to update temple publication status.', { cause: error });
  }
}
