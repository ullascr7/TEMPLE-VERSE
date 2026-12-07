-- TempleVerse India — Supabase PostgreSQL Initial Schema Migration
-- Includes all 12 core heritage archive tables, foreign keys, indexes, and RLS policies.

CREATE TABLE IF NOT EXISTS temples (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  canonical_name_en TEXT NOT NULL,
  canonical_name_kn TEXT,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  locality TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  coordinates_verified BOOLEAN NOT NULL DEFAULT FALSE,
  primary_deity_en TEXT,
  primary_deity_kn TEXT,
  religious_tradition TEXT,
  dynasty TEXT,
  architectural_style TEXT,
  style_evidence_note TEXT,
  construction_period TEXT,
  century_start INTEGER,
  century_end INTEGER,
  patron_builder_en TEXT,
  patron_builder_kn TEXT,
  overview_en TEXT NOT NULL,
  overview_kn TEXT,
  conservation_status TEXT,
  unesco_site BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'sample',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
  related_temple_slugs TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_temples_state_district ON temples (state, district);
CREATE INDEX IF NOT EXISTS idx_temples_dynasty ON temples (dynasty);
CREATE INDEX IF NOT EXISTS idx_temples_style ON temples (architectural_style);
CREATE INDEX IF NOT EXISTS idx_temples_published ON temples (is_published);

CREATE TABLE IF NOT EXISTS temple_names (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  name_text TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'en',
  script_type TEXT NOT NULL DEFAULT 'Latin',
  name_type TEXT NOT NULL DEFAULT 'alternate',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_temple_names_temple_id ON temple_names (temple_id);
CREATE INDEX IF NOT EXISTS idx_temple_names_text ON temple_names (name_text);

CREATE TABLE IF NOT EXISTS sources (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author_or_institution TEXT NOT NULL,
  publication_year TEXT,
  source_type TEXT NOT NULL DEFAULT 'scholarly_monograph',
  url TEXT,
  citation_text TEXT NOT NULL,
  reliability_tier TEXT NOT NULL DEFAULT 'sample_reference',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS historical_claims (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  claim_category TEXT NOT NULL,
  epistemic_status TEXT NOT NULL DEFAULT 'historical_record',
  claim_text_en TEXT NOT NULL,
  claim_text_kn TEXT,
  verification_status TEXT NOT NULL DEFAULT 'sample',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claims_temple_id ON historical_claims (temple_id);

CREATE TABLE IF NOT EXISTS claim_sources (
  id SERIAL PRIMARY KEY,
  claim_id INTEGER NOT NULL REFERENCES historical_claims(id) ON DELETE CASCADE,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  excerpt TEXT,
  page_or_reference TEXT
);

CREATE INDEX IF NOT EXISTS idx_claim_sources_claim ON claim_sources (claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_sources_source ON claim_sources (source_id);

CREATE TABLE IF NOT EXISTS inscriptions (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  inscription_number TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_kn TEXT,
  language TEXT NOT NULL,
  script TEXT NOT NULL,
  date_estimate TEXT,
  dynasty_context TEXT,
  source_institution TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_kn TEXT,
  translation_excerpt_en TEXT,
  translation_excerpt_kn TEXT,
  source_id INTEGER REFERENCES sources(id) ON DELETE SET NULL,
  verification_status TEXT NOT NULL DEFAULT 'sample',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inscriptions_temple_id ON inscriptions (temple_id);

CREATE TABLE IF NOT EXISTS architectural_features (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  feature_name_en TEXT NOT NULL,
  feature_name_kn TEXT,
  category TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_kn TEXT,
  evidence_note TEXT,
  verification_status TEXT NOT NULL DEFAULT 'sample'
);

CREATE INDEX IF NOT EXISTS idx_arch_features_temple_id ON architectural_features (temple_id);

CREATE TABLE IF NOT EXISTS historical_events (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  event_year_start INTEGER,
  event_year_end INTEGER,
  date_label TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_kn TEXT,
  description_en TEXT NOT NULL,
  description_kn TEXT,
  dynasty TEXT,
  event_type TEXT NOT NULL DEFAULT 'foundation',
  source_id INTEGER REFERENCES sources(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_hist_events_temple_id ON historical_events (temple_id);

CREATE TABLE IF NOT EXISTS temple_images (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption_en TEXT NOT NULL,
  caption_kn TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  original_source TEXT NOT NULL,
  creator TEXT NOT NULL,
  licence TEXT NOT NULL,
  attribution TEXT NOT NULL,
  permission_status TEXT NOT NULL DEFAULT 'archival_sample',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_temple_images_temple_id ON temple_images (temple_id);

CREATE TABLE IF NOT EXISTS temple_traditions (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER NOT NULL REFERENCES temples(id) ON DELETE CASCADE,
  tradition_type TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_kn TEXT,
  description_en TEXT NOT NULL,
  description_kn TEXT,
  source_note TEXT
);

CREATE INDEX IF NOT EXISTS idx_traditions_temple_id ON temple_traditions (temple_id);

CREATE TABLE IF NOT EXISTS translations (
  id SERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  field_name TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'kn',
  translated_text TEXT NOT NULL,
  translation_origin TEXT NOT NULL DEFAULT 'sample_record',
  review_status TEXT NOT NULL DEFAULT 'draft',
  reviewed_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_translations_entity ON translations (entity_type, entity_id);

CREATE TABLE IF NOT EXISTS admin_reviews (
  id SERIAL PRIMARY KEY,
  temple_id INTEGER REFERENCES temples(id) ON DELETE SET NULL,
  review_type TEXT NOT NULL,
  target_entity TEXT NOT NULL,
  proposed_payload JSONB,
  notes TEXT NOT NULL,
  submitted_by_email TEXT,
  reviewer_uid TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_admin_reviews_status ON admin_reviews (status);
CREATE INDEX IF NOT EXISTS idx_admin_reviews_temple_id ON admin_reviews (temple_id);

-- Row Level Security (Supabase PostgreSQL)
ALTER TABLE temples ENABLE ROW LEVEL SECURITY;
ALTER TABLE temple_names ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE claim_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE inscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE architectural_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE temple_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE temple_traditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_reviews ENABLE ROW LEVEL SECURITY;

-- Public read access for published records only
CREATE POLICY "Public read published temples" ON temples
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public read names of published temples" ON temple_names
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read sources" ON sources FOR SELECT USING (TRUE);

CREATE POLICY "Public read claims of published temples" ON historical_claims
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read claim_sources" ON claim_sources FOR SELECT USING (TRUE);

CREATE POLICY "Public read inscriptions of published temples" ON inscriptions
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read architectural_features" ON architectural_features
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read historical_events" ON historical_events
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read temple_images" ON temple_images
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read temple_traditions" ON temple_traditions
  FOR SELECT USING (EXISTS (SELECT 1 FROM temples t WHERE t.id = temple_id AND t.is_published = TRUE));

CREATE POLICY "Public read approved translations" ON translations
  FOR SELECT USING (review_status = 'approved');

-- Public users may submit proposed corrections into admin_reviews (never modify verified tables directly)
CREATE POLICY "Public submit corrections" ON admin_reviews
  FOR INSERT WITH CHECK (review_type = 'user_correction' AND status = 'pending');

-- Authorized administrators (role claim or admin table check) have full access
CREATE POLICY "Admin full access temples" ON temples
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin') WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admin full access admin_reviews" ON admin_reviews
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin') WITH CHECK (auth.jwt() ->> 'role' = 'admin');
