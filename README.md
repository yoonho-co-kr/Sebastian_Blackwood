# The Blackwood Affair

A mobile-first, bilingual (English / Montenegrin) Next.js application for a two-hour operator-led mystery. It supports six players plus optional Mara Bell, private dossiers, controlled evidence releases, anonymous targeted messages, independent accusations, and a server-only final solution.

## Architecture

- `app/` — App Router pages and narrow API route handlers.
- `components/` — player shell, expandable dossier/evidence UI, operator controls.
- `content/blackwood/` — typed scenario content. `solution.ts` is imported only by server code.
- `lib/` — signed HttpOnly session identities, translations, and server-only Supabase client.
- `supabase/` — schema/RLS migration and character seed.

Player authorization is enforced in every server endpoint. The browser receives only its assigned dossier, released evidence addressed to it, addressed messages, and (only after operator release) the solution. The Supabase service key never reaches the browser. All tables have RLS enabled and deliberately have no anonymous read policies.

## Local setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_blackwood.sql`, then `supabase/migrations/002_auto_director.sql`, then `supabase/seed.sql` in the SQL editor (or use the Supabase CLI migration flow).
3. Copy `.env.example` to `.env.local` and fill in the project URL, anon key, service role key, operator PIN, and a long random session secret.
4. Install and run:

   ```bash
   pnpm install
   pnpm dev
   ```

5. Open `http://localhost:3000/operator`, enter the configured PIN, and create a six- or seven-player game. Players join at `/` using the displayed code. Use separate browser profiles/private windows because each player identity is an HttpOnly cookie.

The `/dev/game` helper is available only outside production. It links to both desks and documents the multi-session test flow. For Vercel, add the same five environment variables and deploy normally.

## Auto Director

The operator can keep full manual control, start a guided 110-minute sequence, or run the same core flow as a 53-second demo. Auto Director persists its clock in the `games` row, so browser refreshes do not reset it. The operator may pause, resume, release the next scheduled event immediately, or return to manual control at any time. Due events are materialized server-side whenever an operator or player refresh/poll occurs.

The operator dashboard supports Korean, English, and Montenegrin. Archival portrait and evidence photography is stored as optimized project-local contact sheets and cropped per card, keeping the visual system consistent without loading a separate large file for every item.

## Security note

Treat the service role key and operator PIN as secrets. Do not expose scenario-private content through public Supabase policies. If custom public Realtime policies are added later, scope them through Supabase Auth claims; the included five-second operator refresh remains a safe fallback.
