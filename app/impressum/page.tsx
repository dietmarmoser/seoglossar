
import { generatePageMetadata } from "@/lib/seo-config"

export const metadata = generatePageMetadata({
  title: "Impressum",
  description: "Impressum und rechtliche Informationen von Sellerfun SEO Glossar. Angaben gemäß § 5 TMG, Kontaktdaten und Unternehmensangaben.",
  keywords: ["Impressum", "Sellerfun", "Rechtliche Informationen", "Kontakt", "TMG"],
  path: "/impressum",
})

export default function ImpressumPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold mb-8">Impressum</h1>
      
      <article className="prose prose-slate max-w-none dark:prose-invert">
        <p>
          <strong>Verantwortlich gemäß § 5 TMG:</strong> Ewald‑Moser – Sellerfun GbR, vertreten durch Kristian Ewald 
          und Dietmar Moser, Langestr. 10, D‑34590 Wabern
        </p>
        <p>
          <strong>E-Mail:</strong> <a href="mailto:info@sellerfun.de" className="text-primary hover:underline">info@sellerfun.de</a> · <strong>Telefon:</strong> — (Kein Kundensupport. Bitte Supporttickets nutzen.)
        </p>

        <h2 className="text-2xl font-bold mt-8 mb-4">Haftung für Inhalte</h2>
        <p>
          Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte verantwortlich. Nach §§ 8–10 TMG 
          besteht keine Pflicht zur Überwachung übermittelter oder gespeicherter fremder Informationen.
        </p>

        <h2 className="text-2xl font-bold mt-8 mb-4">Haftung für Links</h2>
        <p>Für Inhalte externer Links ist stets der jeweilige Anbieter verantwortlich.</p>

        <h2 className="text-2xl font-bold mt-8 mb-4">Urheberrecht</h2>
        <p>Die durch die Seitenbetreiber erstellten Inhalte unterliegen dem deutschen Urheberrecht.</p>
      </article>
    </main>
  );
}
