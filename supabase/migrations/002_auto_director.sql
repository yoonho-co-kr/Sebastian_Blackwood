alter table public.games
  add column if not exists auto_mode text not null default 'manual'
    check (auto_mode in ('manual', 'standard', 'demo')),
  add column if not exists auto_started_at timestamptz,
  add column if not exists auto_elapsed_seconds integer not null default 0;

create unique index if not exists game_events_auto_once
  on public.game_events(game_id, event_type)
  where event_type like 'auto:%';
