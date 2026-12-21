# Trip Decider

A mobile-first site for planning a January trip from Muscat. Part 1 is decided: snowboarding in Almaty. Part 2 is the open vote: stay in Almaty, or go somewhere else before flying home. The seven options are staying in Almaty, Cambodia, Laos, China (Chongqing and Zhangjiajie), the Philippines, Koh Samui, and Phuket.

Each place has photos of the scenery, things to do and the kind of room we'd book, plus the flight price and route. Other places are Almaty → there → Muscat. Staying in Almaty is only the flight home. Friends join from one link and tap one face per place. The result stays hidden until everyone has voted.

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

For each place, everyone picks one of three faces: 😍 Love it (2 points), 🙂 Could work (1 point) or 🙅 Not for me (0 points). The place with the most points wins.

Nobody sees anyone else's votes until every expected person has voted on all seven choices, or the organizer ends voting early. People who have not finished are left out of an early result.

If two places tie, the winner is the one fewer people said "Not for me" to, then the one more people loved, then the cheaper flights.

If your Supabase project was set up before part 2, run the last `alter table` line of `supabase/schema.sql` once. It adds the column that lets the organizer end voting early.

## Tests

```bash
npm test
```

## Photos

Photos are from Wikimedia Commons and are stored in `public/images`. The credit and license are shown on each picture. Room photos show the style of place we'd book, not a booked hotel. Flight prices are return totals per person in OMR, and do not include domestic transfers (Siem Reap, El Nido, Zhangjiajie).
