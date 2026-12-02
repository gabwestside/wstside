-- Monthly budget (50/30/20) for WstSide
-- Run this in the Supabase SQL editor (or with `supabase db push`).

create table if not exists public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  block text not null check (block in ('essential', 'non_essential', 'investment', 'income')),
  monthly_budget numeric(12, 2) not null default 0 check (monthly_budget >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id uuid not null references public.budget_categories(id) on delete restrict,
  amount numeric(12, 2) not null check (amount > 0),
  entry_date date not null default current_date,
  payment_method text not null default 'debit'
    check (payment_method in ('debit', 'credit_card', 'food_voucher', 'gas_voucher', 'cash')),
  description text,
  created_at timestamptz not null default now()
);

create index if not exists finance_entries_user_date_idx
  on public.finance_entries (user_id, entry_date desc);

create index if not exists budget_categories_user_idx
  on public.budget_categories (user_id, block, sort_order);

alter table public.budget_categories enable row level security;
alter table public.finance_entries enable row level security;

drop policy if exists "budget_categories_owner" on public.budget_categories;
create policy "budget_categories_owner" on public.budget_categories
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "finance_entries_owner" on public.finance_entries;
create policy "finance_entries_owner" on public.finance_entries
  for all
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.budget_categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );
