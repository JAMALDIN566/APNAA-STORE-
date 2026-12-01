-- APNAA STORE — Supabase Database Schema, Admin Auth & RLS Permissions
-- Paste and run this entire script in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- Ensure schema usage for Supabase API roles
grant usage on schema public to anon, authenticated;

-- 1. Admin Users Allowlist (Managed via SQL Editor or authenticated admins)
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Seed authorized store admin email(s). Add or replace emails here as needed:
insert into public.admin_users (email)
values
  ('dinjamal00987@gmail.com'),
  ('apnaastore.support@gmail.com')
on conflict (email) do nothing;

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, public;
grant select on table public.admin_users to authenticated;

drop policy if exists "Admins can view their own admin record" on public.admin_users;
create policy "Admins can view their own admin record"
  on public.admin_users for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Server-side Admin verification helper used by RLS policies and client login check
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- 2. Products Table
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  category text not null,
  category_label text not null,
  price_pkr integer not null check (price_pkr >= 0),
  original_price_pkr integer check (original_price_pkr is null or original_price_pkr >= 0),
  badge text check (badge is null or badge in ('BESTSELLER', 'NEW', 'LIMITED')),
  is_best_seller boolean not null default false,
  is_new_arrival boolean not null default false,
  release_order integer not null default 1,
  rating numeric(2,1) not null default 4.8,
  review_count integer not null default 0,
  short_description text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  media jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Orders Table (Saves both Buy Now & WhatsApp COD Orders + Product Summaries)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  order_channel text not null check (order_channel in ('buy-now', 'whatsapp')),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled')),
  customer_name text not null,
  customer_phone text not null,
  customer_city text not null,
  customer_address text not null,
  customer_notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal_pkr integer not null check (subtotal_pkr >= 0),
  delivery_fee_pkr integer not null check (delivery_fee_pkr >= 0),
  total_pkr integer not null check (total_pkr >= 0),
  whatsapp_url text not null default '',
  created_at timestamptz not null default now()
);

-- Least-privilege table & sequence grants:
-- Public storefront (anon) can ONLY read products and insert new orders.
-- Authenticated Admins can manage products and read/update/delete orders.
revoke all on table public.products from anon, public;
revoke all on table public.orders from anon, public;

grant select on table public.products to anon;
grant select, insert, update, delete on table public.products to authenticated;

grant insert on table public.orders to anon;
grant select, insert, update, delete on table public.orders to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

-- 4. Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Products policies
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Anon can manage products in studio preview" on public.products;
drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- Orders policies
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (
    subtotal_pkr >= 0
    and delivery_fee_pkr >= 0
    and total_pkr >= 0
  );

drop policy if exists "Public can read and update orders in studio preview" on public.orders;
drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Public can update orders in studio preview" on public.orders;
drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can delete orders in studio preview" on public.orders;
drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin());
