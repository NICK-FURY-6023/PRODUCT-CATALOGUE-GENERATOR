-- Jaquar Product Catalogue: Supabase / PostgreSQL schema
-- Run this once in the Supabase SQL Editor (New query), then set the
-- SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env or the app env.

create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  official_slug text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.warranties (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  product_line text not null default '',
  duration_years numeric(10, 2) not null default 0,
  duration_text text not null default '',
  description text not null default '',
  source_url text not null default '',
  status text not null default 'unverified'
    check (status in ('verified', 'unverified', 'unavailable')),
  conditions jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists warranties_category_idx on public.warranties (category);
create index if not exists warranties_active_idx on public.warranties (active);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  product_code text not null unique,
  entered_code text,
  name text not null,
  range text not null default '',
  description text not null default '',
  mrp numeric(12, 2) not null default 0,
  mrp_currency text not null default 'INR',
  finish text not null default '',
  category_id uuid references public.product_categories (id) on delete set null,
  product_type text not null default '',
  material text not null default '',
  dimensions text not null default '',
  compatibility text not null default '',
  working_pressure text not null default '',
  water_temperature text not null default '',
  flow_type text not null default '',
  flow_rate text not null default '',
  flow_rates jsonb not null default '[]'::jsonb,
  special_technology text not null default '',
  cleaning_system text not null default '',
  installation_requirement text not null default '',
  unverified_fields jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  warranty_id uuid references public.warranties (id) on delete set null,
  warranty_category text not null default '',
  warranty_product text not null default '',
  warranty_duration_years numeric(10, 2) not null default 0,
  warranty_duration_text text not null default '',
  warranty_status text not null default 'unverified'
    check (warranty_status in ('verified', 'unverified', 'unavailable')),
  status text not null default 'draft'
    check (status in ('draft', 'verified', 'partially_verified', 'unverified')),
  verification_note text not null default '',
  source_urls jsonb not null default '[]'::jsonb,
  official_snapshot jsonb,
  inclusive_of_taxes boolean not null default true,
  verification_timestamp timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_updated_at_idx on public.products (updated_at desc);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_warranty_idx on public.products (warranty_id);

create table if not exists public.verification_records (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  field text not null,
  status text not null check (status in ('verified', 'unverified', 'unavailable')),
  source_url text not null default '',
  source_label text not null default '',
  value text not null default '',
  verified_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, field)
);

create index if not exists verification_records_product_idx on public.verification_records (product_id);

create table if not exists public.posters (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  product_code text not null,
  product_name text not null default '',
  range text not null default '',
  format text not null check (format in ('pdf', 'png')),
  config jsonb not null default '{}'::jsonb,
  logo_url text not null default '',
  dealer_name text not null default '',
  customer_care_number text not null default '1800-120-332222',
  verification_status text not null default 'unverified',
  file_url text not null default '',
  file_name text not null default '',
  status text not null default 'generated',
  error text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posters_product_idx on public.posters (product_id);
create index if not exists posters_created_idx on public.posters (created_at desc);

create table if not exists public.application_settings (
  key text primary key,
  dealer_logo jsonb not null
    default '{"filename":"","url":"","uploadedAt":null}'::jsonb,
  dealer_name text not null default '',
  customer_care_number text not null default '1800-120-332222',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists product_categories_set_updated_at on public.product_categories;
create trigger product_categories_set_updated_at
before update on public.product_categories
for each row execute function public.set_updated_at();

drop trigger if exists warranties_set_updated_at on public.warranties;
create trigger warranties_set_updated_at
before update on public.warranties
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists verification_records_set_updated_at on public.verification_records;
create trigger verification_records_set_updated_at
before update on public.verification_records
for each row execute function public.set_updated_at();

drop trigger if exists posters_set_updated_at on public.posters;
create trigger posters_set_updated_at
before update on public.posters
for each row execute function public.set_updated_at();

drop trigger if exists application_settings_set_updated_at on public.application_settings;
create trigger application_settings_set_updated_at
before update on public.application_settings
for each row execute function public.set_updated_at();

-- Row Level Security stays on with no policies: the server uses the service
-- role key, which bypasses RLS. Do not add permissive public policies for the
-- service role key to be used from the browser.
alter table public.product_categories enable row level security;
alter table public.warranties enable row level security;
alter table public.products enable row level security;
alter table public.verification_records enable row level security;
alter table public.posters enable row level security;
alter table public.application_settings enable row level security;