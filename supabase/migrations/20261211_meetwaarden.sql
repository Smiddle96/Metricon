-- Meetwaarden per kwartier en een functie om ze per periode op te halen (11-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261210_beheer_klanten_offertes.sql.

create table if not exists public.meetwaarden (
  aansluiting_id uuid not null references public.aansluitingen(id) on delete cascade,
  tijdstip timestamptz not null, -- begin van het kwartier
  afname_kwh numeric(12, 3) not null default 0 check (afname_kwh >= 0),
  teruglevering_kwh numeric(12, 3) not null default 0 check (teruglevering_kwh >= 0),
  primary key (aansluiting_id, tijdstip)
);

alter table public.meetwaarden enable row level security;

drop policy if exists "Beheerders beheren meetwaarden" on public.meetwaarden;
create policy "Beheerders beheren meetwaarden" on public.meetwaarden
  for all to authenticated
  using ((select public.is_beheerder())) with check ((select public.is_beheerder()));

drop policy if exists "Klant leest eigen meetwaarden" on public.meetwaarden;
create policy "Klant leest eigen meetwaarden" on public.meetwaarden
  for select to authenticated
  using (aansluiting_id in (
    select a.id from public.aansluitingen a where a.klant_id in (select public.mijn_klant_ids())
  ));

grant select on public.meetwaarden to authenticated;
grant insert, update, delete on public.meetwaarden to authenticated; -- alleen beheerders via policy

-- Meetreeks voor een periode, per kwartier, uur, dag of maand (Nederlandse tijd).
-- security invoker: de rechten (RLS) van de ingelogde gebruiker gelden.
-- piek_kw / basis_kw: hoogste en laagste kwartierafname in de groep, omgerekend naar kW.
drop function if exists public.meetreeks(uuid, timestamptz, timestamptz, text);
create function public.meetreeks(
  p_aansluiting uuid,
  p_van timestamptz,
  p_tot timestamptz,
  p_resolutie text default 'kwartier'
)
returns table (
  moment timestamptz,
  afname_kwh numeric,
  teruglevering_kwh numeric,
  piek_kw numeric,
  piek_moment timestamptz,
  basis_kw numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    case p_resolutie
      when 'kwartier' then m.tijdstip
      else date_trunc(
             case p_resolutie when 'uur' then 'hour' when 'dag' then 'day' when 'maand' then 'month' else 'day' end,
             m.tijdstip at time zone 'Europe/Amsterdam'
           ) at time zone 'Europe/Amsterdam'
    end as moment,
    sum(m.afname_kwh) as afname_kwh,
    sum(m.teruglevering_kwh) as teruglevering_kwh,
    max(m.afname_kwh) * 4 as piek_kw,
    (array_agg(m.tijdstip order by m.afname_kwh desc, m.tijdstip))[1] as piek_moment,
    min(m.afname_kwh) * 4 as basis_kw
  from public.meetwaarden m
  where m.aansluiting_id = p_aansluiting
    and m.tijdstip >= p_van
    and m.tijdstip < p_tot
  group by 1
  order by 1;
$$;

revoke all on function public.meetreeks(uuid, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.meetreeks(uuid, timestamptz, timestamptz, text) to authenticated;
