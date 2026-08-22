create unique index if not exists game_events_consent_once
  on public.game_events(game_id, event_type)
  where event_type like 'consent:%';

