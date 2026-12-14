-- Admin-edited Batipro project reference.
-- Drafts in the GitHub repository are initial defaults only. Once a chapter is saved
-- here, this version is the live source of truth for the admin interface and office AI.
create table if not exists public.project_reference_documents (
  chapter_id text primary key check (chapter_id in ('intro','vision','modules','protocol','gaps','ai','visual')),
  content text not null check (length(btrim(content)) > 0 and length(content) <= 120000),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
create table if not exists public.project_reference_document_history (
  id bigint generated always as identity primary key,
  chapter_id text not null,
  version integer not null,
  content text not null,
  updated_at timestamptz not null,
  updated_by uuid,
  unique (chapter_id, version)
);
create index if not exists project_reference_history_chapter_idx
  on public.project_reference_document_history (chapter_id, version desc);

alter table public.project_reference_documents enable row level security;
alter table public.project_reference_document_history enable row level security;

-- A profile role is authoritative here, not user_metadata or a frontend flag.
create policy project_reference_admin_read on public.project_reference_documents
for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and upper(p.role) = 'ADMIN')
);
create policy project_reference_admin_create on public.project_reference_documents
for insert to authenticated with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and upper(p.role) = 'ADMIN')
  and updated_by = (select auth.uid())
  and version = 1
);
create policy project_reference_admin_update on public.project_reference_documents
for update to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and upper(p.role) = 'ADMIN')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and upper(p.role) = 'ADMIN')
  and updated_by = (select auth.uid())
);

create policy project_reference_history_admin_read on public.project_reference_document_history
for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and upper(p.role) = 'ADMIN')
);

create or replace function public._record_project_reference_revision()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'UPDATE' then
    if new.chapter_id is distinct from old.chapter_id then
      raise exception 'Le chapitre ne peut pas être renommé';
    end if;
    if new.version <> old.version + 1 then
      raise exception 'Version de référentiel incohérente';
    end if;
    new.updated_at := now();
  else
    if new.version <> 1 then
      raise exception 'Version initiale invalide';
    end if;
    new.updated_at := now();
  end if;
  insert into public.project_reference_document_history(chapter_id, version, content, updated_at, updated_by)
  values (new.chapter_id, new.version, new.content, new.updated_at, new.updated_by);
  return new;
end;
$$;
revoke all on function public._record_project_reference_revision() from public, anon, authenticated;
drop trigger if exists record_project_reference_revision on public.project_reference_documents;
create trigger record_project_reference_revision
before insert or update on public.project_reference_documents
for each row execute function public._record_project_reference_revision();

grant select, insert, update on public.project_reference_documents to authenticated;
grant select on public.project_reference_document_history to authenticated;
revoke all on public.project_reference_documents from anon;
revoke all on public.project_reference_document_history from anon;
