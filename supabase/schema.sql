create extension if not exists "pgcrypto";

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('manager', 'employee')),
  title text not null default 'Team Member',
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  reviewer_id uuid not null references public.employees(id) on delete restrict,
  month date not null,
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null,
  ai_assisted boolean not null default false,
  created_at timestamptz not null default now(),
  constraint reviews_employee_month_unique unique (employee_id, month)
);

create index if not exists reviews_employee_month_idx
  on public.reviews (employee_id, month desc);

create index if not exists reviews_month_idx
  on public.reviews (month desc);

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.employees to service_role;
grant select, insert, update, delete on table public.reviews to service_role;
