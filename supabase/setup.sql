-- XI Architecture Portfolio — Supabase setup
-- Run this whole file in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title_zh text not null default '',
  title_en text not null default '',
  category text not null check (category in ('architecture','interior','visualization','photography')),
  subtitle_zh text not null default '',
  subtitle_en text not null default '',
  year text not null default '',
  description_zh text not null default '',
  description_en text not null default '',
  cover_image text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read admin list" on public.admin_users
  for select to authenticated using (public.is_portfolio_admin());

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects" on public.projects
  for select to anon, authenticated using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects" on public.projects
  for insert to authenticated with check (public.is_portfolio_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects" on public.projects
  for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects" on public.projects
  for delete to authenticated using (public.is_portfolio_admin());

-- Public image bucket: visitors can view portfolio images; only admins can upload/edit/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-images', 'portfolio-images', true, 12582912, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 12582912,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif'];

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images" on storage.objects
  for select to public using (bucket_id = 'portfolio-images');

drop policy if exists "Admins can upload portfolio images" on storage.objects;
create policy "Admins can upload portfolio images" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can update portfolio images" on storage.objects;
create policy "Admins can update portfolio images" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio-images' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can delete portfolio images" on storage.objects;
create policy "Admins can delete portfolio images" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

-- After creating your account in Authentication > Users, add its UUID:
-- insert into public.admin_users (user_id) values ('PASTE-YOUR-AUTH-USER-UUID-HERE');


-- Editable public contact information (managed from /admin).
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  email text not null default '',
  instagram text not null default '',
  phone text not null default '',
  background_color text not null default '#f7f7f5',
  text_color text not null default '#20201e',
  accent_color text not null default '#8c8174',
  surface_color text not null default '#eaeae6',
  font_family text not null default 'DM Sans',
  heading_font_family text not null default 'DM Sans',
  heading_size numeric not null default 1,
  body_size integer not null default 13,
  updated_at timestamptz not null default now()
);

alter table public.site_settings
  add column if not exists background_color text not null default '#f7f7f5',
  add column if not exists text_color text not null default '#20201e',
  add column if not exists accent_color text not null default '#8c8174',
  add column if not exists surface_color text not null default '#eaeae6',
  add column if not exists font_family text not null default 'DM Sans',
  add column if not exists heading_font_family text not null default 'DM Sans',
  add column if not exists heading_size numeric not null default 1,
  add column if not exists body_size integer not null default 13;

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site contact settings" on public.site_settings;
create policy "Public can read site contact settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Admins can insert site contact settings" on public.site_settings;
create policy "Admins can insert site contact settings" on public.site_settings
  for insert to authenticated with check (public.is_portfolio_admin());

drop policy if exists "Admins can update site contact settings" on public.site_settings;
create policy "Admins can update site contact settings" on public.site_settings
  for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());


-- Add Photography as a supported project category for existing installations.
alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects
  add constraint projects_category_check
  check (category in ('architecture','interior','visualization','photography'));

 
-- Editable designer profile and work experience for the homepage About section.
alter table public.site_settings
  add column if not exists profile_photo text not null default '',
  add column if not exists bio_zh text not null default '',
  add column if not exists bio_en text not null default '',
  add column if not exists experience jsonb not null default '[]'::jsonb;

 
-- Editable homepage hero slideshow images.
alter table public.site_settings
  add column if not exists hero_images jsonb not null default '[]'::jsonb;


-- Designer profile: professional skills and design philosophy
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS professional_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS philosophy_zh text NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS philosophy_en text NOT NULL DEFAULT '';


-- Designer profile: software tools
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS software_tools jsonb NOT NULL DEFAULT '[]'::jsonb;
