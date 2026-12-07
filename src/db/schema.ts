import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 0. Users linked to Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('viewer'), // 'admin' | 'reviewer' | 'viewer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 1. Temples (Core canonical record)
export const temples = pgTable(
  'temples',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    canonicalNameEn: text('canonical_name_en').notNull(),
    canonicalNameKn: text('canonical_name_kn'),
    state: text('state').notNull(),
    district: text('district').notNull(),
    locality: text('locality'),
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
    coordinatesVerified: boolean('coordinates_verified').notNull().default(false),
    primaryDeityEn: text('primary_deity_en'),
    primaryDeityKn: text('primary_deity_kn'),
    religiousTradition: text('religious_tradition'),
    dynasty: text('dynasty'),
    architecturalStyle: text('architectural_style'),
    styleEvidenceNote: text('style_evidence_note'),
    constructionPeriod: text('construction_period'),
    centuryStart: integer('century_start'),
    centuryEnd: integer('century_end'),
    patronBuilderEn: text('patron_builder_en'),
    patronBuilderKn: text('patron_builder_kn'),
    overviewEn: text('overview_en').notNull(),
    overviewKn: text('overview_kn'),
    conservationStatus: text('conservation_status'),
    unescoSite: boolean('unesco_site').notNull().default(false),
    verificationStatus: text('verification_status').notNull().default('sample'), // 'verified' | 'sample' | 'draft'
    isPublished: boolean('is_published').notNull().default(true),
    isSampleData: boolean('is_sample_data').notNull().default(true),
    relatedTempleSlugs: text('related_temple_slugs'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_temples_state_district').on(table.state, table.district),
    index('idx_temples_dynasty').on(table.dynasty),
    index('idx_temples_style').on(table.architecturalStyle),
    index('idx_temples_published').on(table.isPublished),
  ]
);

// 2. Temple alternate, Kannada, historical, and transliterated names
export const templeNames = pgTable(
  'temple_names',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    nameText: text('name_text').notNull(),
    languageCode: text('language_code').notNull().default('en'), // 'en' | 'kn' | 'sa' | 'ta'
    scriptType: text('script_type').notNull().default('Latin'), // 'Latin' | 'Kannada' | 'Devanagari'
    nameType: text('name_type').notNull().default('alternate'), // 'official' | 'kannada' | 'alternate' | 'historical' | 'transliteration'
    isPrimary: boolean('is_primary').notNull().default(false),
  },
  (table) => [
    index('idx_temple_names_temple_id').on(table.templeId),
    index('idx_temple_names_text').on(table.nameText),
  ]
);

