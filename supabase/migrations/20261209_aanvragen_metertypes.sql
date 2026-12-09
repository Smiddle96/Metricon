-- Offerteaanvraag: welke meters en eventueel EAN-codes (09-12-2026)
alter table public.aanvragen
  add column if not exists metertypes text check (char_length(metertypes) <= 100),
  add column if not exists ean text check (char_length(ean) <= 200);
