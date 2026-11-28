-- Aanmeldingen via metricon.nu (uitgevoerd in Supabase SQL editor op 28-11-2026)
create table if not exists public.aanvragen (
  id uuid primary key default gen_random_uuid(),
  aangemaakt_op timestamptz not null default now(),
  naam text not null check (char_length(naam) <= 200),
  bedrijf text not null check (char_length(bedrijf) <= 200),
  email text not null check (char_length(email) <= 320),
  telefoon text check (char_length(telefoon) <= 50),
  aansluitingen text check (char_length(aansluitingen) <= 20),
  bericht text check (char_length(bericht) <= 4000),
  bron text check (char_length(bron) <= 50),
  status text not null default 'nieuw'
);

alter table public.aanvragen enable row level security;

-- Bezoekers mogen alleen een aanvraag toevoegen, niet lezen, wijzigen of verwijderen.
drop policy if exists "Bezoekers mogen een aanvraag indienen" on public.aanvragen;
create policy "Bezoekers mogen een aanvraag indienen"
  on public.aanvragen for insert
  to anon, authenticated
  with check (status = 'nieuw');

grant insert on public.aanvragen to anon, authenticated;
