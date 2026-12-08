-- Self-paced Bachs payments, plus the course fields that turn checkout on.
-- Safe to run more than once. Service role only, same as the course table.

alter table public."UltimaSparkAcademyCourse"
  add column if not exists self_paced_enabled boolean not null default false,
  add column if not exists price_self_paced_ngn numeric;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  provider text not null default 'bachs',
  checkout_id text,
  clerk_user_id text not null,
  email text,
  course_slug text not null,
  amount_ngn numeric not null,
  currency text not null default 'NGN',
  learning_type text not null default 'self_paced' check (learning_type in ('self_paced', 'cohort', 'one_on_one')),
  preferred_cohort text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired')),
  raw_event jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

comment on table public.payments is 'Self-paced course checkouts. Written only by the server with the service role.';

create index if not exists payments_status_created_idx on public.payments (status, created_at desc);
create index if not exists payments_user_course_idx on public.payments (clerk_user_id, course_slug, created_at desc);

alter table public.payments enable row level security;

grant usage on schema public to postgres, service_role;
grant select, insert, update, delete on table public.payments to postgres, service_role;

drop policy if exists payments_service_role_all on public.payments;
create policy payments_service_role_all
  on public.payments
  as permissive
  for all
  to service_role
  using (true)
  with check (true);