// 3. Sources (Institutional, epigraphic, scholarly, archival references)
export const sources = pgTable('sources', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  authorOrInstitution: text('author_or_institution').notNull(),
  publicationYear: text('publication_year'),
  sourceType: text('source_type').notNull().default('scholarly_monograph'), // 'epigraphy' | 'asi_report' | 'unesco_dossier' | 'scholarly_monograph' | 'archival_record'
  url: text('url'),
  citationText: text('citation_text').notNull(),
  reliabilityTier: text('reliability_tier').notNull().default('sample_reference'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Historical Claims (Every claim explicitly classifies epistemic status)
export const historicalClaims = pgTable(
  'historical_claims',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    claimCategory: text('claim_category').notNull(), // 'origin' | 'patronage' | 'chronology' | 'architecture' | 'significance'
    epistemicStatus: text('epistemic_status').notNull().default('historical_record'), // 'archaeological_evidence' | 'historical_record' | 'disputed' | 'traditional_account'
    claimTextEn: text('claim_text_en').notNull(),
    claimTextKn: text('claim_text_kn'),
    verificationStatus: text('verification_status').notNull().default('sample'), // 'verified' | 'sample' | 'pending_review'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_claims_temple_id').on(table.templeId)]
);

// 5. Claim Sources (Join table linking claims to evidence)
export const claimSources = pgTable(
  'claim_sources',
  {
    id: serial('id').primaryKey(),
    claimId: integer('claim_id')
      .notNull()
      .references(() => historicalClaims.id, { onDelete: 'cascade' }),
    sourceId: integer('source_id')
      .notNull()
      .references(() => sources.id, { onDelete: 'cascade' }),
    excerpt: text('excerpt'),
    pageOrReference: text('page_or_reference'),
  },
  (table) => [
    index('idx_claim_sources_claim').on(table.claimId),
    index('idx_claim_sources_source').on(table.sourceId),
  ]
);

// 6. Inscriptions (Epigraphic records)
export const inscriptions = pgTable(
  'inscriptions',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    inscriptionNumber: text('inscription_number').notNull(),
    titleEn: text('title_en').notNull(),
    titleKn: text('title_kn'),
    language: text('language').notNull(),
    script: text('script').notNull(),
    dateEstimate: text('date_estimate'),
    dynastyContext: text('dynasty_context'),
    sourceInstitution: text('source_institution').notNull(),
    summaryEn: text('summary_en').notNull(),
    summaryKn: text('summary_kn'),
    translationExcerptEn: text('translation_excerpt_en'),
    translationExcerptKn: text('translation_excerpt_kn'),
    sourceId: integer('source_id').references(() => sources.id, { onDelete: 'set null' }),
    verificationStatus: text('verification_status').notNull().default('sample'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_inscriptions_temple_id').on(table.templeId)]
);

// 7. Architectural Features
export const architecturalFeatures = pgTable(
  'architectural_features',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    featureNameEn: text('feature_name_en').notNull(),
    featureNameKn: text('feature_name_kn'),
    category: text('category').notNull(), // 'plan' | 'superstructure' | 'pillars' | 'sculpture' | 'engineering' | 'material'
    descriptionEn: text('description_en').notNull(),
    descriptionKn: text('description_kn'),
    evidenceNote: text('evidence_note'),
    verificationStatus: text('verification_status').notNull().default('sample'),
  },
  (table) => [index('idx_arch_features_temple_id').on(table.templeId)]
);

// 8. Historical Events (Construction phases and later additions)
export const historicalEvents = pgTable(
  'historical_events',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    eventYearStart: integer('event_year_start'),
    eventYearEnd: integer('event_year_end'),
    dateLabel: text('date_label').notNull(),
    titleEn: text('title_en').notNull(),
    titleKn: text('title_kn'),
    descriptionEn: text('description_en').notNull(),
    descriptionKn: text('description_kn'),
    dynasty: text('dynasty'),
    eventType: text('event_type').notNull().default('foundation'), // 'foundation' | 'addition' | 'patronage' | 'conservation'
    sourceId: integer('source_id').references(() => sources.id, { onDelete: 'set null' }),
  },
  (table) => [index('idx_hist_events_temple_id').on(table.templeId)]
);

// 9. Temple Images (Mandatory attribution, creator, licence, permission status)
export const templeImages = pgTable(
  'temple_images',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    captionEn: text('caption_en').notNull(),
    captionKn: text('caption_kn'),
    isPrimary: boolean('is_primary').notNull().default(false),
    originalSource: text('original_source').notNull(),
    creator: text('creator').notNull(),
    licence: text('licence').notNull(),
    attribution: text('attribution').notNull(),
    permissionStatus: text('permission_status').notNull().default('archival_sample'), // 'permitted' | 'public_domain' | 'cc_by_sa' | 'archival_sample'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_temple_images_temple_id').on(table.templeId)]
);

// 10. Temple Traditions (Legends, traditional accounts, festivals, ritual heritage)
export const templeTraditions = pgTable(
  'temple_traditions',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id')
      .notNull()
      .references(() => temples.id, { onDelete: 'cascade' }),
    traditionType: text('tradition_type').notNull(), // 'legend' | 'ritual_significance' | 'festival' | 'pilgrimage'
    titleEn: text('title_en').notNull(),
    titleKn: text('title_kn'),
    descriptionEn: text('description_en').notNull(),
    descriptionKn: text('description_kn'),
    sourceNote: text('source_note'),
  },
  (table) => [index('idx_traditions_temple_id').on(table.templeId)]
);

