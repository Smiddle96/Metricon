-- Beheer, klanten, aansluitingen, contracten, offertes en prijzen (10-12-2026)
-- Uitvoeren in de Supabase SQL editor, net als de eerdere migraties.
-- Daarna jezelf beheerder maken (zie onderaan).

-- ---------------------------------------------------------------------------
-- Hulpfuncties
-- ---------------------------------------------------------------------------

create or replace function public.zet_bijgewerkt_op()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.bijgewerkt_op = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Beheerders: wie mag /beheer gebruiken
-- ---------------------------------------------------------------------------

create table if not exists public.beheerders (
  user_id uuid primary key references auth.users(id) on delete cascade,
  aangemaakt_op timestamptz not null default now()
);

alter table public.beheerders enable row level security;
-- Bewust geen policies: de tabel is alleen via is_beheerder() te raadplegen.

create or replace function public.is_beheerder()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.beheerders b where b.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_beheerder() from public, anon;
grant execute on function public.is_beheerder() to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Aanvragen: extra velden voor een offerte, statussen, leesrechten beheer
-- ---------------------------------------------------------------------------

alter table public.aanvragen
  add column if not exists kvk text check (kvk ~ '^[0-9]{8}$'),
  add column if not exists vermogensklasse text
    check (vermogensklasse in ('tot_1mw', '1_2mw', 'boven_2mw', 'onbekend')),
  add column if not exists huidig_meetbedrijf text check (char_length(huidig_meetbedrijf) <= 100),
  add column if not exists einddatum_contract date,
  add column if not exists huidig_tarief numeric(10, 2)
    check (huidig_tarief >= 0 and huidig_tarief < 10000),
  add column if not exists realtime boolean not null default false,
  add column if not exists interne_notitie text check (char_length(interne_notitie) <= 4000),
  add column if not exists bijgewerkt_op timestamptz not null default now();

alter table public.aanvragen drop constraint if exists aanvragen_status_check;
alter table public.aanvragen add constraint aanvragen_status_check
  check (status in ('nieuw', 'in_behandeling', 'offerte_concept', 'offerte_verstuurd',
                    'gewonnen', 'verloren', 'ongeldig'));

drop trigger if exists aanvragen_bijgewerkt_op on public.aanvragen;
create trigger aanvragen_bijgewerkt_op before update on public.aanvragen
  for each row execute function public.zet_bijgewerkt_op();

drop policy if exists "Beheerders lezen aanvragen" on public.aanvragen;
create policy "Beheerders lezen aanvragen" on public.aanvragen
  for select to authenticated using ((select public.is_beheerder()));

drop policy if exists "Beheerders wijzigen aanvragen" on public.aanvragen;
create policy "Beheerders wijzigen aanvragen" on public.aanvragen
  for update to authenticated
  using ((select public.is_beheerder())) with check ((select public.is_beheerder()));

grant select, update on public.aanvragen to authenticated;

-- Bezoekers mogen alleen de formuliervelden invullen, niet status, notitie of tijdstempels.
revoke insert on public.aanvragen from anon, authenticated;
grant insert (naam, bedrijf, email, telefoon, kvk, aansluitingen, metertypes, vermogensklasse,
              realtime, ean, huidig_meetbedrijf, einddatum_contract, huidig_tarief, bericht, bron)
  on public.aanvragen to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Prijzen: verkoopprijs per meter per maand, excl. btw
-- ---------------------------------------------------------------------------

create table if not exists public.prijzen (
  id uuid primary key default gen_random_uuid(),
  metertype text not null check (metertype in ('hoofdmeter', 'tussenmeter', 'brutoproductiemeter')),
  vermogensklasse text not null check (vermogensklasse in ('tot_1mw', '1_2mw')),
  meetwijze text not null default 'indirect' check (meetwijze in ('direct', 'indirect')),
  looptijd_jaren integer not null default 5 check (looptijd_jaren between 1 and 15),
  maandprijs numeric(10, 2) not null check (maandprijs >= 0),
  realtime_toeslag numeric(10, 2) check (realtime_toeslag >= 0),
  voorlopig boolean not null default true,
  geldig_vanaf date not null default current_date,
  geldig_tot date,
  opmerking text,
  unique (metertype, vermogensklasse, meetwijze, looptijd_jaren, geldig_vanaf)
);

