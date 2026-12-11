-- Metertype MLOEA (meerdere leveranciers op één aansluiting) toevoegen.

do $$
declare r record;
begin
  for r in
    select con.conrelid::regclass as tabel, con.conname
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.aansluitingen'::regclass, 'public.prijzen'::regclass)
      and pg_get_constraintdef(con.oid) like '%metertype%'
  loop
    execute format('alter table %s drop constraint %I', r.tabel, r.conname);
  end loop;
end $$;

alter table public.aansluitingen
  add constraint aansluitingen_metertype_check
  check (metertype in ('hoofdmeter', 'tussenmeter', 'brutoproductiemeter', 'mloea'));

alter table public.prijzen
  add constraint prijzen_metertype_check
  check (metertype in ('hoofdmeter', 'tussenmeter', 'brutoproductiemeter', 'mloea'));
