-- Public catalogue fields for courses, plus a coaches table.
-- Curriculum (weeks, videos) stays in the existing data jsonb column.
-- Safe to run more than once.

create table if not exists public."UltimaSparkAcademyCoach" (
  id text primary key,
  name text not null,
  role text,
  bio text,
  photo_url text,
  socials jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public."UltimaSparkAcademyCoach" is 'Coaches shown on UltimaSpark Academy course pages';

alter table public."UltimaSparkAcademyCoach" enable row level security;

grant usage on schema public to postgres, service_role;
grant select, insert, update, delete on table public."UltimaSparkAcademyCoach" to postgres, service_role;

drop policy if exists "UltimaSparkAcademyCoach_service_role_all" on public."UltimaSparkAcademyCoach";
create policy "UltimaSparkAcademyCoach_service_role_all"
  on public."UltimaSparkAcademyCoach"
  as permissive
  for all
  to service_role
  using (true)
  with check (true);

alter table public."UltimaSparkAcademyCourse"
  add column if not exists summary text,
  add column if not exists category text,
  add column if not exists level text,
  add column if not exists duration text,
  add column if not exists format text,
  add column if not exists schedule text,
  add column if not exists price_group_ngn integer,
  add column if not exists price_one_on_one_ngn integer,
  add column if not exists cover_image_url text,
  add column if not exists featured boolean not null default false,
  add column if not exists display_order integer not null default 100,
  add column if not exists published boolean not null default true,
  add column if not exists coach_id text references public."UltimaSparkAcademyCoach" (id) on delete set null,
  add column if not exists faq jsonb not null default '[]'::jsonb,
  add column if not exists audience text,
  add column if not exists outcomes jsonb not null default '[]'::jsonb;

insert into public."UltimaSparkAcademyCoach" (id, name, role, bio, photo_url, socials)
values
  (
    'nadinho',
    'Nadinho',
    'Vibe coding tutor',
    null,
    null,
    '[
      {"label":"Facebook","href":"https://www.facebook.com/ultmaspark"},
      {"label":"Instagram","href":"https://www.instagram.com/ultmaspark"},
      {"label":"TikTok","href":"https://www.tiktok.com/@nadinhonnamdi"},
      {"label":"X","href":"https://x.com/Nadinhocrypto"}
    ]'::jsonb
  ),
  (
    'chibz',
    'Chibz Chibueze',
    'n8n Automation coach',
    null,
    null,
    '[]'::jsonb
  )
on conflict (id) do nothing;
