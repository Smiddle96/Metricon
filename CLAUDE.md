# Metricon

Landingspagina voor metricon.nu, later uitgebreid met inloggen.

- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase (@supabase/ssr).
- Supabase-clients: `src/lib/supabase/client.ts` (browser) en `server.ts` (server).
- Omgevingsvariabelen staan in `.env.local` (niet in git); zie `.env.example`.
- Nooit de Supabase secret/service_role key in de frontend of in git.
- Hosting: Vercel, gekoppeld aan de GitHub-repo; domein metricon.nu.
- Teksten op de site zijn in het Nederlands.

## Beheer en offertes

- `/beheer` (alleen voor gebruikers in tabel `beheerders`, check via `is_beheerder()`): aanvragen, conceptoffertes, prijzen.
- Prijzen komen altijd uit `src/lib/beheer/prijsregels.ts` en de tabel `prijzen`, nooit uit een taalmodel.
- Een offerte met voorlopige of ontbrekende prijzen kan niet worden goedgekeurd.
- Rechten lopen via RLS in Supabase; geen service_role key in de app.
- Migraties in `supabase/migrations/` worden handmatig uitgevoerd in de Supabase SQL editor, vóór de deploy van code die ze nodig heeft.
