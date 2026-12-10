"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid, vereisBeheerder } from "@/lib/beheer/toegang";
import {
  AANVRAAG_STATUSSEN,
  LOOPTIJDEN,
  MEETWIJZEN,
  METERTYPES,
  VERMOGENSKLASSEN,
  isEen,
} from "@/lib/beheer/constanten";
import {
  berekenOfferte,
  regelsUitAanvraag,
  type Prijs,
  type RegelInvoer,
} from "@/lib/beheer/prijsregels";

const BEWERKBAAR = ["concept", "ter_controle", "afgewezen"];

async function haalPrijzen(supabase: Awaited<ReturnType<typeof vereisBeheerder>>["supabase"]) {
  const { data, error } = await supabase
    .from("prijzen")
    .select("metertype, vermogensklasse, meetwijze, looptijd_jaren, maandprijs, realtime_toeslag, voorlopig, geldig_vanaf, geldig_tot");
  if (error) throw new Error(`Prijzen ophalen mislukt: ${error.message}`);
  // numeric komt als string of number terug; altijd naar number.
  return (data ?? []).map((p) => ({
    ...p,
    maandprijs: Number(p.maandprijs),
    realtime_toeslag: p.realtime_toeslag === null ? null : Number(p.realtime_toeslag),
  })) as Prijs[];
}

function looptijdUit(form: FormData) {
  const n = Number(form.get("looptijd_jaren"));
  return (LOOPTIJDEN as readonly number[]).includes(n) ? n : 5;
}

export async function wijzigAanvraag(form: FormData) {
  const { supabase } = await vereisBeheerder();
  const id = form.get("id");
  const status = form.get("status");
  if (!isUuid(id) || !isEen(AANVRAAG_STATUSSEN, status)) throw new Error("Ongeldige invoer.");
  const notitie = String(form.get("interne_notitie") ?? "").trim().slice(0, 4000);

  const { error } = await supabase
    .from("aanvragen")
    .update({ status, interne_notitie: notitie || null })
    .eq("id", id);
  if (error) throw new Error(`Opslaan mislukt: ${error.message}`);
  revalidatePath(`/beheer/aanvragen/${id}`);
  revalidatePath("/beheer");
}

export async function maakConceptofferte(form: FormData) {
  const { supabase } = await vereisBeheerder();
  const aanvraagId = form.get("aanvraag_id");
  if (!isUuid(aanvraagId)) throw new Error("Ongeldige aanvraag.");

  const { data: aanvraag, error } = await supabase
    .from("aanvragen")
    .select("id, status, metertypes, vermogensklasse, aansluitingen, realtime")
    .eq("id", aanvraagId)
    .single();
  if (error || !aanvraag) throw new Error("Aanvraag niet gevonden.");

  const looptijd = 5;
  const berekening = berekenOfferte(regelsUitAanvraag(aanvraag), await haalPrijzen(supabase), looptijd);
  const geldigTot = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

  const { data: offerte, error: fout } = await supabase
    .from("offertes")
    .insert({
      aanvraag_id: aanvraag.id,
      status: "concept",
      looptijd_jaren: looptijd,
      regels: berekening.regels,
      totaal_per_maand: berekening.totaal_per_maand,
      bevat_voorlopige_prijzen: berekening.bevat_voorlopige_prijzen,
      ontbrekende_prijzen: berekening.ontbrekende_prijzen,
      opgesteld_door: "mens",
      geldig_tot: geldigTot,
    })
    .select("id")
    .single();
  if (fout || !offerte) throw new Error(`Offerte aanmaken mislukt: ${fout?.message}`);

  if (aanvraag.status === "nieuw" || aanvraag.status === "in_behandeling") {
    await supabase.from("aanvragen").update({ status: "offerte_concept" }).eq("id", aanvraag.id);
  }
  revalidatePath("/beheer");
  redirect(`/beheer/offertes/${offerte.id}`);
}

function regelsUitFormulier(form: FormData): RegelInvoer[] {
  const types = form.getAll("metertype");
  const klassen = form.getAll("vermogensklasse");
  const wijzen = form.getAll("meetwijze");
  const aantallen = form.getAll("aantal");
  const regels: RegelInvoer[] = [];

  types.forEach((t, i) => {
    if (form.get(`verwijder_${i}`) === "ja") return;
    const klasse = klassen[i];
    const wijze = wijzen[i];
    const aantal = Math.floor(Number(aantallen[i]));
    if (!isEen(METERTYPES, t) || !isEen(VERMOGENSKLASSEN, klasse) || !isEen(MEETWIJZEN, wijze)) return;
    if (!Number.isFinite(aantal) || aantal < 1 || aantal > 999) return;
    regels.push({
      metertype: t,
      vermogensklasse: klasse,
      meetwijze: wijze,
      aantal,
      realtime: form.get(`realtime_${i}`) === "ja",
    });
  });

  const nieuw = form.get("nieuw_metertype");
  if (isEen(METERTYPES, nieuw)) {
    const klasse = form.get("nieuw_vermogensklasse");
    const wijze = form.get("nieuw_meetwijze");
    const aantal = Math.floor(Number(form.get("nieuw_aantal") || 1));
    if (isEen(VERMOGENSKLASSEN, klasse) && isEen(MEETWIJZEN, wijze) && aantal >= 1 && aantal <= 999) {
      regels.push({
        metertype: nieuw,
        vermogensklasse: klasse,
        meetwijze: wijze,
        aantal,
        realtime: form.get("nieuw_realtime") === "ja",
      });
    }
  }
  return regels;
}

