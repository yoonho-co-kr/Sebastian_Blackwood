create extension if not exists pgcrypto;

create table public.games (
 id uuid primary key default gen_random_uuid(), join_code text not null unique check (char_length(join_code)=6),
 status text not null default 'lobby' check (status in ('lobby','active','final_accusation','completed')),
 player_count int not null check (player_count in (6,7)), characters_enabled boolean not null default false,
 solution_revealed boolean not null default false, created_at timestamptz not null default now()
);
create table public.players (
 id uuid primary key default gen_random_uuid(), game_id uuid not null references public.games on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 40), session_token uuid not null unique,
 language text not null default 'en' check (language in ('en','me')), connected boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.characters (
 id text primary key, slug text not null unique, optional boolean not null default false,
 public_title_en text not null, public_title_me text not null, dossier_en jsonb not null default '{}', dossier_me jsonb not null default '{}'
);
create table public.character_assignments (
 game_id uuid not null references public.games on delete cascade, player_id uuid not null references public.players on delete cascade,
 character_id text not null, primary key(game_id,player_id), unique(game_id,character_id)
);
create table public.evidence (
 id text primary key, scenario_id text not null default 'blackwood', code text not null unique, type text not null,
 title_en text not null, title_me text not null, content_en text not null, content_me text not null,
 asset_url text, spoiler_level int not null default 0, category text, sort_order int not null default 0
);
create table public.evidence_releases (
 id uuid primary key default gen_random_uuid(), evidence_id text not null, game_id uuid not null references public.games on delete cascade,
 audience_type text not null check(audience_type in ('all','player')), target_player_id uuid references public.players on delete cascade,
 released_at timestamptz not null default now()
);
create table public.messages (
 id uuid primary key default gen_random_uuid(), game_id uuid not null references public.games on delete cascade,
 audience_type text not null check(audience_type in ('all','player')), target_player_id uuid references public.players on delete cascade,
 body_en text not null, body_me text not null, sent_at timestamptz not null default now()
);
create table public.accusations (
 id uuid primary key default gen_random_uuid(), game_id uuid not null references public.games on delete cascade,
 player_id uuid not null unique references public.players on delete cascade, suspect_character_id text not null,
 motive text not null, method text not null, timing text not null, evidence_reasoning text not null,
 unrelated_actions text not null, submitted_at timestamptz not null default now()
);
create table public.game_events (
 id bigint generated always as identity primary key, game_id uuid not null references public.games on delete cascade,
 event_type text not null, created_at timestamptz not null default now()
);

alter table public.games enable row level security; alter table public.players enable row level security;
alter table public.characters enable row level security; alter table public.character_assignments enable row level security;
alter table public.evidence enable row level security; alter table public.evidence_releases enable row level security;
alter table public.messages enable row level security; alter table public.accusations enable row level security;
alter table public.game_events enable row level security;
-- No anon SELECT policies are intentional. All authorized reads pass through server routes using
-- opaque, signed HttpOnly session cookies. This prevents REST and Realtime enumeration.
alter publication supabase_realtime add table public.game_events;

create or replace function public.emit_game_event() returns trigger language plpgsql security definer as $$
begin insert into public.game_events(game_id,event_type) values (coalesce(new.game_id,old.game_id),tg_table_name); return coalesce(new,old); end $$;
create trigger evidence_event after insert or delete on public.evidence_releases for each row execute function public.emit_game_event();
create trigger message_event after insert on public.messages for each row execute function public.emit_game_event();

