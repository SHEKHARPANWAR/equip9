-- ============================================================
-- Syrma SGS Equipment Management System
-- Supabase Database Schema
-- ============================================================
-- Run this ENTIRE file once in your Supabase project's
-- SQL Editor (Dashboard -> SQL Editor -> New query -> paste -> Run).
--
-- This script is safe to re-run: every statement either uses
-- "if not exists" / "on conflict do nothing", or drops a policy
-- before recreating it.
--
-- IMPORTANT: This project no longer stores its own user accounts
-- or passwords in a database table. Logins are handled entirely by
-- Supabase Authentication. Add staff accounts from:
--   Dashboard -> Authentication -> Users -> Add user
-- ============================================================


-- ------------------------------------------------------------
-- 1. EQUIPMENT TABLE
-- ------------------------------------------------------------
create table if not exists public.equipment (
  asset_number text primary key,
  serial_number text not null,
  machine_name text not null,
  calibration_due_date date not null,
  location text not null,
  equipment_owner text not null,
  department text not null,
  equipment_status text not null,
  remarks text,
  documents jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.equipment enable row level security;

-- Only signed-in users (anyone you added in Supabase Authentication)
-- may read, add, edit, or delete equipment records. Anonymous /
-- unauthenticated requests are rejected by RLS.
drop policy if exists "Allow everyone full access to equipment" on public.equipment;
drop policy if exists "Authenticated users can view equipment" on public.equipment;
drop policy if exists "Authenticated users can insert equipment" on public.equipment;
drop policy if exists "Authenticated users can update equipment" on public.equipment;
drop policy if exists "Authenticated users can delete equipment" on public.equipment;

create policy "Authenticated users can view equipment"
  on public.equipment for select
  to authenticated
  using (true);

create policy "Authenticated users can insert equipment"
  on public.equipment for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update equipment"
  on public.equipment for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete equipment"
  on public.equipment for delete
  to authenticated
  using (true);


-- ------------------------------------------------------------
-- 2. DOCUMENT STORAGE BUCKET
-- ------------------------------------------------------------
-- Public so uploaded compliance certificates can be viewed inline in
-- the app via their public URL. Only signed-in users may upload,
-- replace, or delete files — visitors without an account cannot
-- write to this bucket, they can only view links that the app gives
-- them.
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

drop policy if exists "Allow public read/write access to documents bucket objects" on storage.objects;
drop policy if exists "Public read access to documents bucket" on storage.objects;
drop policy if exists "Authenticated users can upload documents" on storage.objects;
drop policy if exists "Authenticated users can update documents" on storage.objects;
drop policy if exists "Authenticated users can delete documents" on storage.objects;

create policy "Public read access to documents bucket"
  on storage.objects for select
  using (bucket_id = 'documents');

create policy "Authenticated users can upload documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents');

create policy "Authenticated users can update documents"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'documents')
  with check (bucket_id = 'documents');

create policy "Authenticated users can delete documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documents');


-- ------------------------------------------------------------
-- 3. OPTIONAL CLEANUP — old custom "app_users" table
-- ------------------------------------------------------------
-- An earlier version of this app stored its own user accounts
-- (including plaintext passwords) in a public.app_users table.
-- That table is no longer used now that real Supabase Authentication
-- handles logins, and storing plaintext passwords in a regular table
-- is insecure.
--
-- This statement is commented out on purpose so you can review it
-- before deleting anything. Uncomment the line below ONLY after you
-- have re-created any needed accounts in
-- Authentication -> Users -> Add user, and you are sure you no
-- longer need the old data:
--
-- drop table if exists public.app_users;
