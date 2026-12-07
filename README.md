# TempleVerse India

**Tagline:** *Discover India's Temple Heritage.*

TempleVerse India is a bilingual (English and Kannada) digital knowledge platform for exploring the history, architecture, inscriptions, cultural heritage, photographic records, and verified geographic coordinates of Indian temples.

## Architecture Overview

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Leaflet (OpenStreetMap).
- **Backend:** Express (`server.ts`) with Vite dev middleware, `express-rate-limit`, Firebase Admin token verification, and server-side `@google/genai` integration.
- **Database:** PostgreSQL (Cloud SQL / Supabase-compatible SQL migrations in `supabase/migrations/`) managed via Drizzle ORM (`src/db/schema.ts`).
- **AI Grounding:** Retrieval-augmented generation (`POST /api/assistant/ask`) retrieves approved/sample temple records, claims, inscriptions, and citations from PostgreSQL before invoking Gemini (`gemini-4-hydrogen`), distinguishing archaeological evidence from religious tradition and citing source IDs.

## Database Migrations & Seed Data

- `supabase/migrations/0001_templeverse_schema.sql`: Creates all 12 core tables (`temples`, `temple_names`, `sources`, `historical_claims`, `claim_sources`, `inscriptions`, `architectural_features`, `historical_events`, `temple_images`, `temple_traditions`, `translations`, `admin_reviews`) with foreign keys, indexes, and Supabase Row Level Security policies.
- `supabase/migrations/0002_templeverse_seed.sql`: Populates 8 realistic sample temple records across India (clearly marked `is_sample_data = TRUE` until verified by curatorial review).

## Setup Instructions

1. Configure environment variables (`.env.example` lists `GEMINI_API_KEY`, `APP_URL`, and optional `ADMIN_EMAILS`, alongside platform-injected `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Push Drizzle schema or run Supabase migrations in `supabase/migrations/`.
4. Start the development server on port 3000:
   ```bash
   npm run dev
   ```

## Deployment Instructions

1. Build the production frontend bundle:
   ```bash
   npm run build
   ```
2. Set `NODE_ENV=production` and start the Express server:
   ```bash
   npm start
   ```
3. Ensure `GEMINI_API_KEY` and PostgreSQL runtime credentials are configured in your hosting Secrets panel, and assign administrator emails via `ADMIN_EMAILS` (or sign in first with Google Auth to claim initial administrator access).
