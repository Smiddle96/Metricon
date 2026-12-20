import type { Metadata } from "next";
import { Kaart, PaginaKop } from "@/components/omgeving/kop";
import { Tariefontwikkeling } from "@/components/portaal/netkosten/tariefontwikkeling";

export const metadata: Metadata = { title: "Nettarieven per netbeheerder", robots: { index: false } };

export default function Nettarieven() {
  return (
    <>
      <PaginaKop
        titel="Nettarieven per netbeheerder"
        tekst="De transporttarieven van alle regionale netbeheerders sinds 2020, per tariefcategorie. Selecteer meerdere netbeheerders om ze te vergelijken."
      />
      <Kaart>
        <Tariefontwikkeling />
      </Kaart>
    </>
  );
}
