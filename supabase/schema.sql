-- RK Media Works — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor when connecting production DB.

create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id text primary key,
  slug text unique not null,
  drive_folder_name text unique not null,
  display_name text not null,
  short_description text not null default '',
  cover_image text not null default '',
  sort_order int not null default 0,
  is_featured boolean not null default false,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  slug text unique not null,
  title text not null,
  category_slug text not null references public.categories(slug) on update cascade,
  drive_file_id text unique,
  drive_folder_name text not null,
  status text not null default 'pending_approval' check (status in ('published', 'draft', 'pending_approval')),
  featured boolean not null default false,
  is_best_of_works boolean not null default false,
  aspect_ratio text not null default '16:9',
  format_label text not null default '16:9 Video',
  duration_label text,
  poster_url text not null default '',
  video_url text,
  preview_video_url text,
  description text not null default '',
  tags text[] not null default '{}',
  sort_order int not null default 0,
  source_label text not null default 'drive_synced' check (source_label in ('drive_synced', 'studio_placeholder')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pricing_packages (
  id text primary key,
  region text not null check (region in ('india', 'global')),
  name text not null,
  subtitle text not null default '',
  price_amount numeric(12, 2) not null,
  currency text not null check (currency in ('INR', 'USD')),
  billing_label text not null default 'per project',
  deliverables text[] not null default '{}',
  revisions text not null default '',
  turnaround text not null default '',
  is_popular boolean not null default false,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  country text not null,
  region text not null check (region in ('india', 'global')),
  project_type text not null,
  budget text not null,
  deadline text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'booked', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.drive_sync_logs (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('info', 'warn', 'error')),
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.drive_sync_state (
  id int primary key default 1 check (id = 1),
  root_folder_id text not null,
  last_page_token text,
  webhook_channel_id text,
  webhook_resource_id text,
  webhook_expires_at timestamptz,
  last_sync_at timestamptz,
  last_status text not null default 'idle',
  last_error text,
  updated_at timestamptz not null default now()
);

-- Row Level Security: public can only read published portfolio & pricing, submit enquiries.
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.pricing_packages enable row level security;
alter table public.enquiries enable row level security;
alter table public.drive_sync_logs enable row level security;
alter table public.drive_sync_state enable row level security;

create policy "Public read visible categories"
  on public.categories for select using (not is_hidden);

create policy "Public read published projects"
  on public.projects for select using (status = 'published');

create policy "Public read pricing"
  on public.pricing_packages for select using (true);

create policy "Public submit enquiry"
  on public.enquiries for insert with check (true);
