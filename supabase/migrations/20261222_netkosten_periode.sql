-- Netkosten over alle beschikbare meetdata, per maand (22-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261221_tdtm_feestdagen.sql.
-- Daluren (laag-kWh-tarief laagspanning): werkdagen 23-7 uur en het weekend.
-- security invoker: RLS van de ingelogde gebruiker geldt.
create or replace function public.netkosten_alle_maanden(p_aansluiting uuid)
returns table (maand date, afname_kwh numeric, afname_laag_kwh numeric, piek_kw numeric, piek_moment timestamptz, kwartieren integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    date_trunc('month', l.t)::date as maand,
    sum(l.afname_kwh),
    coalesce(sum(l.afname_kwh) filter (where extract(isodow from l.t) >= 6 or extract(hour from l.t) < 7 or extract(hour from l.t) >= 23), 0),
    max(l.afname_kwh) * 4,
    (array_agg(l.tijdstip order by l.afname_kwh desc, l.tijdstip))[1],
    count(*)::integer
  from (
    select m.tijdstip, m.afname_kwh, m.tijdstip at time zone 'Europe/Amsterdam' as t
    from public.meetwaarden m
    where m.aansluiting_id = p_aansluiting
  ) l
  group by 1
  order by 1;
$$;
revoke all on function public.netkosten_alle_maanden(uuid) from public, anon;
grant execute on function public.netkosten_alle_maanden(uuid) to authenticated;
