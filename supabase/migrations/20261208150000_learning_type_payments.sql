-- Group and one-on-one checkout switches, plus the learning type stored on a payment.
-- Safe to run more than once. If the payments table is not there yet, run
-- 20261208140000_self_paced_payments.sql first. Course columns are added on their own
-- so an older database still keeps working when this file has not been applied.

alter table public."UltimaSparkAcademyCourse"
  add column if not exists group_enabled boolean not null default false,
  add column if not exists one_on_one_enabled boolean not null default false;

do $$
begin
  if to_regclass('public.payments') is null then
    raise notice 'payments table is missing. Run 20261208140000_self_paced_payments.sql first.';
    return;
  end if;

  alter table public.payments add column if not exists learning_type text not null default 'self_paced';
  alter table public.payments add column if not exists preferred_cohort text;

  if not exists (
    select 1 from pg_constraint where conname = 'payments_learning_type_check'
  ) then
    alter table public.payments
      add constraint payments_learning_type_check
      check (learning_type in ('self_paced', 'cohort', 'one_on_one'));
  end if;
end $$;