alter table public.prijzen enable row level security;

drop policy if exists "Beheerders beheren prijzen" on public.prijzen;
create policy "Beheerders beheren prijzen" on public.prijzen
  for all to authenticated
  using ((select public.is_beheerder())) with check ((select public.is_beheerder()));

grant select, insert, update, delete on public.prijzen to authenticated;

-- Voorlopige prijzen: de bedragen van de partnerslide van EVA Meet. Nog niet
-- bekend of dit adviesprijzen of inkoopprijzen zijn. Zolang voorlopig = true
-- kan een offerte niet worden goedgekeurd.
insert into public.prijzen
  (metertype, vermogensklasse, meetwijze, looptijd_jaren, maandprijs, realtime_toeslag, voorlopig, geldig_vanaf, opmerking)
values
  ('hoofdmeter',          'tot_1mw', 'indirect', 5, 42.00, 16.00, true, '2026-12-01', 'Voorlopig: bedrag partnerslide EVA Meet'),
  ('hoofdmeter',          '1_2mw',   'indirect', 5, 70.00, 16.00, true, '2026-12-01', 'Voorlopig: bedrag partnerslide EVA Meet (HM + CM)'),
  ('brutoproductiemeter', 'tot_1mw', 'indirect', 5, 42.00, 16.00, true, '2026-12-01', 'Voorlopig: bedrag partnerslide EVA Meet'),
  ('brutoproductiemeter', 'tot_1mw', 'direct',   5, 23.00, 16.00, true, '2026-12-01', 'Voorlopig: bedrag partnerslide EVA Meet')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 4. Klanten, contactpersonen, aansluitingen, contracten
-- ---------------------------------------------------------------------------

create table if not exists public.klanten (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  bijgewerkt_op timestamptz not null default now(),
  bedrijfsnaam text not null check (char_length(bedrijfsnaam) <= 200),
  kvk text check (kvk ~ '^[0-9]{8}$'),
  btw_nummer text check (char_length(btw_nummer) <= 20),
  factuur_email text check (char_length(factuur_email) <= 320),
  straat text check (char_length(straat) <= 200),
  postcode text check (char_length(postcode) <= 10),
  plaats text check (char_length(plaats) <= 100),
  aanvraag_id uuid references public.aanvragen(id) on delete set null,
  moneybird_contact_id text
);

create table if not exists public.contactpersonen (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  klant_id uuid not null references public.klanten(id) on delete cascade,
  naam text not null check (char_length(naam) <= 200),
  email text not null check (char_length(email) <= 320),
  telefoon text check (char_length(telefoon) <= 50),
  is_hoofdcontact boolean not null default false,
  user_id uuid unique references auth.users(id) on delete set null
);
create index if not exists contactpersonen_klant_idx on public.contactpersonen (klant_id);

create table if not exists public.aansluitingen (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  bijgewerkt_op timestamptz not null default now(),
  klant_id uuid not null references public.klanten(id) on delete cascade,
  ean text not null check (ean ~ '^[0-9]{18}$'),
  metertype text not null check (metertype in ('hoofdmeter', 'tussenmeter', 'brutoproductiemeter')),
  vermogensklasse text check (vermogensklasse in ('tot_1mw', '1_2mw', 'boven_2mw')),
  meetwijze text check (meetwijze in ('direct', 'indirect')),
  realtime boolean not null default false,
  adres text check (char_length(adres) <= 300),
  status text not null default 'aangevraagd'
    check (status in ('aangevraagd', 'in_overdracht', 'actief', 'opgezegd')),
  eva_referentie text,
  startdatum date
);
create index if not exists aansluitingen_klant_idx on public.aansluitingen (klant_id);
create index if not exists aansluitingen_ean_idx on public.aansluitingen (ean);

-- ---------------------------------------------------------------------------
-- 5. Offertes
-- ---------------------------------------------------------------------------

create sequence if not exists public.offerte_nummer_seq;

