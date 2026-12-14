-- Supabase: curtidas globais em tempo real para as playlists
-- Execute este SQL no SQL Editor do projeto Supabase.

create table if not exists public.playlist_loves (
  playlist_id text primary key,
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now()
);

insert into public.playlist_loves (playlist_id, count) values
  ('playlist-mp3', 0),
  ('playlist-cd-flashback', 0),
  ('playlist-remeke-4', 0)
on conflict (playlist_id) do nothing;

alter table public.playlist_loves enable row level security;

drop policy if exists "public can read playlist loves" on public.playlist_loves;
create policy "public can read playlist loves"
on public.playlist_loves for select
to anon, authenticated
using (true);

create or replace function public.increment_playlist_love(p_playlist_id text, p_delta integer)
returns table (playlist_id text, count integer)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if p_delta not in (-1, 1) then
    raise exception 'delta inválido';
  end if;

  return query
  insert into public.playlist_loves as pl (playlist_id, count, updated_at)
  values (p_playlist_id, greatest(0, p_delta), now())
  on conflict (playlist_id) do update
    set count = greatest(0, pl.count + p_delta),
        updated_at = now()
  returning pl.playlist_id, pl.count;
end;
$$;

revoke all on function public.increment_playlist_love(text, integer) from public;
grant execute on function public.increment_playlist_love(text, integer) to anon, authenticated;
grant select on public.playlist_loves to anon, authenticated;

-- Habilita Realtime para a tabela (necessário para atualizar em tempo real).
do $$
begin
  alter publication supabase_realtime add table public.playlist_loves;
exception when duplicate_object then
  null;
end $$;
