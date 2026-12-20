-- Tablas principales de SeriNota

create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique,
  color_principal text not null default 'rojo'
    check (color_principal in ('rojo', 'azul', 'verde', 'morado', 'naranja')),
  creado_en timestamptz not null default now()
);

create table if not exists public.rutinas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null,
  creado_en timestamptz not null default now()
);

create table if not exists public.ejercicios_rutina (
  id uuid primary key default gen_random_uuid(),
  rutina_id uuid not null references public.rutinas (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null,
  nota text not null default '',
  series jsonb not null default '[]'::jsonb,
  orden integer not null default 0,
  creado_en timestamptz not null default now()
);

create table if not exists public.sesiones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  rutina_id uuid references public.rutinas (id) on delete set null,
  rutina_nombre text not null,
  fecha date not null,
  ejercicios jsonb not null default '[]'::jsonb,
  creado_en timestamptz not null default now()
);

create table if not exists public.notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha date not null,
  texto text not null,
  creado_en timestamptz not null default now()
);

-- Indices para consultas por usuario y fecha

create index if not exists idx_rutinas_user_id on public.rutinas (user_id);
create index if not exists idx_ejercicios_rutina_id on public.ejercicios_rutina (rutina_id);
create index if not exists idx_sesiones_user_fecha on public.sesiones (user_id, fecha desc);
create index if not exists idx_notas_user_fecha on public.notas (user_id, fecha desc);

-- Seguridad por fila (RLS)

alter table public.perfiles enable row level security;
alter table public.rutinas enable row level security;
alter table public.ejercicios_rutina enable row level security;
alter table public.sesiones enable row level security;
alter table public.notas enable row level security;

create policy "perfiles_propios_select" on public.perfiles
  for select to authenticated using (auth.uid() = id);
create policy "perfiles_propios_insert" on public.perfiles
  for insert to authenticated with check (auth.uid() = id);
create policy "perfiles_propios_update" on public.perfiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "rutinas_propias_select" on public.rutinas
  for select to authenticated using (auth.uid() = user_id);
create policy "rutinas_propias_insert" on public.rutinas
  for insert to authenticated with check (auth.uid() = user_id);
create policy "rutinas_propias_update" on public.rutinas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "rutinas_propias_delete" on public.rutinas
  for delete to authenticated using (auth.uid() = user_id);

create policy "ejercicios_propios_select" on public.ejercicios_rutina
  for select to authenticated using (auth.uid() = user_id);
create policy "ejercicios_propios_insert" on public.ejercicios_rutina
  for insert to authenticated with check (auth.uid() = user_id);
create policy "ejercicios_propios_update" on public.ejercicios_rutina
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ejercicios_propios_delete" on public.ejercicios_rutina
  for delete to authenticated using (auth.uid() = user_id);

create policy "sesiones_propias_select" on public.sesiones
  for select to authenticated using (auth.uid() = user_id);
create policy "sesiones_propias_insert" on public.sesiones
  for insert to authenticated with check (auth.uid() = user_id);
create policy "sesiones_propias_update" on public.sesiones
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sesiones_propias_delete" on public.sesiones
  for delete to authenticated using (auth.uid() = user_id);

create policy "notas_propias_select" on public.notas
  for select to authenticated using (auth.uid() = user_id);
create policy "notas_propias_insert" on public.notas
  for insert to authenticated with check (auth.uid() = user_id);
create policy "notas_propias_update" on public.notas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notas_propias_delete" on public.notas
  for delete to authenticated using (auth.uid() = user_id);

-- Permisos para usuarios con sesion

grant select, insert, update on public.perfiles to authenticated;
grant select, insert, update, delete on public.rutinas to authenticated;
grant select, insert, update, delete on public.ejercicios_rutina to authenticated;
grant select, insert, update, delete on public.sesiones to authenticated;
grant select, insert, update, delete on public.notas to authenticated;
