
import { generatePageMetadata } from "@/lib/seo-config"

export const metadata = generatePageMetadata({
  title: "Unterstütze uns - Pay What You Want",
  description: "Unterstütze das Sellerfun SEO Glossar mit einem freiwilligen Beitrag. Zahle, was dir dieser kostenlose Service wert ist. Jeder Betrag hilft uns, das Glossar weiterzuentwickeln.",
  keywords: ["Support", "Unterstützung", "Pay What You Want", "Spende", "Beitrag", "SEO Glossar"],
  path: "/support",
})

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
