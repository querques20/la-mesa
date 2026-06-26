-- =====================================================================
-- La Mesa — schema de base de datos
-- Correr este script en el SQL Editor de Supabase.
-- Es idempotente: se puede correr varias veces sin error.
-- =====================================================================


-- =====================================================================
-- TABLAS
-- =====================================================================

-- operativos
-- Perfil público de cada usuario. Extiende auth.users (mismo id).
create table if not exists public.operativos (
    id          uuid primary key references auth.users(id) on delete cascade,
    email       text,
    alias       text unique not null,
    lealtad     text,
    bio         text,
    avatar_url  text,
    created_at  timestamptz default now()
);

-- contratos
-- Las publicaciones: objetivos ficticios publicados por un operativo.
create table if not exists public.contratos (
    id            bigint generated always as identity primary key,
    operativo_id  uuid not null references public.operativos(id) on delete cascade,
    objetivo      text not null,
    briefing      text not null,
    zona          text,
    imagen_url    text,
    created_at    timestamptz default now(),
    updated_at    timestamptz
);

-- intel
-- Comentarios que recibe un contrato.
create table if not exists public.intel (
    id            bigint generated always as identity primary key,
    contrato_id   bigint not null references public.contratos(id) on delete cascade,
    operativo_id  uuid not null references public.operativos(id) on delete cascade,
    cuerpo        text not null,
    created_at    timestamptz default now()
);


-- =====================================================================
-- RLS (Row Level Security)
-- Cada tabla: lectura pública, escritura solo del dueño de la fila.
-- =====================================================================

-- operativos -----------------------------------------------------------
alter table public.operativos enable row level security;

drop policy if exists "operativos_select" on public.operativos;
create policy "operativos_select" on public.operativos
    for select using (true);

drop policy if exists "operativos_insert" on public.operativos;
create policy "operativos_insert" on public.operativos
    for insert with check (auth.uid() = id);

drop policy if exists "operativos_update" on public.operativos;
create policy "operativos_update" on public.operativos
    for update using (auth.uid() = id);

-- contratos ------------------------------------------------------------
alter table public.contratos enable row level security;

drop policy if exists "contratos_select" on public.contratos;
create policy "contratos_select" on public.contratos
    for select using (true);

drop policy if exists "contratos_insert" on public.contratos;
create policy "contratos_insert" on public.contratos
    for insert with check (auth.uid() = operativo_id);

drop policy if exists "contratos_update" on public.contratos;
create policy "contratos_update" on public.contratos
    for update using (auth.uid() = operativo_id);

drop policy if exists "contratos_delete" on public.contratos;
create policy "contratos_delete" on public.contratos
    for delete using (auth.uid() = operativo_id);

-- intel ----------------------------------------------------------------
alter table public.intel enable row level security;

drop policy if exists "intel_select" on public.intel;
create policy "intel_select" on public.intel
    for select using (true);

drop policy if exists "intel_insert" on public.intel;
create policy "intel_insert" on public.intel
    for insert with check (auth.uid() = operativo_id);

drop policy if exists "intel_delete" on public.intel;
create policy "intel_delete" on public.intel
    for delete using (auth.uid() = operativo_id);


-- =====================================================================
-- STORAGE
-- Buckets públicos para imágenes: avatares (perfil) y dossiers (contratos).
-- Leer es público; subir/editar/borrar solo en la carpeta propia (userId/...).
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('avatares', 'avatares', true),
       ('dossiers', 'dossiers', true)
on conflict (id) do nothing;

-- avatares
drop policy if exists "avatares_insert" on storage.objects;
create policy "avatares_insert" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatares_update" on storage.objects;
create policy "avatares_update" on storage.objects
    for update to authenticated
    using (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatares_delete" on storage.objects;
create policy "avatares_delete" on storage.objects
    for delete to authenticated
    using (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);

-- dossiers
drop policy if exists "dossiers_insert" on storage.objects;
create policy "dossiers_insert" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'dossiers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "dossiers_update" on storage.objects;
create policy "dossiers_update" on storage.objects
    for update to authenticated
    using (bucket_id = 'dossiers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "dossiers_delete" on storage.objects;
create policy "dossiers_delete" on storage.objects
    for delete to authenticated
    using (bucket_id = 'dossiers' and (storage.foldername(name))[1] = auth.uid()::text);


-- =====================================================================
-- REALTIME
-- Agregar contratos e intel a la publicación de Realtime (si no estaban).
-- =====================================================================

do $$
begin
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime'
                     and schemaname = 'public' and tablename = 'contratos') then
        alter publication supabase_realtime add table public.contratos;
    end if;
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime'
                     and schemaname = 'public' and tablename = 'intel') then
        alter publication supabase_realtime add table public.intel;
    end if;
end $$;
