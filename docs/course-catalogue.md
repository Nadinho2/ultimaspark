# Course catalogue migration

The public homepage and `/courses` read each course from `UltimaSparkAcademyCourse.data` (the same JSON shape as `data/courses.json`). Extra columns and the coaches table are optional until you run the migration below. If the columns are missing, the site keeps using the JSON and does not crash.

## 1. Run the SQL

In Supabase → **SQL Editor**, paste and run:

`supabase/migrations/20261208120000_course_marketing_and_coaches.sql`

That file:

- creates `UltimaSparkAcademyCoach`
- adds catalogue columns on `UltimaSparkAcademyCourse` (summary, category, level, duration, format, schedule, prices, cover, featured, display order, published, coach, FAQ, audience, outcomes)
- inserts Nadinho and Chibz Chibueze with empty bios
- grants access to `service_role` only, matching the existing course table

## 2. Seed

From the project root, with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`:

```bash
npm run seed:courses
```

This writes `data/courses.json` into the `data` column, copies the new fields into the columns when they exist, and upserts `data/coaches.json`.

If you run the seed before the migration, course JSON still updates and the script prints a warning instead of failing. Run the SQL, then seed again.

## 3. Add a course later

You do not need a code change.

1. Admin → **Subscription videos** → **Create new course** (title, description, weeks).
2. Open the course and fill **Public catalogue** (summary, level, coach, prices, featured, published). Save public page.
3. Admin → **Coaches** if the coach is not in the list yet. Photo is a URL. There is no storage bucket in this repo.
4. Mark **Featured** to show the course on the homepage (up to 6). Leave it off and it still appears on `/courses`.

## What the two seeded courses contain

- **Vibe Coding** (`vibe-coding`): coach Nadinho, group ₦50,000, one-on-one ₦350,000, featured.
- **n8n Automation** (`n8n`): coach Chibz Chibueze, prices left empty, featured.
- **AI Automation** stays in the catalogue, not featured, with no coach and no price until you set them.

Bios and coach photos are empty on purpose. The site shows a placeholder until you fill them in.