// 11. Translations (Bilingual tracking + AI draft vs reviewed workflow)
export const translations = pgTable(
  'translations',
  {
    id: serial('id').primaryKey(),
    entityType: text('entity_type').notNull(), // 'temple' | 'claim' | 'inscription' | 'feature' | 'tradition'
    entityId: integer('entity_id').notNull(),
    fieldName: text('field_name').notNull(),
    languageCode: text('language_code').notNull().default('kn'),
    translatedText: text('translated_text').notNull(),
    translationOrigin: text('translation_origin').notNull().default('sample_record'), // 'human_verified' | 'ai_draft' | 'sample_record'
    reviewStatus: text('review_status').notNull().default('draft'), // 'approved' | 'draft' | 'rejected'
    reviewedBy: text('reviewed_by'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_translations_entity').on(table.entityType, table.entityId)]
);

// 12. Admin Reviews (Audit history, AI extraction queue, user correction submissions)
export const adminReviews = pgTable(
  'admin_reviews',
  {
    id: serial('id').primaryKey(),
    templeId: integer('temple_id').references(() => temples.id, { onDelete: 'set null' }),
    reviewType: text('review_type').notNull(), // 'profile_publish' | 'ai_extraction' | 'user_correction' | 'translation_review' | 'claim_verification'
    targetEntity: text('target_entity').notNull(),
    proposedPayload: jsonb('proposed_payload'),
    notes: text('notes').notNull(),
    submittedByEmail: text('submitted_by_email'),
    reviewerUid: text('reviewer_uid'),
    status: text('status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    reviewedAt: timestamp('reviewed_at'),
  },
  (table) => [
    index('idx_admin_reviews_status').on(table.status),
    index('idx_admin_reviews_temple_id').on(table.templeId),
  ]
);

// Relations
export const templesRelations = relations(temples, ({ many }) => ({
  names: many(templeNames),
  claims: many(historicalClaims),
  inscriptions: many(inscriptions),
  architecturalFeatures: many(architecturalFeatures),
  historicalEvents: many(historicalEvents),
  images: many(templeImages),
  traditions: many(templeTraditions),
  reviews: many(adminReviews),
}));

export const templeNamesRelations = relations(templeNames, ({ one }) => ({
  temple: one(temples, { fields: [templeNames.templeId], references: [temples.id] }),
}));

export const historicalClaimsRelations = relations(historicalClaims, ({ one, many }) => ({
  temple: one(temples, { fields: [historicalClaims.templeId], references: [temples.id] }),
  claimSources: many(claimSources),
}));

export const claimSourcesRelations = relations(claimSources, ({ one }) => ({
  claim: one(historicalClaims, { fields: [claimSources.claimId], references: [historicalClaims.id] }),
  source: one(sources, { fields: [claimSources.sourceId], references: [sources.id] }),
}));

export const inscriptionsRelations = relations(inscriptions, ({ one }) => ({
  temple: one(temples, { fields: [inscriptions.templeId], references: [temples.id] }),
  source: one(sources, { fields: [inscriptions.sourceId], references: [sources.id] }),
}));

export const architecturalFeaturesRelations = relations(architecturalFeatures, ({ one }) => ({
  temple: one(temples, { fields: [architecturalFeatures.templeId], references: [temples.id] }),
}));

export const historicalEventsRelations = relations(historicalEvents, ({ one }) => ({
  temple: one(temples, { fields: [historicalEvents.templeId], references: [temples.id] }),
  source: one(sources, { fields: [historicalEvents.sourceId], references: [sources.id] }),
}));

export const templeImagesRelations = relations(templeImages, ({ one }) => ({
  temple: one(temples, { fields: [templeImages.templeId], references: [temples.id] }),
}));

export const templeTraditionsRelations = relations(templeTraditions, ({ one }) => ({
  temple: one(temples, { fields: [templeTraditions.templeId], references: [temples.id] }),
}));
