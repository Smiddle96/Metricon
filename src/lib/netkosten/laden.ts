import type { SupabaseClient } from "@supabase/supabase-js";
import { berekenNetkosten, kostenPerMaand, TARIEFJAREN, type MaandKosten, type Netkosten } from "./rekenen";
import { schatTdtm, type TdtmMaand, type TdtmUitkomst } from "./tdtm";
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
  capaciteitKw: number | null;
  terugKw: number | null;
  uitCodeboek: boolean;
  maanden: (TdtmMaand & { kwartieren?: number })[];
  /** Database levert gewogen pieken (migratie 20261220_tdtm.sql uitgevoerd). */
  tdtm: boolean;
};

type MaandRij = {
  maand: string;
  afname_kwh: number;
  afname_laag_kwh: number;
  piek_kw: number;
  piek_moment?: string;
  gewogen_piek_kw?: number;
  gewogen_piek_moment?: string;
  kwh_f010?: number;
  kwh_f025?: number;
  kwh_f058?: number;
  kwh_f082?: number;
  kwh_f100?: number;
  kwartieren?: number;
};

/** Aansluitingen met netgegevens en verbruik van de laatste 12 maanden (RLS geldt). */
export async function laadNetkostenAansluitingen(
  supabase: SupabaseClient,
  alleenId?: string,
  /** "periode": alle maanden met meetdata; "twaalf": laatste 12 volledige maanden (voor 2028). */
  bron: "periode" | "twaalf" = "twaalf",
): Promise<{ lijst: NetkostenAansluiting[]; migratieNodig?: boolean; fout?: boolean }> {
  let q = supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, adres, postcode, netbeheerder, netvlak, gecontracteerd_kw, netbeheerder_bron, aansluitcapaciteit_kw, gecontracteerd_terug_kw")
    .order("aangemaakt_op");
  if (alleenId) q = q.eq("id", alleenId);
  const { data, error } = await q;
  if (error) return error.code === "42703" ? { lijst: [], migratieNodig: true } : { lijst: [], fout: true };

  const lijst = await Promise.all(
    (data ?? []).map(async (a) => {
      const { data: rijen } = await supabase.rpc(bron === "periode" ? "netkosten_alle_maanden" : "netkosten_maanden", { p_aansluiting: a.id });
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
        capaciteitKw: a.aansluitcapaciteit_kw == null ? null : Number(a.aansluitcapaciteit_kw),
        terugKw: a.gecontracteerd_terug_kw == null ? null : Number(a.gecontracteerd_terug_kw),
        uitCodeboek: a.netbeheerder_bron === "eancodeboek",
        maanden: ((rijen ?? []) as MaandRij[]).map((r) => ({
          maand: String(r.maand).slice(0, 10),
          kwh: Number(r.afname_kwh),
          kwhLaag: Number(r.afname_laag_kwh),
          piekKw: Number(r.piek_kw),
          piekMoment: r.piek_moment ?? null,
          gewogenPiekKw: Number(r.gewogen_piek_kw ?? NaN),
          gewogenPiekMoment: r.gewogen_piek_moment ?? null,
          kwartieren: r.kwartieren == null ? undefined : Number(r.kwartieren),
          kwhPerFactor: {
            f010: Number(r.kwh_f010 ?? 0),
            f025: Number(r.kwh_f025 ?? 0),
            f058: Number(r.kwh_f058 ?? 0),
            f082: Number(r.kwh_f082 ?? 0),
            f100: Number(r.kwh_f100 ?? 0),
          },
        })),
        tdtm: ((rijen ?? []) as MaandRij[]).length > 0 && ((rijen ?? []) as MaandRij[]).every((r) => r.gewogen_piek_kw != null),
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

/** Laatste tariefjaar waarvoor deze netbeheerder tarieven heeft: basis voor de schatting 2028. */
export const BASISJAAR = TARIEFJAREN[TARIEFJAREN.length - 1];

export function tdtmVan(a: NetkostenAansluiting): TdtmUitkomst | null {
  if (!a.tdtm || !a.netbeheerder || !a.netvlak) return null;
  return schatTdtm({ netbeheerder: a.netbeheerder, netvlak: a.netvlak, basisjaar: BASISJAAR, maanden: a.maanden, gecontracteerdKw: a.gecontracteerdKw });
}

export type TdtmSom = { basisjaar: number; nu: number; scenario: { naam: string; totaal: number }[] };

/** Optellen van schattingen; null als er één ontbreekt. */
export function telTdtmOp(lijst: (TdtmUitkomst | null)[]): TdtmSom | null {
  if (!lijst.length || lijst.some((x) => !x)) return null;
  const l = lijst as TdtmUitkomst[];
  return {
    basisjaar: l[0].basisjaar,
    nu: l.reduce((s, x) => s + x.nu, 0),
    scenario: l[0].scenario.map((sc, i) => ({ naam: sc.naam, totaal: l.reduce((s, x) => s + x.scenario[i].totaal, 0) })),
  };
}


export function periodeKosten(a: NetkostenAansluiting): (MaandKosten | null)[] {
  if (!a.netbeheerder || !a.netvlak) return a.maanden.map(() => null);
  return kostenPerMaand({ netbeheerder: a.netbeheerder, netvlak: a.netvlak, maanden: a.maanden, gecontracteerdKw: a.gecontracteerdKw });
}

/** Optellen per maand over aansluitingen (alleen maanden met een uitkomst). */
export function telMaandenOp(lijst: (MaandKosten | null)[][]): MaandKosten[] {
  const per = new Map<string, MaandKosten>();
  for (const k of lijst.flat()) {
    if (!k) continue;
    const s = per.get(k.maand);
    if (!s) per.set(k.maand, { ...k });
    else {
      s.vastrecht += k.vastrecht;
      s.kwContract += k.kwContract;
      s.kwMax += k.kwMax;
      s.kwh += k.kwh;
      s.totaal += k.totaal;
      s.volledig = s.volledig && k.volledig;
    }
  }
  return [...per.values()].sort((x, y) => x.maand.localeCompare(y.maand));
}
