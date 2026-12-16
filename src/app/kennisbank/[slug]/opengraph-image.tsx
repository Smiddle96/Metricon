import { ImageResponse } from "next/og";
import { artikel, artikelen } from "@/lib/artikelen";
import { OG_SIZE, OgKaart } from "@/lib/og/kaart";

export const alt = "Kennisbank Metricon";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return artikelen.map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = artikel((await params).slug);
  return new ImageResponse(
    <OgKaart kop={a?.titel ?? "Kennisbank"} onder={a?.samenvatting ?? ""} label="Kennisbank" />,
    size,
  );
}
