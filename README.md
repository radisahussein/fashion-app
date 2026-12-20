# Wardrobe

A mobile-first personal fashion app, built to live on a phone's home screen. It tracks a closet, a daily outfit log with ratings and occasions, lookbooks with a generated composite picture and outfit rules, a laundry tracker with a return checklist, and wear statistics.

Built with Next.js (App Router), React, Supabase (auth, Postgres, storage), Tailwind CSS and Vitest.

## Getting started

Run the app against a local Supabase stack with demo data. You need Node.js 20.9 or later and Docker.

```bash
npm ci
npx supabase@2 start   # applies the migrations, then seeds the demo user, wardrobe and pictures
npx supabase@2 status -o env | sed -n -e 's/^API_URL=/NEXT_PUBLIC_SUPABASE_URL=/p' -e 's/^ANON_KEY=/NEXT_PUBLIC_SUPABASE_ANON_KEY=/p' > .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in as `demo@example.com` with the password `wardrobe-demo`.
The demo outfit log always ends yesterday. `npx supabase@2 db reset` restores the demo data and `npx supabase@2 stop` shuts the stack down.
The seed pictures in `supabase/seed/` are original drawings made for this project.
