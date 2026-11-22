import { serializeJsonLd } from "@/lib/seo/structured-data";

export function JsonLd({
  data,
  nonce,
}: {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
  nonce?: string;
}) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((item, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }}
        />
      ))}
    </>
  );
}
