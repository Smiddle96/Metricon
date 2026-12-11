-- Eigen naam en kenmerk per aansluiting, door de klant zelf te beheren.

alter table public.aansluitingen
  add column if not exists naam text check (char_length(naam) <= 80),
  add column if not exists kenmerk text check (char_length(kenmerk) <= 80);

-- Klant wijzigt alleen naam en kenmerk van een eigen aansluiting (beheerder: alle).
create or replace function public.werk_aansluiting_bij(p_id uuid, p_naam text, p_kenmerk text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if char_length(coalesce(p_naam, '')) > 80 or char_length(coalesce(p_kenmerk, '')) > 80 then
    raise exception 'Naam en kenmerk mogen maximaal 80 tekens zijn';
  end if;

  update public.aansluitingen a set
    naam = nullif(btrim(p_naam), ''),
    kenmerk = nullif(btrim(p_kenmerk), ''),
    bijgewerkt_op = now()
  where a.id = p_id
    and (a.klant_id in (select public.mijn_klant_ids()) or (select public.is_beheerder()));

  if not found then
    raise exception 'Aansluiting niet gevonden';
  end if;
end;
$$;
revoke all on function public.werk_aansluiting_bij(uuid, text, text) from public, anon;
grant execute on function public.werk_aansluiting_bij(uuid, text, text) to authenticated;
