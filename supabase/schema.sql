-- Haripriya Engineering Works: database, access policies, gallery storage
-- Run this entire script in Supabase SQL Editor, then create an Auth user and
-- add their UUID to public.admin_users as documented in README.md.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Haripriya Admin',
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER is intentional: checking a fixed allow-list must not depend
-- on a public policy which recursively looks up that same table.
create or replace function public.is_haripriya_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists(select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_haripriya_admin() from public;
grant execute on function public.is_haripriya_admin() to anon, authenticated;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 120),
  category text not null default 'Industrial' check (char_length(category) <= 80),
  location text not null default '' check (char_length(location) <= 120),
  area text not null default '' check (char_length(area) <= 80),
  completion_year text not null default '' check (char_length(completion_year) <= 20),
  summary text not null default '' check (char_length(summary) <= 400),
  description text not null default '' check (char_length(description) <= 10000),
  cover_image_url text,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  image_url text not null,
  storage_path text not null unique,
  alt_text text not null default '' check (char_length(alt_text) <= 200),
  category text not null default 'Projects' check (char_length(category) <= 80),
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 100),
  company_name text not null default '' check (char_length(company_name) <= 100),
  rating integer not null check (rating between 1 and 5),
  review_text text not null check (char_length(trim(review_text)) between 15 and 1200),
  consent boolean not null default false check (consent = true),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.project_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  company_name text not null default '' check (char_length(company_name) <= 120),
  email text not null check (char_length(email) between 5 and 250),
  phone text not null default '' check (char_length(phone) <= 40),
  project_type text not null default '' check (char_length(project_type) <= 100),
  project_location text not null default '' check (char_length(project_location) <= 150),
  message text not null default '' check (char_length(message) <= 3000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- Update timestamp for projects. Re-run safe and idempotent.
create or replace function public.touch_haripriya_project()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists projects_update_timestamp on public.projects;
create trigger projects_update_timestamp before update on public.projects
for each row execute function public.touch_haripriya_project();

create index if not exists projects_public_order on public.projects (is_published, display_order, created_at desc);
create index if not exists gallery_public_order on public.gallery_images (is_published, display_order, created_at desc);
create index if not exists reviews_status_order on public.customer_reviews (status, created_at desc);
create index if not exists inquiries_created on public.project_enquiries (created_at desc);

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.gallery_images enable row level security;
alter table public.customer_reviews enable row level security;
alter table public.project_enquiries enable row level security;

-- Admin row lookup, not self-service registration.
drop policy if exists admin_view_self on public.admin_users;
create policy admin_view_self on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

-- Visitors read published work only; allow-listed staff manage all records.
drop policy if exists projects_public_select on public.projects;
create policy projects_public_select on public.projects for select to anon, authenticated
using (is_published or (select public.is_haripriya_admin()));
drop policy if exists projects_admin_insert on public.projects;
create policy projects_admin_insert on public.projects for insert to authenticated
with check ((select public.is_haripriya_admin()));
drop policy if exists projects_admin_update on public.projects;
create policy projects_admin_update on public.projects for update to authenticated
using ((select public.is_haripriya_admin())) with check ((select public.is_haripriya_admin()));
drop policy if exists projects_admin_delete on public.projects;
create policy projects_admin_delete on public.projects for delete to authenticated
using ((select public.is_haripriya_admin()));

-- Gallery images for published projects, or unassigned photographs. Public access
-- to storage URLs is not sufficient to publish them: only records exposed by RLS are listed.
drop policy if exists gallery_public_select on public.gallery_images;
create policy gallery_public_select on public.gallery_images for select to anon, authenticated
using ( (is_published and (project_id is null or exists (
  select 1 from public.projects p where p.id = gallery_images.project_id and p.is_published
))) or (select public.is_haripriya_admin()) );
drop policy if exists gallery_admin_insert on public.gallery_images;
create policy gallery_admin_insert on public.gallery_images for insert to authenticated
with check ((select public.is_haripriya_admin()));
drop policy if exists gallery_admin_update on public.gallery_images;
create policy gallery_admin_update on public.gallery_images for update to authenticated
using ((select public.is_haripriya_admin())) with check ((select public.is_haripriya_admin()));
drop policy if exists gallery_admin_delete on public.gallery_images;
create policy gallery_admin_delete on public.gallery_images for delete to authenticated
using ((select public.is_haripriya_admin()));

-- Public review submissions are ALWAYS pending and cannot be featured. Admin approval is required.
drop policy if exists reviews_public_select on public.customer_reviews;
create policy reviews_public_select on public.customer_reviews for select to anon, authenticated
using (status = 'approved' or (select public.is_haripriya_admin()));
drop policy if exists reviews_visitor_submit on public.customer_reviews;
create policy reviews_visitor_submit on public.customer_reviews for insert to anon, authenticated
with check (status = 'pending' and is_featured = false and consent = true);
drop policy if exists reviews_admin_update on public.customer_reviews;
create policy reviews_admin_update on public.customer_reviews for update to authenticated
using ((select public.is_haripriya_admin())) with check ((select public.is_haripriya_admin()));
drop policy if exists reviews_admin_delete on public.customer_reviews;
create policy reviews_admin_delete on public.customer_reviews for delete to authenticated
using ((select public.is_haripriya_admin()));

-- Visitor enquiries are write-only to the public; only admin can read/act.
drop policy if exists enquiries_visitor_submit on public.project_enquiries;
create policy enquiries_visitor_submit on public.project_enquiries for insert to anon, authenticated
with check (handled = false);
drop policy if exists enquiries_admin_select on public.project_enquiries;
create policy enquiries_admin_select on public.project_enquiries for select to authenticated
using ((select public.is_haripriya_admin()));
drop policy if exists enquiries_admin_update on public.project_enquiries;
create policy enquiries_admin_update on public.project_enquiries for update to authenticated
using ((select public.is_haripriya_admin())) with check ((select public.is_haripriya_admin()));
drop policy if exists enquiries_admin_delete on public.project_enquiries;
create policy enquiries_admin_delete on public.project_enquiries for delete to authenticated
using ((select public.is_haripriya_admin()));

-- Storage: bucket is public to permit image URLs to be served without login.
-- Only allow-listed admins have object creation/modification/deletion rights.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('haripriya-gallery','haripriya-gallery',true,10485760,
        array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=true, file_size_limit=10485760,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists hp_images_admin_insert on storage.objects;
create policy hp_images_admin_insert on storage.objects for insert to authenticated
with check (bucket_id = 'haripriya-gallery' and (select public.is_haripriya_admin()));
drop policy if exists hp_images_admin_update on storage.objects;
create policy hp_images_admin_update on storage.objects for update to authenticated
using (bucket_id = 'haripriya-gallery' and (select public.is_haripriya_admin()))
with check (bucket_id = 'haripriya-gallery' and (select public.is_haripriya_admin()));
drop policy if exists hp_images_admin_delete on storage.objects;
create policy hp_images_admin_delete on storage.objects for delete to authenticated
using (bucket_id = 'haripriya-gallery' and (select public.is_haripriya_admin()));

-- The anon key is public. Never put the Supabase service_role/secret key in the site.

-- Explicit API grants; RLS policies continue to restrict each operation.
grant select on public.admin_users to authenticated;
grant select on public.projects, public.gallery_images, public.customer_reviews to anon,authenticated;
grant insert on public.customer_reviews, public.project_enquiries to anon,authenticated;
grant select,insert,update,delete on public.projects,public.gallery_images,public.customer_reviews,public.project_enquiries to authenticated;