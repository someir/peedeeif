create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  github_user_id text,
  display_name text,
  avatar_url text,
  email text
);

create table public.saved_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  size_bytes bigint not null,
  checksum text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.document_versions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  document_id uuid not null references public.saved_documents (id) on delete cascade,
  repo_name text not null,
  branch text not null,
  file_path text not null,
  commit_id text not null,
  commit_message text not null,
  size_bytes bigint not null,
  created_at timestamptz not null default now()
);

create table public.history_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  action text not null,
  input_names text[] not null default '{}',
  document_id uuid references public.saved_documents (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.connected_repositories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  repo_name text not null,
  created_at timestamptz not null default now()
);

create table public.github_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  installation_id text not null,
  encrypted_token bytea not null,
  created_at timestamptz not null default now()
);

create table public.temp_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saved_documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.history_entries enable row level security;
alter table public.connected_repositories enable row level security;
alter table public.github_tokens enable row level security;
alter table public.temp_files enable row level security;

create policy profiles_select_own on public.profiles for select using (auth.uid() = id);
create policy profiles_insert_own on public.profiles for insert with check (auth.uid() = id);
create policy profiles_update_own on public.profiles for update using (auth.uid() = id);
create policy profiles_delete_own on public.profiles for delete using (auth.uid() = id);

create policy documents_select_own on public.saved_documents for select using (auth.uid() = user_id);
create policy documents_insert_own on public.saved_documents for insert with check (auth.uid() = user_id);
create policy documents_update_own on public.saved_documents for update using (auth.uid() = user_id);
create policy documents_delete_own on public.saved_documents for delete using (auth.uid() = user_id);

create policy versions_select_own on public.document_versions for select using (auth.uid() = user_id);
create policy versions_insert_own on public.document_versions for insert with check (auth.uid() = user_id);
create policy versions_delete_own on public.document_versions for delete using (auth.uid() = user_id);

create policy history_select_own on public.history_entries for select using (auth.uid() = user_id);
create policy history_insert_own on public.history_entries for insert with check (auth.uid() = user_id);
create policy history_delete_own on public.history_entries for delete using (auth.uid() = user_id);

create policy repos_select_own on public.connected_repositories for select using (auth.uid() = user_id);
create policy repos_insert_own on public.connected_repositories for insert with check (auth.uid() = user_id);
create policy repos_delete_own on public.connected_repositories for delete using (auth.uid() = user_id);

create policy tokens_service_role on public.github_tokens for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy temp_select_own on public.temp_files for select using (auth.uid() = user_id);
create policy temp_insert_own on public.temp_files for insert with check (auth.uid() = user_id);
create policy temp_delete_own on public.temp_files for delete using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy storage_documents_select_own on storage.objects for select
  using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
create policy storage_documents_insert_own on storage.objects for insert
  with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
create policy storage_documents_delete_own on storage.objects for delete
  using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

create or replace function public.cleanup_temp_files()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.temp_files where created_at < now() - interval '24 hours';
$$;
