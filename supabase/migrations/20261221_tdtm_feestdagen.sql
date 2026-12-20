-- Feestdagen voor de tijdsafhankelijke transporttarieven (21-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261220_tdtm.sql.
--
-- De ACM noemt "officiële Nederlandse feestdagen" als niet-werkdag. We volgen de
-- algemeen erkende feestdagen uit artikel 3 van de Algemene termijnenwet: daarin staat
-- 5 mei elk jaar (niet alleen in lustrumjaren). Goede Vrijdag telt niet mee.
-- Zelfde regels als feestdagen() in src/lib/netkosten/tdtm.ts.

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
    , make_date(j, 5, 5)
  );
end;
$$;

