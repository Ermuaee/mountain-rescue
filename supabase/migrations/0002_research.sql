-- Исследование: анонимные ответы теста «до/после» и анкеты.
-- Вставлять может любой посетитель (без входа), читать напрямую — никто.
-- Агрегаты собираются через функцию research_export(); комментарии видны только администратору.

create table if not exists public.research_responses (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind       text not null check (kind in ('pre', 'post', 'survey')),
  pid        text not null check (pid ~ '^[A-Z0-9]{3,12}$'),
  lang       text not null default 'ru' check (lang in ('ru', 'kk', 'en')),
  score      int check (score between 0 and 50),
  total      int check (total between 1 and 50),
  answers    jsonb not null check (pg_column_size(answers) < 4000)
);

alter table public.research_responses enable row level security;

drop policy if exists "research insert" on public.research_responses;
create policy "research insert" on public.research_responses
  for insert to anon, authenticated with check (true);

drop policy if exists "research admin read" on public.research_responses;
create policy "research admin read" on public.research_responses
  for select using (public.is_admin());

create or replace function public.research_export()
returns table (created_at timestamptz, kind text, pid text, lang text, score int, total int, answers jsonb)
language sql stable security definer set search_path = public as $$
  select r.created_at, r.kind, r.pid, r.lang, r.score, r.total,
         case when public.is_admin() then r.answers else r.answers - 'comment' end
  from public.research_responses r
  order by r.created_at;
$$;

grant execute on function public.research_export() to anon, authenticated;