export async function slaOfferteOp(form: FormData) {
  const { supabase } = await vereisBeheerder();
  const id = form.get("id");
  if (!isUuid(id)) throw new Error("Ongeldige offerte.");

  const { data: huidig } = await supabase.from("offertes").select("status").eq("id", id).single();
  if (!huidig || !BEWERKBAAR.includes(huidig.status)) {
    throw new Error("Deze offerte kan niet meer worden aangepast.");
  }

  const looptijd = looptijdUit(form);
  const berekening = berekenOfferte(regelsUitFormulier(form), await haalPrijzen(supabase), looptijd);
  const tekst = String(form.get("begeleidende_tekst") ?? "").trim().slice(0, 8000);

  const { error } = await supabase
    .from("offertes")
    .update({
      looptijd_jaren: looptijd,
      regels: berekening.regels,
      totaal_per_maand: berekening.totaal_per_maand,
      bevat_voorlopige_prijzen: berekening.bevat_voorlopige_prijzen,
      ontbrekende_prijzen: berekening.ontbrekende_prijzen,
      begeleidende_tekst: tekst || null,
      // Na een aanpassing moet een afgewezen offerte opnieuw beoordeeld worden.
      status: huidig.status === "afgewezen" ? "concept" : huidig.status,
    })
    .eq("id", id);
  if (error) throw new Error(`Opslaan mislukt: ${error.message}`);
  revalidatePath(`/beheer/offertes/${id}`);
}

export async function keurOfferteGoed(form: FormData) {
  const { supabase, user } = await vereisBeheerder();
  const id = form.get("id");
  if (!isUuid(id)) throw new Error("Ongeldige offerte.");

  const { data: offerte } = await supabase
    .from("offertes")
    .select("status, regels, looptijd_jaren, aanvraag_id")
    .eq("id", id)
    .single();
  if (!offerte || !["concept", "ter_controle"].includes(offerte.status)) {
    throw new Error("Deze offerte kan niet worden goedgekeurd.");
  }

  // Altijd opnieuw rekenen met de actuele prijstabel, niet vertrouwen op wat er staat.
  const berekening = berekenOfferte(
    (offerte.regels as RegelInvoer[]) ?? [],
    await haalPrijzen(supabase),
    offerte.looptijd_jaren,
  );
  if (berekening.ontbrekende_prijzen) throw new Error("Niet alle regels hebben een prijs.");
  if (berekening.bevat_voorlopige_prijzen) {
    throw new Error("De offerte bevat voorlopige prijzen. Maak de prijzen eerst definitief.");
  }

  const { error } = await supabase
    .from("offertes")
    .update({
      status: "goedgekeurd",
      regels: berekening.regels,
      totaal_per_maand: berekening.totaal_per_maand,
      bevat_voorlopige_prijzen: false,
      ontbrekende_prijzen: false,
      controle_door: user.id,
      controle_op: new Date().toISOString(),
      controle_opmerking: null,
    })
    .eq("id", id);
  if (error) throw new Error(`Goedkeuren mislukt: ${error.message}`);
  revalidatePath(`/beheer/offertes/${id}`);
}

export async function wijsOfferteAf(form: FormData) {
  const { supabase, user } = await vereisBeheerder();
  const id = form.get("id");
  const opmerking = String(form.get("controle_opmerking") ?? "").trim().slice(0, 2000);
  if (!isUuid(id)) throw new Error("Ongeldige offerte.");
  if (!opmerking) throw new Error("Geef een reden op.");

  const { error } = await supabase
    .from("offertes")
    .update({
      status: "afgewezen",
      controle_door: user.id,
      controle_op: new Date().toISOString(),
      controle_opmerking: opmerking,
    })
    .eq("id", id)
    .in("status", ["concept", "ter_controle"]);
  if (error) throw new Error(`Afwijzen mislukt: ${error.message}`);
  revalidatePath(`/beheer/offertes/${id}`);
}
