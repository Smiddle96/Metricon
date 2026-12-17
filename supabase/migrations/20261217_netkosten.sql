-- Netkosten per aansluiting (17-12-2026)
-- Uitvoeren in de Supabase SQL editor, na de migraties van 11-12-2026.
--
-- De tarieven zelf staan niet in de database maar in de code
-- (src/lib/netkosten/tarieven-data.ts, gegenereerd uit de tarievenbladen van de ACM).
-- Hier alleen de gegevens per aansluiting die nodig zijn om ze toe te passen.

alter table public.aansluitingen
  add column if not exists postcode text check (postcode ~ '^[1-9][0-9]{3}[A-Z]{2}$'),
  add column if not exists netbeheerder text
    check (netbeheerder in ('liander', 'enexis', 'stedin', 'westland', 'coteq', 'rendo')),
  add column if not exists netvlak text
    check (netvlak in ('LS', 'MSLS', 'MS', 'MST', 'HSMS', 'HSMS600', 'TS', 'TS600', 'HS', 'HS600')),
  add column if not exists gecontracteerd_kw numeric(10, 1) check (gecontracteerd_kw > 0),
  add column if not exists netbeheerder_bron text check (netbeheerder_bron in ('eancodeboek', 'handmatig'));

-- Klant (eigen aansluitingen) of beheerder legt de netgegevens vast.
create or replace function public.werk_netgegevens_bij(
  p_id uuid,
  p_postcode text,
  p_netbeheerder text,
  p_netvlak text,
  p_gecontracteerd_kw numeric,
  p_bron text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.aansluitingen a set
    postcode = nullif(upper(replace(btrim(coalesce(p_postcode, '')), ' ', '')), ''),
    netbeheerder = nullif(p_netbeheerder, ''),
    netvlak = nullif(p_netvlak, ''),
    gecontracteerd_kw = p_gecontracteerd_kw,
    netbeheerder_bron = case when nullif(p_netbeheerder, '') is null then null else p_bron end,
    bijgewerkt_op = now()
  where a.id = p_id
    and (a.klant_id in (select public.mijn_klant_ids()) or (select public.is_beheerder()));

  if not found then
    raise exception 'Aansluiting niet gevonden';
  end if;
end;
$$;
revoke all on function public.werk_netgegevens_bij(uuid, text, text, text, numeric, text) from public, anon;
grant execute on function public.werk_netgegevens_bij(uuid, text, text, text, numeric, text) to authenticated;

-- Verbruik per maand over de laatste 12 volledige maanden met meetdata,
-- in Nederlandse tijd. Daluren (voor het laag-kWh-tarief op laagspanning):
-- werkdagen 23-7 uur en het hele weekend; feestdagen tellen als werkdag.
-- security invoker: RLS van de ingelogde gebruiker geldt.
drop function if exists public.netkosten_maanden(uuid);
create function public.netkosten_maanden(p_aansluiting uuid)
returns table (maand date, afname_kwh numeric, afname_laag_kwh numeric, piek_kw numeric, kwartieren integer)
language sql
stable
security invoker
set search_path = ''
as $$
  with eind as (
    select date_trunc('month', (max(m.tijdstip) + interval '15 minutes') at time zone 'Europe/Amsterdam') as tot
    from public.meetwaarden m
    where m.aansluiting_id = p_aansluiting
  ),
  venster as (
    select (tot - interval '12 months') at time zone 'Europe/Amsterdam' as van,
           tot at time zone 'Europe/Amsterdam' as tot
    from eind
    where tot is not null
  )
  select
    date_trunc('month', m.tijdstip at time zone 'Europe/Amsterdam')::date as maand,
    sum(m.afname_kwh) as afname_kwh,
    coalesce(sum(m.afname_kwh) filter (
      where extract(isodow from m.tijdstip at time zone 'Europe/Amsterdam') >= 6
         or extract(hour from m.tijdstip at time zone 'Europe/Amsterdam') < 7
         or extract(hour from m.tijdstip at time zone 'Europe/Amsterdam') >= 23
    ), 0) as afname_laag_kwh,
    max(m.afname_kwh) * 4 as piek_kw,
    count(*)::integer as kwartieren
  from public.meetwaarden m
  cross join venster v
  where m.aansluiting_id = p_aansluiting
    and m.tijdstip >= v.van
    and m.tijdstip < v.tot
  group by 1
  order by 1;
$$;
revoke all on function public.netkosten_maanden(uuid) from public, anon;
grant execute on function public.netkosten_maanden(uuid) to authenticated;
