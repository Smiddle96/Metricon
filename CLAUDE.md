# Metricon

Landingspagina voor metricon.nu, later uitgebreid met inloggen.

- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase (@supabase/ssr).
- Supabase-clients: `src/lib/supabase/client.ts` (browser) en `server.ts` (server).
- Omgevingsvariabelen staan in `.env.local` (niet in git); zie `.env.example`.
- Nooit de Supabase secret/service_role key in de frontend of in git.
- Hosting: Vercel, gekoppeld aan de GitHub-repo; domein metricon.nu.
- Teksten op de site zijn in het Nederlands.
