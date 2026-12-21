# Wardrobe

A personal wardrobe journal that lives on a phone's home screen. It answers three questions: what did I wear lately, what should I wear today, and did everything come back from the laundry.

I wrote it for myself and a friend, so it is small on purpose: one to five people, no teams, no feeds. The code follows the same rule.

| | |
| --- | --- |
| ![Home](docs/screenshots/home.webp) | ![Closet](docs/screenshots/closet.webp) |
| **Home.** Yesterday's outfit, something to wear again, items you have not worn in a while. | **Closet.** Every garment with its photo, category and colour, filtered by category. |

## The problem

I kept repeating outfits without noticing, forgot the pieces I always mean to wear (a ring, a hat), and lost clothes at a laundry service because nothing recorded what went in. A notes app does not help with any of that. It needs the closet, the log and the laundry in one place, with the numbers worked out for you.

## What it does

- **Closet.** Add items with a photo, category, colour, size, brand or store and purchase date. Items out at the laundry carry a badge, in the closet and when you pick an outfit.
- **Outfit log.** Pick a day, the pieces, an occasion and a rating, or attach a photo. History runs month by month. If the lookbook you pick has rules, the form tells you which ones the outfit breaks.
- **Lookbooks.** Named sets of pieces you like, with rules such as "at least 2 accessories". The app draws the set as one flat-lay picture you can save.
- **Laundry.** Record what you sent, where, the price and weight. When it comes back, tick each item off. End the session and anything not ticked is shown as missing.
- **Home and statistics.** Suggestions for today, items you have not worn in a while, the colours and occasions you reach for most, and how often each item and category was worn.

| | | |
| --- | --- | --- |
| ![Outfit log](docs/screenshots/outfit-log.webp) | ![Lookbook](docs/screenshots/lookbook.webp) | ![Laundry](docs/screenshots/laundry.webp) |
| Outfit log | Lookbook with its rules | Laundry return checklist |

![Statistics](docs/screenshots/statistics.webp)

On a laptop the tab bar becomes a sidebar:

![Home on a laptop](docs/screenshots/home-laptop.webp)

## Stack

- [Next.js 16](https://nextjs.org) App Router and React 19. Pages read data on the server; changes go through server actions.
- [Supabase](https://supabase.com): email and password sign-in, Postgres with row-level security so each person sees only their own rows, and storage for photos.
- Tailwind CSS 4 with the design tokens in `src/app/globals.css`. Fraunces for titles, dates and numbers, Geist for everything else.
- `sharp` draws the lookbook picture on the server. `zod` and `react-hook-form` validate forms. Vitest runs the tests.

## How the code is organised

```
src/app/          routes: welcome (public homepage), login, and the signed-in screens under (app)/
src/app/actions/  server actions, one file per area (clothing, outfit logs, lookbooks, laundry, auth)
src/components/   screens' components by area, plus ui/ for shared controls
src/lib/db/       every database query; the only place that talks to Supabase tables
src/lib/schemas/  zod schemas that validate a form and the data behind it
src/lib/statistics/  pure functions for suggestions, insights and wear counts
src/lib/welcome/ the homepage's sample closet and chart helpers
src/lib/dates.ts  today and yesterday in the person's time zone
src/proxy.ts      sends signed-out visitors to the /welcome homepage (from /) or /login
supabase/         migrations, seed.sql and the demo pictures
```

Statistics, laundry status and lookbook rules are plain functions over plain data, so they are tested without a database.

## Run it locally

You need Node.js 20.9 or later and Docker. Everything runs on your machine; no Supabase account is involved.

```bash
npm ci
npx supabase@2 start
npx supabase@2 status -o env | sed -n -e 's/^API_URL=/NEXT_PUBLIC_SUPABASE_URL=/p' -e 's/^ANON_KEY=/NEXT_PUBLIC_SUPABASE_ANON_KEY=/p' > .env.local
echo NEXT_PUBLIC_TIME_ZONE=UTC >> .env.local
npm run dev
```

`supabase start` applies every migration, loads `supabase/seed.sql` and uploads the demo pictures. Open <http://localhost:3000> and sign in as `demo@example.com` with the password `wardrobe-demo`.

The seed always ends yesterday, counted in UTC, which is why the time zone above is `UTC`. `npx supabase@2 db reset` restores the demo data; `npx supabase@2 stop` shuts the stack down. The pictures in `supabase/seed/` are drawings made for this project.

## Deploy

The app runs on Vercel's free plan with a free Supabase project.

1. **Create the Supabase project.** In the SQL editor, run the files in `supabase/migrations/` in numeric order: `001` to `006`, then any newer file. Each file runs once. When you pull an update that adds a migration, run only the new one.
2. **Turn off sign-ups.** In Authentication, Sign In / Providers, switch off "Allow new users to sign up", otherwise anyone who finds the URL can create an account. Add each person yourself under Authentication, Users, Add user.
3. **Import the repository on Vercel** and set three environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, from the project's API settings.
   - `NEXT_PUBLIC_TIME_ZONE`, an IANA zone such as `Asia/Singapore`. It decides what "today" means. Vercel runs in UTC, so without it a late-evening log lands on the wrong day.
4. **Read the account requests.** Signed-out visitors land on `/welcome`, which has a form that adds a row to the `account_requests` table. Read it in the Table editor and add each person under Authentication, Users. Visitors can add a row but never read one, and the database refuses more than 30 new requests in an hour. To add a bot check, create a Cloudflare Turnstile widget and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`; the form works without them.
5. **Add it to the home screen.** On an iPhone, open the site in Safari and choose Share, Add to Home Screen.

Photos are stored in three public buckets under random file names, so anyone holding a photo's link can open it. Row-level security still limits who can list, write or delete.

## Tests and checks

```bash
npx tsc --noEmit   # types
npm test           # Vitest, about five seconds
npm run build      # production build
```

The same three steps run in GitHub Actions on pushes and pull requests to `main`. The build there uses placeholder Supabase values, so the workflow needs no secrets. A Husky pre-commit hook runs `npm test`.

Tests cover the pure logic against a fixture that mirrors `supabase/seed.sql`: suggestions, insights and wear counts, laundry status, lookbook rules, date handling and the form schemas. Others drive real code without a server: the sign-in redirect in `src/proxy.ts` and the homepage's demos and request form, the item form keeping what was typed when a save cannot reach the server, the outfit form asking for a day once today is logged, and the laundry form taking you to a pickup date that comes before drop-off.

## Known limits

- Replacing a photo leaves the old file in storage.
- Home and statistics read every log in one request, and Supabase returns at most 1,000 rows by default, so the counts stop growing after about three years of daily logs.
- There is no password reset screen; the owner resets passwords in the Supabase dashboard.
