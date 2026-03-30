# BenchBoss Setup Guide

## Prerequisites

- Node.js 20+ and npm
- Expo Go app on your phone (for testing)
- Supabase account (free tier is fine)
- Anthropic API key (for AI coach)

---

## 1. Install dependencies

```bash
npm install
```

---

## 2. Create Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Copy your **Project URL** and **anon key** from Settings → API
3. Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## 3. Run database migrations

Install the Supabase CLI first:
```bash
npm install -g supabase
```

Then link your project and push migrations:
```bash
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Or run each migration manually in the Supabase SQL editor:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/003_indexes.sql`
- `supabase/migrations/004_seed_exercises.sql`

---

## 4. Generate TypeScript types (optional but recommended)

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF > src/types/database.ts
```

---

## 5. Deploy the AI Coach Edge Function

```bash
# Set your Anthropic API key as a secret (never commit this)
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-your-key-here

# Deploy the function
npx supabase functions deploy coach
```

---

## 6. Start the app

```bash
npm start
```

Scan the QR code with Expo Go, or press `a` for Android emulator / `i` for iOS simulator.

---

## Project structure overview

```
app/              → Expo Router screens (file-based routing)
  (auth)/         → Sign in / Sign up
  (tabs)/         → Main tabs: Home, Log, History, Progress, Coach
src/
  components/     → UI components by feature
  hooks/          → React Query data hooks
  stores/         → Zustand state (active workout, UI)
  services/       → Supabase write operations
  lib/            → Supabase client, QueryClient, MMKV
  types/          → TypeScript types
  constants/      → Theme, query keys, exercise library
supabase/
  migrations/     → SQL schema, RLS, indexes, seed data
  functions/      → Edge Functions (AI coach proxy)
```

---

## Key architecture decisions

- **AI Coach**: Claude API calls happen in the Supabase Edge Function (`supabase/functions/coach/index.ts`). The Anthropic API key never touches the React Native app — only the Supabase JWT is used client-side.
- **PRs**: Auto-detected via a Postgres trigger on `lift_sets` INSERT. Zero client-side logic needed.
- **Offline resilience**: In-progress workouts are stored in Zustand + MMKV. If the app crashes mid-session, the draft is recovered on next launch.
- **Training programs**: The database schema (Phase 2) is already in place. UI comes later.
