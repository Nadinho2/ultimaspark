/**
 * One-time (or repeat) seed: push data/courses.json → Supabase UltimaSparkAcademyCourse.
 *
 * Prerequisites:
 *   1. Run the SQL migration in Supabase (supabase/migrations/...UltimaSparkAcademyCourse.sql)
 *   2. Env vars (e.g. in .env.local):
 *        NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *        SUPABASE_SERVICE_ROLE_KEY=eyJ...   (Dashboard → Project Settings → API → service_role)
 *
 * Run (Node 20+):
 *   node --env-file=.env.local scripts/seed-courses.mjs
 *
 * Or:
 *   set NEXT_PUBLIC_SUPABASE_URL=... && set SUPABASE_SERVICE_ROLE_KEY=... && node scripts/seed-courses.mjs
 */

import { createClient } from "@supabase/supabase-js";
import { readFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const TABLE = "UltimaSparkAcademyCourse";
const COACHES = "UltimaSparkAcademyCoach";
const __dirname = dirname(fileURLToPath(import.meta.url));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const jsonPath = join(__dirname, "..", "data", "courses.json");
const raw = await readFile(jsonPath, "utf8");
const courses = JSON.parse(raw);

if (!Array.isArray(courses)) {
  console.error("courses.json must be a JSON array");
  process.exit(1);
}

const now = new Date().toISOString();
let ok = 0;
for (const c of courses) {
  if (!c?.slug) {
    console.warn("Skipping row without slug", c);
    continue;
  }
  const { error } = await supabase.from(TABLE).upsert(
    { slug: c.slug, data: c, updated_at: now },
    { onConflict: "slug" },
  );
  if (error) {
    console.error(`Upsert failed for ${c.slug}:`, error.message);
    process.exit(1);
  }
  ok += 1;
}

console.log(`Seeded ${ok} course(s) into ${TABLE}.`);

const slugs = new Set(courses.map((course) => course.slug).filter(Boolean));
const { data: existingRows, error: listError } = await supabase.from(TABLE).select("slug");
if (listError) {
  console.warn(`Could not list courses to remove old rows: ${listError.message}`);
} else {
  for (const row of existingRows ?? []) {
    if (!slugs.has(row.slug)) {
      const { error: deleteError } = await supabase.from(TABLE).delete().eq("slug", row.slug);
      if (deleteError) {
        console.warn(`Could not remove ${row.slug}: ${deleteError.message}`);
      } else {
        console.log(`Removed ${row.slug}.`);
      }
    }
  }
}

let columnWarning = false;
for (const c of courses) {
  const { error } = await supabase.from(TABLE).update({
    summary: c.summary || null,
    category: c.category || null,
    level: c.level || null,
    duration: c.duration || null,
    format: c.format || null,
    schedule: c.schedule || null,
    price_group_ngn: c.priceGroupNgn ?? null,
    price_one_on_one_ngn: c.priceOneOnOneNgn ?? null,
    cover_image_url: c.coverImageUrl || null,
    featured: c.featured === true,
    display_order: typeof c.displayOrder === "number" ? c.displayOrder : 100,
    published: c.published !== false,
    coach_id: c.coachId || null,
    faq: c.faq ?? [],
    audience: c.audience || null,
    outcomes: c.outcomes ?? [],
  }).eq("slug", c.slug);
  if (error) {
    columnWarning = true;
    console.warn(`Catalogue columns not updated for ${c.slug}: ${error.message}`);
    break;
  }
}
if (columnWarning) {
  console.warn("Run supabase/migrations/20261208120000_course_marketing_and_coaches.sql, then seed again.");
}

let selfPacedWarning = false;
for (const c of courses) {
  const { error } = await supabase.from(TABLE).update({
    self_paced_enabled: c.selfPacedEnabled === true,
    price_self_paced_ngn: c.priceSelfPacedNgn ?? null,
  }).eq("slug", c.slug);
  if (error) {
    selfPacedWarning = true;
    console.warn(`Self-paced columns not updated for ${c.slug}: ${error.message}`);
    break;
  }
}
if (selfPacedWarning) {
  console.warn("Run supabase/migrations/20261208140000_self_paced_payments.sql, then seed again.");
}

let offerWarning = false;
for (const c of courses) {
  const { error } = await supabase.from(TABLE).update({
    group_enabled: c.groupEnabled === true,
    one_on_one_enabled: c.oneOnOneEnabled === true,
  }).eq("slug", c.slug);
  if (error) {
    offerWarning = true;
    console.warn(`Group and one-on-one switches not updated for ${c.slug}: ${error.message}`);
    break;
  }
}
if (offerWarning) {
  console.warn("Run supabase/migrations/20261208150000_learning_type_payments.sql, then seed again.");
}

const coachesPath = join(__dirname, "..", "data", "coaches.json");
const coaches = JSON.parse(await readFile(coachesPath, "utf8"));
for (const coach of coaches) {
  const { error } = await supabase.from(COACHES).upsert(
    {
      id: coach.id,
      name: coach.name,
      role: coach.role || null,
      bio: coach.bio || null,
      photo_url: coach.photoUrl || null,
      socials: coach.socials ?? [],
      updated_at: now,
    },
    { onConflict: "id" },
  );
  if (error) {
    console.warn(`Coach ${coach.id} not saved: ${error.message}`);
    console.warn("Run the catalogue migration, then seed again. Course JSON was still saved.");
    break;
  }
  console.log(`Seeded coach ${coach.id}.`);
}
