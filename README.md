# MyUniBook

A student marketplace for buying, selling, and donating university textbooks - built with
Next.js (App Router) and Supabase. This is the Phase 1 MVP: auth, book listings, university
categories, search, and seller profiles. Lecture notes, events/bookings, in-app messaging, and
reviews are planned as follow-up phases.

## Prerequisites

- Node.js 20.9+
- Docker (for local Supabase) - or a hosted Supabase project

## Setup

### 1. Start Supabase

Locally (requires Docker running):

```bash
npx supabase start
```

This prints a local `API URL` and `anon key`. Or create a free project at
[supabase.com](https://supabase.com) and use its URL/anon key instead.

### 2. Apply the database schema

Local:

```bash
npx supabase db reset
```

Hosted: paste the contents of `supabase/migrations/0001_init.sql` into the SQL Editor in your
Supabase project dashboard and run it.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `npx supabase status`
(local) or your project's API settings (hosted).

### 4. Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Golden path to test

1. Register an account (`/register`)
2. Post a book (`/listings/new`) with a photo
3. See it on the home page and `/listings`
4. Filter by university, condition, or price on `/listings`
5. Open the listing detail page, confirm the phone number is hidden until logged in
6. Visit your public seller page at `/sellers/<your-username>`
7. Edit your profile and mark the listing sold from `/profile`

## Project structure

- `app/` - routes (App Router)
- `components/` - shared UI (Header, ListingCard, forms, etc.)
- `lib/supabase/` - browser/server Supabase clients, session refresh (`proxy.ts` helper), image URL
  helpers
- `supabase/migrations/0001_init.sql` - schema, RLS policies, storage buckets, seed data
- `types/database.ts` - hand-written types for the Supabase schema

## Notes

- Branding/logo: this clone doesn't copy the original site's image assets - swap in your own logo
  under `public/` and update `components/Header.tsx`.
- `/terms` and `/disclaimer-policy` are generic starter drafts, not legal advice - have them
  reviewed before launch.
