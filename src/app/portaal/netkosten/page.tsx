import type { Metadata } from "next";
import { Kaart } from "@/components/omgeving/kop";
import { Tariefontwikkeling } from "@/components/portaal/netkosten/tariefontwikkeling";

export const metadata: Metadata = { title: "Nettarieven per netbeheerder", robots: { index: false } };

export default function Nettarieven() {
  return (
    <Kaart titel="Nettarieven per netbeheerder">
      <Tariefontwikkeling />
    </Kaart>
  );
}
