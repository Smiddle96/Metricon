import type { SupabaseClient } from "@supabase/supabase-js";
import { berekenNetkosten, TARIEFJAREN, type MaandVerbruik, type Netkosten } from "./rekenen";
import { isNetbeheerder, isNetvlak, type NetbeheerderCode, type Netvlak } from "./typen";

export type NetkostenAansluiting = {
  id: string;
  ean: string;
  naam: string | null;
  kenmerk: string | null;
  adres: string | null;
  postcode: string | null;
  netbeheerder: NetbeheerderCode | null;
  netvlak: Netvlak | null;
  gecontracteerdKw: number | null;
  uitCodeboek: boolean;
  maanden: MaandVerbruik[];
};

type MaandRij = { maand: string; afname_kwh: number; afname_laag_kwh: number; piek_kw: number };

/** Aansluitingen met netgegevens en verbruik van de laatste 12 maanden (RLS geldt). */
export async function laadNetkostenAansluitingen(
  supabase: SupabaseClient,
  alleenId?: string,
): Promise<{ lijst: NetkostenAansluiting[]; migratieNodig?: boolean; fout?: boolean }> {
  let q = supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, adres, postcode, netbeheerder, netvlak, gecontracteerd_kw, netbeheerder_bron")
    .order("aangemaakt_op");
  if (alleenId) q = q.eq("id", alleenId);
  const { data, error } = await q;
  if (error) return error.code === "42703" ? { lijst: [], migratieNodig: true } : { lijst: [], fout: true };

  const lijst = await Promise.all(
    (data ?? []).map(async (a) => {
      const { data: rijen } = await supabase.rpc("netkosten_maanden", { p_aansluiting: a.id });
      return {
        id: a.id,
        ean: a.ean,
        naam: a.naam,
        kenmerk: a.kenmerk,
        adres: a.adres,
        postcode: a.postcode,
        netbeheerder: isNetbeheerder(a.netbeheerder) ? a.netbeheerder : null,
        netvlak: isNetvlak(a.netvlak) ? a.netvlak : null,
        gecontracteerdKw: a.gecontracteerd_kw == null ? null : Number(a.gecontracteerd_kw),
        uitCodeboek: a.netbeheerder_bron === "eancodeboek",
        maanden: ((rijen ?? []) as MaandRij[]).map((r) => ({
          maand: String(r.maand).slice(0, 10),
          kwh: Number(r.afname_kwh),
          kwhLaag: Number(r.afname_laag_kwh),
          piekKw: Number(r.piek_kw),
        })),
      } satisfies NetkostenAansluiting;
    }),
  );
  return { lijst };
}

export function kostenPerJaar(a: NetkostenAansluiting): (Netkosten | null)[] {
  if (!a.netbeheerder || !a.netvlak || !a.maanden.length) return TARIEFJAREN.map(() => null);
  return TARIEFJAREN.map((jaar) =>
    berekenNetkosten({ netbeheerder: a.netbeheerder!, netvlak: a.netvlak!, jaar, maanden: a.maanden, gecontracteerdKw: a.gecontracteerdKw }),
  );
}

export type Netkostenreeksen = { totaal: (number | null)[]; kwMax: (number | null)[]; kwContract: (number | null)[]; heeftKwMax: boolean };

const deel = (k: Netkosten | null, c: "kwMax" | "kwContract") => (k ? k.regels.find((r) => r.component === c)?.bedrag ?? null : null);

/** Reeksen per tariefjaar voor één aansluiting. */
export function reeksenVan(kosten: (Netkosten | null)[]): Netkostenreeksen {
  const kwMax = kosten.map((k) => deel(k, "kwMax"));
  return { totaal: kosten.map((k) => k?.totaal ?? null), kwMax, kwContract: kosten.map((k) => deel(k, "kwContract")), heeftKwMax: kwMax.some((v) => v != null) };
}

/** Optellen over aansluitingen; alleen jaren waarin elke aansluiting een uitkomst heeft. */
export function telOp(lijst: Netkostenreeksen[]): Netkostenreeksen {
  const som = (sleutel: "totaal" | "kwMax" | "kwContract", alleTotaal: boolean) =>
    TARIEFJAREN.map((_, j) => {
      if (!lijst.length || lijst.some((r) => r.totaal[j] == null)) return null;
      if (!alleTotaal) return lijst.reduce((s, r) => s + (r[sleutel][j] ?? 0), 0);
      return lijst.reduce((s, r) => s + r[sleutel][j]!, 0);
    });
  return { totaal: som("totaal", true), kwMax: som("kwMax", false), kwContract: som("kwContract", false), heeftKwMax: lijst.some((r) => r.heeftKwMax) };
}
