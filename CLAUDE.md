# Metricon

Landingspagina voor metricon.nu, later uitgebreid met inloggen.

- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase (@supabase/ssr).
- Supabase-clients: `src/lib/supabase/client.ts` (browser) en `server.ts` (server).
- Omgevingsvariabelen staan in `.env.local` (niet in git); zie `.env.example`.
- Nooit de Supabase secret/service_role key in de frontend of in git.
- Hosting: Vercel, gekoppeld aan de GitHub-repo; domein metricon.nu.
- Teksten op de site zijn in het Nederlands.

## Vindbaarheid (SEO en AI-zoekdiensten)

- Vast focuspunt bij al het werk: elke publieke pagina krijgt een canonieke URL (`alternates.canonical`), een goede titel en omschrijving, en waar passend JSON-LD (`src/lib/schema.ts`, component `JsonLd`).
- Lanceringsschakelaar `SITE_LIVE` (`src/lib/site.ts`): zolang die niet `true` is blokkeert `robots.txt` alles en krijgt elke pagina noindex. Previews worden nooit geïndexeerd.
- `robots.ts`, `sitemap.ts`, `llms.txt/route.ts` en `opengraph-image.tsx` staan in `src/app/`. Nieuwe publieke pagina's ook in de sitemap zetten.

## Huisstijl

- Licht als basis, met marine (#1a2336) en amber (#e9b65b) uit het logo. Kleuren staan als variabelen in `src/app/globals.css`; gebruik in componenten en grafieken nooit losse hexcodes voor deze kleuren.
- Amber (`accent`) is voor knoppen en vlakken, met `text-inkt` erop. Amber als tekst of link: `text-accent-tekst` (leesbaar contrast). In grafieken: `--color-piek`.
- Donkere vlakken krijgen de klasse `op-donker`; kleuren en logo wisselen dan vanzelf. In gebruik voor bovenbalk, zijbalk, footer, speerpunten, "Wat er anders is", chatkop en oproepblokken; de pagina zelf blijft licht.
- Logo: `src/components/logo.tsx` (`Logo`, `Beeldmerk`). Losse bestanden voor extern gebruik in `public/merk/`.

## Beheer en offertes

- `/beheer` (alleen voor gebruikers in tabel `beheerders`, check via `is_beheerder()`): aanvragen, conceptoffertes, prijzen.
- Prijzen komen altijd uit `src/lib/beheer/prijsregels.ts` en de tabel `prijzen`, nooit uit een taalmodel.
- Een offerte met voorlopige of ontbrekende prijzen kan niet worden goedgekeurd.
- Rechten lopen via RLS in Supabase; geen service_role key in de app.
- Migraties in `supabase/migrations/` worden handmatig uitgevoerd in de Supabase SQL editor, vóór de deploy van code die ze nodig heeft.

## Netkosten

- Tarieven van de regionale netbeheerders (2020 en later) staan in `src/lib/netkosten/tarieven-data.ts`, gegenereerd door `python3 scripts/nettarieven/genereer.py` uit de tarievenbladen van de ACM. Niet met de hand wijzigen; voor een nieuw jaar het script draaien met `--tot <jaar>` en de uitkomst steekproefsgewijs naast het tariefblad van de netbeheerder leggen.
- Rekenen gebeurt in `src/lib/netkosten/rekenen.ts` (deterministisch, nooit via een taalmodel). Alleen transportdienst; geen aansluitvergoeding, blindvermogen of btw.
- Per aansluiting: postcode, netbeheerder, netvlak en gecontracteerd vermogen (migratie `20261217_netkosten.sql`). De netbeheerder wordt opgezocht via de openbare API van het EAN-codeboek (`/api/netbeheerder`), op naam gematcht, niet op EAN-prefix.
- Tijdsafhankelijke transporttarieven (vanaf 2028): wegingsfactoren volgens het ontwerpbesluit van de ACM staan twee keer, in `supabase/migrations/20261220_tdtm.sql` (`tdtm_factor_lokaal`, `nl_feestdag`) en in `src/lib/netkosten/tdtm.ts`. Houd ze gelijk en pas beide aan bij het definitieve besluit. De euro's voor 2028 zijn een schatting: tarieven van het laatste jaar met de bandbreedte die de ACM zelf geeft (kWmaxgewogen +20 tot +40%, hoogste kWh-tarief +45 tot +75%; ontwerpbesluit rn. 77-78). De verdeling over tariefonderdelen blijft gelijk (rn. 31). Laagspanning: geen ACM-prognose, grove indicatie. Feestdagen: Algemene termijnenwet art. 3 (5 mei elk jaar). Zo gelabeld laten tot de tarieven 2028 bekend zijn.