create table if not exists public.offertes (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  bijgewerkt_op timestamptz not null default now(),
  nummer text not null unique
    default ('OF-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.offerte_nummer_seq')::text, 4, '0')),
  aanvraag_id uuid references public.aanvragen(id) on delete set null,
  klant_id uuid references public.klanten(id) on delete set null,
  status text not null default 'concept'
    check (status in ('concept', 'ter_controle', 'goedgekeurd', 'afgewezen', 'verstuurd', 'getekend', 'verlopen')),
  looptijd_jaren integer not null default 5 check (looptijd_jaren between 1 and 15),
  regels jsonb not null default '[]'::jsonb,
  totaal_per_maand numeric(10, 2),
  bevat_voorlopige_prijzen boolean not null default false,
  ontbrekende_prijzen boolean not null default false,
  begeleidende_tekst text check (char_length(begeleidende_tekst) <= 8000),
  pdf_pad text,
  opgesteld_door text not null default 'mens' check (opgesteld_door in ('mens', 'agent')),
  controle_door uuid references auth.users(id) on delete set null,
  controle_op timestamptz,
  controle_opmerking text check (char_length(controle_opmerking) <= 2000),
  geldig_tot date
);
create index if not exists offertes_aanvraag_idx on public.offertes (aanvraag_id);

create table if not exists public.contracten (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  klant_id uuid not null references public.klanten(id) on delete cascade,
  offerte_id uuid references public.offertes(id) on delete set null,
  status text not null default 'getekend' check (status in ('getekend', 'actief', 'beeindigd')),
  getekend_op date,
  ingangsdatum date,
  looptijd_jaren integer not null check (looptijd_jaren between 1 and 15),
  moneybird_terugkerende_factuur_id text
);
create index if not exists contracten_klant_idx on public.contracten (klant_id);

drop trigger if exists klanten_bijgewerkt_op on public.klanten;
create trigger klanten_bijgewerkt_op before update on public.klanten
  for each row execute function public.zet_bijgewerkt_op();
drop trigger if exists aansluitingen_bijgewerkt_op on public.aansluitingen;
create trigger aansluitingen_bijgewerkt_op before update on public.aansluitingen
  for each row execute function public.zet_bijgewerkt_op();
drop trigger if exists offertes_bijgewerkt_op on public.offertes;
create trigger offertes_bijgewerkt_op before update on public.offertes
  for each row execute function public.zet_bijgewerkt_op();

-- ---------------------------------------------------------------------------
-- 6. Rechten: beheerders alles; klanten (via het portaal) alleen hun eigen gegevens
-- ---------------------------------------------------------------------------

create or replace function public.mijn_klant_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.klant_id from public.contactpersonen c where c.user_id = (select auth.uid());
$$;

revoke all on function public.mijn_klant_ids() from public, anon;
grant execute on function public.mijn_klant_ids() to authenticated;

alter table public.klanten enable row level security;
alter table public.contactpersonen enable row level security;
alter table public.aansluitingen enable row level security;
alter table public.offertes enable row level security;
alter table public.contracten enable row level security;

do $$
declare t text;
begin
  foreach t in array array['klanten', 'contactpersonen', 'aansluitingen', 'offertes', 'contracten'] loop
    execute format('drop policy if exists "Beheerders beheren %1$s" on public.%1$I', t);
    execute format(
      'create policy "Beheerders beheren %1$s" on public.%1$I for all to authenticated '
      'using ((select public.is_beheerder())) with check ((select public.is_beheerder()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;

drop policy if exists "Klant leest eigen bedrijf" on public.klanten;
create policy "Klant leest eigen bedrijf" on public.klanten
  for select to authenticated using (id in (select public.mijn_klant_ids()));

drop policy if exists "Klant leest eigen contactpersonen" on public.contactpersonen;
create policy "Klant leest eigen contactpersonen" on public.contactpersonen
  for select to authenticated using (klant_id in (select public.mijn_klant_ids()));

drop policy if exists "Klant leest eigen aansluitingen" on public.aansluitingen;
create policy "Klant leest eigen aansluitingen" on public.aansluitingen
  for select to authenticated using (klant_id in (select public.mijn_klant_ids()));

drop policy if exists "Klant leest eigen contracten" on public.contracten;
create policy "Klant leest eigen contracten" on public.contracten
  for select to authenticated using (klant_id in (select public.mijn_klant_ids()));

grant usage on sequence public.offerte_nummer_seq to authenticated;

-- ---------------------------------------------------------------------------
-- Jezelf beheerder maken (eenmalig, vervang het e-mailadres):
--
--   insert into public.beheerders (user_id)
--   select id from auth.users where email = 'jouw@adres.nl';
-- ---------------------------------------------------------------------------
