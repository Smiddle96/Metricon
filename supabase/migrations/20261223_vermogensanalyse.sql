-- Vermogensanalyse (congestieanalyse) per aansluiting of selectie (23-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261222_netkosten_periode.sql.
-- security invoker: RLS van de ingelogde gebruiker bepaalt welke meetdata meetelt.

-- Jaren met meetdata voor een selectie aansluitingen.
create or replace function public.meetjaren(p_aansluitingen uuid[])
returns table (jaar integer, kwartieren integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select extract(year from m.tijdstip at time zone 'Europe/Amsterdam')::integer, count(*)::integer
  from public.meetwaarden m
  where m.aansluiting_id = any(p_aansluitingen)
  group by 1
  order by 1;
$$;
revoke all on function public.meetjaren(uuid[]) from public, anon;
grant execute on function public.meetjaren(uuid[]) to authenticated;

-- Vermogensanalyse over een kalenderjaar. Vermogen per kwartier = kWh × 4; bij meer
-- aansluitingen opgeteld per kwartier (gelijktijdig). p_grens: grens in kW (meestal de
-- som van het gecontracteerd vermogen) voor overschrijdingen; null = geen grens.
create or replace function public.vermogensanalyse(p_aansluitingen uuid[], p_jaar integer, p_grens numeric)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with per_aansluiting as (
    select m.aansluiting_id, m.tijdstip, m.afname_kwh * 4 as kw, m.teruglevering_kwh * 4 as kw_terug
    from public.meetwaarden m
    where m.aansluiting_id = any(p_aansluitingen)
      and m.tijdstip >= make_timestamptz(p_jaar, 1, 1, 0, 0, 0, 'Europe/Amsterdam')
      and m.tijdstip < make_timestamptz(p_jaar + 1, 1, 1, 0, 0, 0, 'Europe/Amsterdam')
  ),
  reeks as (
    select tijdstip, sum(kw) as kw, sum(kw_terug) as kw_terug, tijdstip at time zone 'Europe/Amsterdam' as t
    from per_aansluiting
    group by tijdstip
  ),
  maanden as (
    select
      extract(month from t)::int as maand,
      max(kw) as piek,
      (array_agg(tijdstip order by kw desc, tijdstip))[1] as piek_moment,
      avg(kw) as gemiddeld,
      max(kw_terug) as piek_terug,
      count(*) filter (where p_grens is not null and kw > p_grens) as boven,
      coalesce(sum(kw - p_grens) filter (where p_grens is not null and kw > p_grens), 0) / 4 as boven_kwh,
      count(*) as kwartieren
    from reeks
    group by 1
  ),
  uur_maand as (
    select extract(month from t)::int as maand, extract(hour from t)::int as uur, max(kw) as piek, avg(kw) as gemiddeld
    from reeks
    group by 1, 2
  )
  select jsonb_build_object(
    'kwartieren', (select count(*) from reeks),
    'piek', (select max(kw) from reeks),
    'piekMoment', (select tijdstip from reeks order by kw desc, tijdstip limit 1),
    'gemiddeld', (select avg(kw) from reeks),
    'piekTerug', (select max(kw_terug) from reeks),
    'kwh', (select sum(kw) / 4 from reeks),
    'somIndividuelePieken', (select sum(p) from (select max(kw) as p from per_aansluiting group by aansluiting_id) x),
    'boven', (select count(*) from reeks where p_grens is not null and kw > p_grens),
    'bovenKwh', (select coalesce(sum(kw - p_grens), 0) / 4 from reeks where p_grens is not null and kw > p_grens),
    'duurkromme', (
      select to_jsonb(percentile_disc((select array_agg(g / 200.0 order by g) from generate_series(0, 200) g)) within group (order by kw))
      from reeks
    ),
    'maanden', (select coalesce(jsonb_agg(to_jsonb(x) order by x.maand), '[]'::jsonb) from maanden x),
    'uurMaand', (select coalesce(jsonb_agg(jsonb_build_array(maand, uur, round(piek, 1), round(gemiddeld, 1)) order by maand, uur), '[]'::jsonb) from uur_maand),
    'top', (select coalesce(jsonb_agg(jsonb_build_object('tijdstip', tijdstip, 'kw', kw) order by kw desc), '[]'::jsonb)
            from (select tijdstip, kw from reeks order by kw desc, tijdstip limit 10) t)
  );
$$;
revoke all on function public.vermogensanalyse(uuid[], integer, numeric) from public, anon;
grant execute on function public.vermogensanalyse(uuid[], integer, numeric) to authenticated;
