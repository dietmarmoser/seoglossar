
/**
 * Component für strukturierte Daten (JSON-LD)
 * Verbessert SEO durch maschinenlesbare Metadaten
 */

export function StructuredData({ data }: { data: Record<string, any> | Record<string, any>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  )
}
