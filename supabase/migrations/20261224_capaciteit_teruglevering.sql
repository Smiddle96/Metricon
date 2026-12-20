-- Aansluitcapaciteit en teruglevering in de congestieanalyse (24-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261223_vermogensanalyse.sql.

alter table public.aansluitingen
  add column if not exists aansluitcapaciteit_kw numeric(10, 1) check (aansluitcapaciteit_kw > 0),
  add column if not exists gecontracteerd_terug_kw numeric(10, 1) check (gecontracteerd_terug_kw > 0);

-- Netgegevens bijwerken, nu ook met fysieke aansluitcapaciteit en gecontracteerd
-- vermogen voor teruglevering. Vervangt de versie van 17-12-2026.
drop function if exists public.werk_netgegevens_bij(uuid, text, text, text, numeric, text);
create or replace function public.werk_netgegevens_bij(
  p_id uuid,
  p_postcode text,
  p_netbeheerder text,
  p_netvlak text,
  p_gecontracteerd_kw numeric,
  p_bron text,
  p_aansluitcapaciteit_kw numeric default null,
  p_gecontracteerd_terug_kw numeric default null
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
    aansluitcapaciteit_kw = p_aansluitcapaciteit_kw,
    gecontracteerd_terug_kw = p_gecontracteerd_terug_kw,
    bijgewerkt_op = now()
  where a.id = p_id
    and (a.klant_id in (select public.mijn_klant_ids()) or (select public.is_beheerder()));

  if not found then
    raise exception 'Aansluiting niet gevonden';
  end if;
end;
$$;
revoke all on function public.werk_netgegevens_bij(uuid, text, text, text, numeric, text, numeric, numeric) from public, anon;
grant execute on function public.werk_netgegevens_bij(uuid, text, text, text, numeric, text, numeric, numeric) to authenticated;

-- Vermogensanalyse voor afname of teruglevering. p_richting: 'afname' of 'teruglevering'.
-- 'piekAnder' en 'piek_ander' geven de piek in de andere richting.
-- Vervangt de versie van 23-12-2026.
drop function if exists public.vermogensanalyse(uuid[], integer, numeric);
create or replace function public.vermogensanalyse(p_aansluitingen uuid[], p_jaar integer, p_grens numeric, p_richting text default 'afname')
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with per_aansluiting as (
    select
      m.aansluiting_id,
      m.tijdstip,
      case when p_richting = 'teruglevering' then m.teruglevering_kwh else m.afname_kwh end * 4 as kw,
      case when p_richting = 'teruglevering' then m.afname_kwh else m.teruglevering_kwh end * 4 as kw_ander
    from public.meetwaarden m
    where m.aansluiting_id = any(p_aansluitingen)
      and m.tijdstip >= make_timestamptz(p_jaar, 1, 1, 0, 0, 0, 'Europe/Amsterdam')
      and m.tijdstip < make_timestamptz(p_jaar + 1, 1, 1, 0, 0, 0, 'Europe/Amsterdam')
  ),
  reeks as (
    select tijdstip, sum(kw) as kw, sum(kw_ander) as kw_ander, tijdstip at time zone 'Europe/Amsterdam' as t
    from per_aansluiting
    group by tijdstip
  ),
  maanden as (
    select
      extract(month from t)::int as maand,
      max(kw) as piek,
      (array_agg(tijdstip order by kw desc, tijdstip))[1] as piek_moment,
      avg(kw) as gemiddeld,
      max(kw_ander) as piek_ander,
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
    'richting', p_richting,
    'kwartieren', (select count(*) from reeks),
    'piek', (select max(kw) from reeks),
    'piekMoment', (select tijdstip from reeks order by kw desc, tijdstip limit 1),
    'gemiddeld', (select avg(kw) from reeks),
    'piekAnder', (select max(kw_ander) from reeks),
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
revoke all on function public.vermogensanalyse(uuid[], integer, numeric, text) from public, anon;
grant execute on function public.vermogensanalyse(uuid[], integer, numeric, text) to authenticated;
