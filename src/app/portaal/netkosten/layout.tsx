import { PaginaKop } from "@/components/omgeving/kop";
import { NetkostenTabs } from "@/components/portaal/netkosten/tabs";

export default function NetkostenLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl">
      <PaginaKop
        titel="Netkosten"
        tekst="Wat je de netbeheerder betaalt voor transport: de tarieven per netbeheerder, je kosten per aansluiting en een doorkijk naar de tijdsafhankelijke tarieven vanaf 2028."
      />
      <NetkostenTabs />
      {children}
    </div>
  );
}
