-- Mountain Rescue AI — схема базы данных (Supabase PostgreSQL)
-- Выполните в Supabase: SQL Editor → вставить → Run (или `supabase db push`).

create extension if not exists pgcrypto;

-- =========================================================
-- ПРОФИЛИ
-- =========================================================
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  lang         text not null default 'ru' check (lang in ('ru','kk','en')),
  experience   int  not null default 0 check (experience between 0 and 3),
  fitness      int  not null default 3 check (fitness between 1 and 5),
  role         text not null default 'user' check (role in ('user','admin')),
  points       int  not null default 0 check (points >= 0),
  created_at   timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Автоматическое создание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Пользователь не может сам изменить себе роль или баллы напрямую
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    if current_setting('app.points_rpc', true) is distinct from 'on' then
      new.points := old.points;
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Начисление баллов только через RPC с ограничением размера
create or replace function public.add_points(delta int)
returns int language plpgsql security definer set search_path = public as $$
declare result int;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if delta < 0 or delta > 200 then raise exception 'invalid delta'; end if;
  perform set_config('app.points_rpc', 'on', true);
  update public.profiles set points = points + delta where id = auth.uid() returning points into result;
  return result;
end; $$;

-- =========================================================
-- МАРШРУТЫ (по умолчанию — демонстрационные, is_demo = true)
-- =========================================================
create table if not exists public.routes (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name_ru          text not null,
  name_kk          text not null,
  name_en          text not null,
  description_ru   text,
  description_kk   text,
  description_en   text,
  difficulty       int not null check (difficulty between 1 and 5),
  max_elevation_m  int,
  length_km        numeric(5,1),
  elevation_gain_m int,
  duration_h       numeric(4,1),
  lat              double precision not null,
  lng              double precision not null,
  path             jsonb not null default '[]'::jsonb,   -- [[lat,lng], ...] схематичная линия
  track            jsonb,                                -- отрезки трека из OpenStreetMap (если найден)
  osm              jsonb,                                -- {id, name, km} — источник трека
  hazards          text[] not null default '{}',
  is_demo          boolean not null default true,
  is_published     boolean not null default true,
  updated_at       timestamptz not null default now()
);

-- =========================================================
-- ПОЛЬЗОВАТЕЛЬСКИЕ ДАННЫЕ
-- =========================================================
create table if not exists public.trips (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade default auth.uid(),
  route_slug   text not null,
  planned_date date,
  status       text not null default 'planned' check (status in ('planned','completed','cancelled')),
  risk_score   int,
  risk_level   text,
  notes        text check (char_length(notes) <= 1000),
  is_demo      boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists public.risk_assessments (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade default auth.uid(),
  route_slug       text not null,
  score            int not null,
  level            text not null,
  factors          jsonb not null,
  weather_snapshot jsonb,
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now()
);

create table if not exists public.sim_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade default auth.uid(),
  score       int not null check (score >= 0),
  max_score   int not null check (max_score > 0),
  mistakes    jsonb not null default '[]'::jsonb,
  scenarios   jsonb not null default '[]'::jsonb,
  duration_s  int,
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.achievements (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade default auth.uid(),
  code      text not null check (code ~ '^[a-z0-9_]{2,40}$'),
  earned_at timestamptz not null default now(),
  unique (user_id, code)
);

create index if not exists trips_user_idx on public.trips(user_id, created_at desc);
create index if not exists sim_user_idx on public.sim_results(user_id, created_at desc);
create index if not exists risk_user_idx on public.risk_assessments(user_id, created_at desc);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles          enable row level security;
alter table public.routes            enable row level security;
alter table public.trips             enable row level security;
alter table public.risk_assessments  enable row level security;
alter table public.sim_results       enable row level security;
alter table public.achievements      enable row level security;

-- profiles
drop policy if exists "profiles self select" on public.profiles;
create policy "profiles self select" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- routes: читать опубликованные может любой, менять — только админ
drop policy if exists "routes read" on public.routes;
create policy "routes read" on public.routes for select using (is_published or public.is_admin());
drop policy if exists "routes admin write" on public.routes;
create policy "routes admin write" on public.routes for all using (public.is_admin()) with check (public.is_admin());

-- Пользовательские таблицы: владелец — полный доступ к своим строкам, админ — чтение и удаление
do $$
declare t text;
begin
  foreach t in array array['trips','risk_assessments','sim_results','achievements'] loop
    execute format('drop policy if exists "%1$s own" on public.%1$s', t);
    execute format('create policy "%1$s own" on public.%1$s for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('drop policy if exists "%1$s admin read" on public.%1$s', t);
    execute format('create policy "%1$s admin read" on public.%1$s for select using (public.is_admin())', t);
    execute format('drop policy if exists "%1$s admin delete" on public.%1$s', t);
    execute format('create policy "%1$s admin delete" on public.%1$s for delete using (public.is_admin())', t);
  end loop;
end $$;

-- =========================================================
-- СТАТИСТИКА ДЛЯ АДМИНА
-- =========================================================
create or replace function public.admin_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return json_build_object(
    'users',        (select count(*) from public.profiles),
    'trips',        (select count(*) from public.trips),
    'trips_demo',   (select count(*) from public.trips where is_demo),
    'sims',         (select count(*) from public.sim_results),
    'sims_demo',    (select count(*) from public.sim_results where is_demo),
    'avg_sim_pct',  (select round(avg(100.0 * score / max_score)) from public.sim_results),
    'risk_checks',  (select count(*) from public.risk_assessments),
    'by_route',     (select coalesce(json_agg(r), '[]'::json) from (
                        select route_slug, count(*) as n from public.trips group by route_slug order by n desc) r),
    'by_level',     (select coalesce(json_agg(l), '[]'::json) from (
                        select level, count(*) as n from public.risk_assessments group by level) l)
  );
end; $$;

grant execute on function public.add_points(int) to authenticated;
grant execute on function public.admin_stats() to authenticated;
