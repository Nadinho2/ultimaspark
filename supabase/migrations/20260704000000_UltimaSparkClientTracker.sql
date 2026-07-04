-- Client Log and Income Tracker for UltimaSpark Admin Dashboard
-- No existing tables modified

-- Enable extensions if needed
create extension if not exists "uuid-ossp";

-- Create enums with existence checks
DO $$ BEGIN
  CREATE TYPE client_acquisition_source AS ENUM ('referral', 'cold_outreach', 'sparkleads', 'social', 'inbound');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE client_status AS ENUM ('active', 'completed', 'paused', 'churned');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE job_payment_status AS ENUM ('paid', 'part_paid', 'pending');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE job_payment_type AS ENUM ('full', 'deposit', 'balance', 'retainer');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE income_status AS ENUM ('received', 'pending', 'overdue');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('bank_transfer', 'paystack', 'cash');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE expense_category AS ENUM ('tools', 'hosting', 'api_costs', 'connectivity', 'utilities', 'freelancer_pay', 'marketing', 'misc');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE currency_type AS ENUM ('NGN', 'USD');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Table 1: clients
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  business_type text,
  country text,
  whatsapp text,
  email text,
  acquisition_source client_acquisition_source,
  status client_status default 'active',
  notes text,
  created_at timestamptz default now()
);

comment on table public.clients is 'Client log for UltimaSpark services';

create index if not exists clients_status_idx on public.clients (status);
create index if not exists clients_created_at_idx on public.clients (created_at desc);

-- Table 2: jobs
create table if not exists public.jobs (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  description text,
  stack_used text,
  start_date date,
  end_date date,
  amount numeric default 0,
  currency currency_type default 'NGN',
  payment_status job_payment_status default 'pending',
  payment_type job_payment_type,
  created_at timestamptz default now()
);

comment on table public.jobs is 'Jobs/projects for clients';

create index if not exists jobs_client_id_idx on public.jobs (client_id);
create index if not exists jobs_payment_status_idx on public.jobs (payment_status);
create index if not exists jobs_created_at_idx on public.jobs (created_at desc);

-- Table 3: income_entries
create table if not exists public.income_entries (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid references public.clients(id),
  job_id uuid references public.jobs(id),
  date_received date not null,
  amount numeric not null,
  currency currency_type default 'NGN',
  payment_method payment_method,
  payment_type job_payment_type,
  status income_status default 'pending',
  notes text,
  created_at timestamptz default now()
);

comment on table public.income_entries is 'Income/payment entries from clients';

create index if not exists income_entries_client_id_idx on public.income_entries (client_id);
create index if not exists income_entries_job_id_idx on public.income_entries (job_id);
create index if not exists income_entries_date_received_idx on public.income_entries (date_received desc);
create index if not exists income_entries_status_idx on public.income_entries (status);

-- Table 4: expense_entries
create table if not exists public.expense_entries (
  id uuid primary key default uuid_generate_v4(),
  date date not null,
  category expense_category not null,
  amount numeric not null,
  description text,
  created_at timestamptz default now()
);

comment on table public.expense_entries is 'Expense entries for business costs';

create index if not exists expense_entries_date_idx on public.expense_entries (date desc);
create index if not exists expense_entries_category_idx on public.expense_entries (category);

-- Table 5: invoices
create table if not exists public.invoices (
  id uuid primary key default uuid_generate_v4(),
  invoice_number text unique not null,
  client_id uuid not null references public.clients(id),
  job_id uuid references public.jobs(id),
  issue_date date,
  due_date date,
  line_items jsonb default '[]'::jsonb,
  total_amount numeric default 0,
  currency currency_type default 'NGN',
  status invoice_status default 'draft',
  bank_details text,
  created_at timestamptz default now()
);

comment on table public.invoices is 'Invoices for client jobs';

create index if not exists invoices_client_id_idx on public.invoices (client_id);
create index if not exists invoices_job_id_idx on public.invoices (job_id);
create index if not exists invoices_invoice_number_idx on public.invoices (invoice_number);
create index if not exists invoices_status_idx on public.invoices (status);

-- Add bank_details column to invoices if it doesn't exist
DO $$ BEGIN
  ALTER TABLE public.invoices ADD COLUMN bank_details text;
EXCEPTION
  WHEN duplicate_column THEN null;
END $$;

-- Enable RLS on all tables
alter table public.clients enable row level security;
alter table public.jobs enable row level security;
alter table public.income_entries enable row level security;
alter table public.expense_entries enable row level security;
alter table public.invoices enable row level security;

-- Create RLS policies if they don't exist
DO $$ BEGIN
  CREATE POLICY "authenticated_all_clients"
    ON public.clients
    AS permissive
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "authenticated_all_jobs"
    ON public.jobs
    AS permissive
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "authenticated_all_income_entries"
    ON public.income_entries
    AS permissive
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "authenticated_all_expense_entries"
    ON public.expense_entries
    AS permissive
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "authenticated_all_invoices"
    ON public.invoices
    AS permissive
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Grant privileges
grant usage on schema public to postgres, service_role, authenticated;

grant select, insert, update, delete on table public.clients to postgres, service_role, authenticated;
grant select, insert, update, delete on table public.jobs to postgres, service_role, authenticated;
grant select, insert, update, delete on table public.income_entries to postgres, service_role, authenticated;
grant select, insert, update, delete on table public.expense_entries to postgres, service_role, authenticated;
grant select, insert, update, delete on table public.invoices to postgres, service_role, authenticated;

-- Allow usage of uuid_generate_v4() for authenticated and service_role
grant execute on function uuid_generate_v4() to authenticated, service_role;
