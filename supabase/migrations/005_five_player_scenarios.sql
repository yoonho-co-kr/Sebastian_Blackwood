alter table public.games drop constraint if exists games_player_count_check;
alter table public.games add constraint games_player_count_check check (player_count in (5,6,7));

alter table public.games
  add column if not exists scenario_mode integer not null default 6;

alter table public.games drop constraint if exists games_scenario_mode_check;
alter table public.games add constraint games_scenario_mode_check check (scenario_mode in (5,6,7));

update public.games set scenario_mode = player_count where player_count in (6,7);
