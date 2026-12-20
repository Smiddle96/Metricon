-- Tijdsafhankelijke transporttarieven: wegingsfactor per kwartier (20-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261217_netkosten.sql.
--
-- Wegingsfactoren volgens het ontwerp-codebesluit van de ACM (8 oktober 2026,
-- ingang 1 januari 2028). Het besluit is nog niet definitief: pas deze functie
-- aan als het definitieve besluit afwijkt. Dezelfde regels staan in
-- src/lib/netkosten/tdtm.ts; houd die twee gelijk.

-- Nationale feestdagen die als weekenddag tellen (aanname, zie tdtm.ts):
-- Nieuwjaarsdag, Eerste en Tweede Paasdag, Koningsdag, Bevrijdingsdag (elke
-- vijf jaar), Hemelvaartsdag, Eerste en Tweede Pinksterdag, Eerste en Tweede Kerstdag.
create or replace function public.nl_feestdag(p_dag date)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  j int := extract(year from p_dag)::int;
  a int; b int; c int; d int; e int; f int; g int; h int; i int; k int; l int; m int;
  pasen date;
  koningsdag date;
begin
  -- Datum van Pasen (Gregoriaanse kalender, anonieme algoritme)
  a := j % 19; b := j / 100; c := j % 100; d := b / 4; e := b % 4;
  f := (b + 8) / 25; g := (b - f + 1) / 3;
  h := (19 * a + b - d - g + 15) % 30;
  i := c / 4; k := c % 4;
  l := (32 + 2 * e + 2 * i - h - k) % 7;
  m := (a + 11 * h + 22 * l) / 451;
  pasen := make_date(j, (h + l - 7 * m + 114) / 31, ((h + l - 7 * m + 114) % 31) + 1);
  koningsdag := make_date(j, 4, 27);
  if extract(isodow from koningsdag) = 7 then koningsdag := koningsdag - 1; end if;

  return p_dag in (
    make_date(j, 1, 1), pasen, pasen + 1, koningsdag, pasen + 39, pasen + 49, pasen + 50,
    make_date(j, 12, 25), make_date(j, 12, 26)
  ) or (p_dag = make_date(j, 5, 5) and j % 5 = 0);
end;
$$;

-- Wegingsfactor (0,10 / 0,25 / 0,58 / 0,82 / 1,00) voor een uur in Nederlandse tijd.
-- p_vrij: weekend of feestdag.
-- Zonder "set search_path", zodat Postgres de functie in de query kan inlinen
-- (ze gebruikt geen tabellen of andere functies).
create or replace function public.tdtm_factor_lokaal(p_maand int, p_uur int, p_vrij boolean)
returns numeric
language sql
immutable
parallel safe
as $$
  select case
    when p_maand in (11, 12, 1, 2) then
      case when not p_vrij then
        case when p_uur <= 6 then 0.58 when p_uur = 7 then 0.82 when p_uur <= 9 then 1.00 when p_uur <= 11 then 0.82
             when p_uur <= 14 then 0.58 when p_uur = 15 then 0.82 when p_uur <= 21 then 1.00 else 0.82 end
      else
        case when p_uur <= 16 then 0.58 when p_uur <= 20 then 0.82 else 0.58 end
      end
    when p_maand in (3, 4, 9, 10) then
      case when not p_vrij then
        case when p_uur <= 10 then 0.58 when p_uur <= 15 then 0.25 when p_uur <= 18 then 0.58 else 0.82 end
      else
        case when p_uur <= 8 then 0.58 when p_uur = 9 then 0.25 when p_uur <= 15 then 0.10 when p_uur <= 17 then 0.25 else 0.58 end
      end
    else
      case when not p_vrij then
        case when p_uur <= 8 then 0.58 when p_uur <= 12 then 0.25 when p_uur <= 14 then 0.10 when p_uur <= 18 then 0.25
             when p_uur <= 20 then 0.58 else 0.82 end
      else
        case when p_uur <= 6 then 0.58 when p_uur <= 8 then 0.25 when p_uur <= 17 then 0.10 when p_uur <= 19 then 0.25 else 0.58 end
      end
  end;
$$;

-- Wegingsfactor voor het kwartier dat op p_tijdstip begint.
create or replace function public.tdtm_factor(p_tijdstip timestamptz)
returns numeric
language sql
stable
set search_path = ''
as $$
  select public.tdtm_factor_lokaal(
    extract(month from l.t)::int,
    extract(hour from l.t)::int,
    extract(isodow from l.t) >= 6 or public.nl_feestdag(l.t::date)
  )
  from (select p_tijdstip at time zone 'Europe/Amsterdam' as t) l;
$$;

-- Netkosten per maand (laatste 12 volledige maanden), nu ook met de gewogen
-- piek en het verbruik per wegingsfactor. Vervangt de versie van 17-12-2026.
drop function if exists public.netkosten_maanden(uuid);
create function public.netkosten_maanden(p_aansluiting uuid)
returns table (
  maand date,
  afname_kwh numeric,
  afname_laag_kwh numeric,
  piek_kw numeric,
  piek_moment timestamptz,
  gewogen_piek_kw numeric,
  gewogen_piek_moment timestamptz,
  kwh_f010 numeric,
  kwh_f025 numeric,
  kwh_f058 numeric,
  kwh_f082 numeric,
  kwh_f100 numeric,
  kwartieren integer
)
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
  ),
  feestdagen as (
    select d::date as dag
    from venster v, generate_series((v.van at time zone 'Europe/Amsterdam')::date, (v.tot at time zone 'Europe/Amsterdam')::date, interval '1 day') d
    where public.nl_feestdag(d::date)
  ),
  lokaal as (
    select m.tijdstip, m.afname_kwh, m.tijdstip at time zone 'Europe/Amsterdam' as t
    from public.meetwaarden m
    cross join venster v
    where m.aansluiting_id = p_aansluiting
      and m.tijdstip >= v.van
      and m.tijdstip < v.tot
  ),
  kw as (
    select
      date_trunc('month', l.t)::date as maand,
      l.tijdstip,
      l.afname_kwh,
      (extract(isodow from l.t) >= 6 or extract(hour from l.t) < 7 or extract(hour from l.t) >= 23) as dal,
      public.tdtm_factor_lokaal(
        extract(month from l.t)::int,
        extract(hour from l.t)::int,
        extract(isodow from l.t) >= 6 or f.dag is not null
      ) as factor
    from lokaal l
    left join feestdagen f on f.dag = l.t::date
  )
  select
    maand,
    sum(afname_kwh),
    coalesce(sum(afname_kwh) filter (where dal), 0),
    max(afname_kwh) * 4,
    (array_agg(tijdstip order by afname_kwh desc, tijdstip))[1],
    max(afname_kwh * factor) * 4,
    (array_agg(tijdstip order by afname_kwh * factor desc, tijdstip))[1],
    coalesce(sum(afname_kwh) filter (where factor = 0.10), 0),
    coalesce(sum(afname_kwh) filter (where factor = 0.25), 0),
    coalesce(sum(afname_kwh) filter (where factor = 0.58), 0),
    coalesce(sum(afname_kwh) filter (where factor = 0.82), 0),
    coalesce(sum(afname_kwh) filter (where factor = 1.00), 0),
    count(*)::integer
  from kw
  group by maand
  order by maand;
$$;
revoke all on function public.netkosten_maanden(uuid) from public, anon;
grant execute on function public.netkosten_maanden(uuid) to authenticated;
