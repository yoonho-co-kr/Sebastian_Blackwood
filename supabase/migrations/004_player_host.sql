alter table public.players
  add column if not exists is_host boolean not null default false;

create unique index if not exists players_one_host_per_game
  on public.players(game_id)
  where is_host = true;
