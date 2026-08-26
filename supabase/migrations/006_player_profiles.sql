alter table public.players
  add column if not exists gender text check (gender in ('male','female')),
  add column if not exists portrait_index int check (portrait_index between 0 and 6);

comment on column public.players.gender is 'Player-selected binary portrait set.';
comment on column public.players.portrait_index is 'Random portrait slot within the selected gender contact sheet.';
