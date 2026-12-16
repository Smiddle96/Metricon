// Gestructureerde gegevens (schema.org) voor zoekmachines en AI-assistenten.
// '<' wordt vervangen zodat tekst in de data nooit als HTML kan worden uitgevoerd.
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
