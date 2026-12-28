// Hoofdmenu van de site: elk onderdeel met de subpagina's in het uitklapmenu.
export type SubItem = { href: string; label: string; uitleg: string };
export type MenuItem = { href: string; label: string; sub?: SubItem[] };

const dataportaalPubliek: SubItem[] = [
  { href: "/#dataportaal", label: "Zo werkt het", uitleg: "Van kwartierwaarden tot download" },
  { href: "/#demo", label: "Probeer het zelf", uitleg: "Klik door de grafieken met voorbeelddata" },
  { href: "/inloggen", label: "Inloggen", uitleg: "Naar je eigen meetdata" },
];

const dataportaalIngelogd: SubItem[] = [
  { href: "/portaal", label: "Dashboard", uitleg: "Verbruik en pieken per aansluiting" },
  { href: "/portaal/netkosten", label: "Netkosten", uitleg: "Nettarieven, kosten en doorkijk 2028" },
  { href: "/portaal/congestie", label: "Congestieanalyse", uitleg: "Ruimte binnen je vermogen" },
  { href: "/portaal/downloads", label: "Downloads", uitleg: "Meetdata als CSV" },
  { href: "/portaal/aansluitingen", label: "Aansluitingen & contracten", uitleg: "Je aansluitregister" },
];

export function hoofdmenu(ingelogd: boolean): MenuItem[] {
  return [
    {
      href: "/#meters",
      label: "Meters",
      sub: [
        { href: "/#meters", label: "Alle meters", uitleg: "Welke meters we verzorgen" },
        { href: "/kennisbank/hoofdmeter-elektriciteit", label: "Hoofdmeters elektriciteit", uitleg: "Voor je grootverbruikaansluiting" },
        { href: "/kennisbank/tussenmeter", label: "Tussenmeters", uitleg: "Per gebouw, installatie of laadplein" },
        { href: "/kennisbank/brutoproductiemeter", label: "Brutoproductiemeters", uitleg: "Voor SDE++ en garanties van oorsprong" },
        { href: "/kennisbank/mloea", label: "MLOEA's", uitleg: "Meerdere leveranciers op één aansluiting" },
      ],
    },
    { href: "/#dataportaal", label: "Dataportaal", sub: ingelogd ? dataportaalIngelogd : dataportaalPubliek },
    {
      href: "/kennisbank",
      label: "Kennisbank",
      sub: [
        { href: "/kennisbank", label: "Alle artikelen", uitleg: "Overzicht per onderwerp" },
        { href: "/kennisbank/kwartierwaarden-en-kw-max", label: "Kwartierwaarden en kW-max", uitleg: "En je gecontracteerd vermogen" },
        { href: "/kennisbank/nettarieven-per-netbeheerder", label: "Nettarieven per netbeheerder", uitleg: "Tarieven 2020 tot en met 2027" },
        { href: "/kennisbank/tijdsafhankelijke-transporttarieven-2028", label: "Transporttarieven vanaf 2028", uitleg: "Wat er verandert voor grootverbruik" },
        { href: "/kennisbank/overstappen-van-meetbedrijf", label: "Overstappen van meetbedrijf", uitleg: "Stappen, opzegtermijn en planning" },
      ],
    },
    {
      href: "/over-ons",
      label: "Over ons",
      sub: [
        { href: "/over-ons", label: "Over Metricon", uitleg: "Wie we zijn en hoe we werken" },
        { href: "/#verschil", label: "Wat er anders is", uitleg: "Vergeleken met wat je gewend bent" },
        { href: "/#overstappen", label: "Zo stap je over", uitleg: "In vier stappen" },
      ],
    },
    { href: "/#vragen", label: "Vragen" },
  ];
}
