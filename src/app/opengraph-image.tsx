import { ImageResponse } from "next/og";
import { OG_SIZE, OgKaart } from "@/lib/og/kaart";

export const alt = "Metricon, meetbedrijf voor grootverbruik";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <OgKaart
        kop="Meetbedrijf voor grootverbruik"
        onder="Hoofdmeters, tussenmeters, brutoproductiemeters en MLOEA's. Met een dataportaal dat je echt gebruikt."
      />
    ),
    size,
  );
}
