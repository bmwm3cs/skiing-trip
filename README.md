# Snowboard Trip Decider

A mobile-first site for choosing a mid-January snowboard trip from Muscat. It compares Almaty (Shymbulak), Gudauri, Rosa Khutor and Shahdag. Friends join from one link, rate each place, and the result stays hidden until everyone has submitted.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000, create a trip, and share the code. Without Supabase, ratings are stored in `.data/store.json` on the machine running the server. That is fine for a rehearsal on your laptop. It is not fine on Vercel: the disk there is temporary, and votes will disappear. Connect Supabase before you send the link to anyone.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. In Project Settings → API, copy the project URL and the `service_role` key. Do not use the anon key, and do not put the service role key in any `NEXT_PUBLIC_` variable. The browser never talks to Supabase directly.
4. Create `.env.local`:

```bash
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Restart `npm run dev`. New trips are stored in Supabase. Row level security is enabled with no public policies, so the anon key cannot read the tables. Only the server, using the service role, can.

## Deploy on Vercel

1. Push the project to GitHub (or use the Vercel CLI).
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add the same two environment variables: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy.

The site can be installed on a phone from the browser: Add to Home Screen. Trip pages are marked `noindex`.

## How the decision works

Each person scores every destination from 1 to 10 on ten questions. Heavier questions (snowboarding for the group, and the total cost) count more. A personal score is that weighted average, scaled to 100. The group score is the average of the personal scores.

Nobody sees anyone else's numbers until every expected person has submitted, or the organizer ends voting early. People who have not submitted are left out of an early result.

If two places tie, the winner is the one with the higher lowest score (the option nobody disliked as much), then the one more people ranked first, then the lower estimated week cost.

## Tests

```bash
npm test
```

## Photos

Photos are from Wikimedia Commons and are stored in `public/images`. The credit and license are shown on each picture. Figures in the app are planning numbers for a mid-January trip: published prices are marked, and anything that could not be confirmed is marked as an estimate or unconfirmed.
