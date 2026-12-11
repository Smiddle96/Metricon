-- Persoonlijke omgeving: eigen gegevens wijzigen, contractdocumenten,
-- weekprofiel en jaarniveau in meetreeks (11-12-2026)
-- Uitvoeren in de Supabase SQL editor, na 20261211_meetwaarden.sql.

-- ---------------------------------------------------------------------------
-- 1. Meetreeks ook per jaar
-- ---------------------------------------------------------------------------
create or replace function public.meetreeks(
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
             case p_resolutie when 'uur' then 'hour' when 'dag' then 'day' when 'maand' then 'month'
                              when 'jaar' then 'year' else 'day' end,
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

-- ---------------------------------------------------------------------------
-- 2. Gemiddeld weekprofiel: per weekdag (1 = maandag) en kwartier van de dag
-- ---------------------------------------------------------------------------
create or replace function public.weekprofiel(
  p_aansluiting uuid,
  p_van timestamptz,
  p_tot timestamptz
)
returns table (
  weekdag integer,
  kwartier integer,
  afname_kw numeric,
  teruglevering_kw numeric,
  aantal integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    extract(isodow from x.t)::integer as weekdag,
    (extract(hour from x.t) * 4 + extract(minute from x.t) / 15)::integer as kwartier,
    avg(x.afname) * 4 as afname_kw,
    avg(x.terug) * 4 as teruglevering_kw,
    count(*)::integer as aantal
  from (
    select m.tijdstip at time zone 'Europe/Amsterdam' as t, m.afname_kwh as afname, m.teruglevering_kwh as terug
    from public.meetwaarden m
    where m.aansluiting_id = p_aansluiting and m.tijdstip >= p_van and m.tijdstip < p_tot
  ) x
  group by 1, 2
  order by 1, 2;
$$;

revoke all on function public.weekprofiel(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.weekprofiel(uuid, timestamptz, timestamptz) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Eigen gegevens wijzigen (alleen deze velden, alleen het eigen bedrijf)
-- ---------------------------------------------------------------------------
create or replace function public.werk_mijn_gegevens_bij(
  p_bedrijfsnaam text,
  p_kvk text,
  p_btw_nummer text,
  p_factuur_email text,
  p_straat text,
  p_postcode text,
  p_plaats text,
  p_naam text,
  p_telefoon text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_klant uuid;
begin
  select c.klant_id into v_klant from public.contactpersonen c where c.user_id = (select auth.uid());
  if v_klant is null then
    raise exception 'Geen klantgegevens gekoppeld aan dit account';
  end if;

  update public.klanten set
    bedrijfsnaam = p_bedrijfsnaam,
    kvk = nullif(p_kvk, ''),
    btw_nummer = nullif(p_btw_nummer, ''),
    factuur_email = nullif(p_factuur_email, ''),
    straat = nullif(p_straat, ''),
    postcode = nullif(p_postcode, ''),
    plaats = nullif(p_plaats, '')
  where id = v_klant;

  update public.contactpersonen set
    naam = p_naam,
    telefoon = nullif(p_telefoon, '')
  where user_id = (select auth.uid());
end;
$$;

revoke all on function public.werk_mijn_gegevens_bij(text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.werk_mijn_gegevens_bij(text, text, text, text, text, text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Contracten: document en leesrecht op de bijbehorende offerte
-- ---------------------------------------------------------------------------
alter table public.contracten
  add column if not exists document_pad text check (char_length(document_pad) <= 500);

drop policy if exists "Klant leest offerte van eigen contract" on public.offertes;
create policy "Klant leest offerte van eigen contract" on public.offertes
  for select to authenticated
  using (id in (
    select c.offerte_id from public.contracten c where c.klant_id in (select public.mijn_klant_ids())
  ));

-- Privé-opslag voor getekende contracten: map per klant, <klant_id>/<bestand>.pdf
insert into storage.buckets (id, name, public)
values ('contracten', 'contracten', false)
on conflict (id) do nothing;

drop policy if exists "Klant leest eigen contractdocumenten" on storage.objects;
create policy "Klant leest eigen contractdocumenten" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'contracten'
    and (storage.foldername(name))[1] in (select k::text from public.mijn_klant_ids() k)
  );

drop policy if exists "Beheerders beheren contractdocumenten" on storage.objects;
create policy "Beheerders beheren contractdocumenten" on storage.objects
  for all to authenticated
  using (bucket_id = 'contracten' and (select public.is_beheerder()))
  with check (bucket_id = 'contracten' and (select public.is_beheerder()));
