import { Metadata } from "next"
import { generatePageMetadata } from "@/lib/seo-config"

export const metadata: Metadata = {
  ...generatePageMetadata({
    title: "Admin Panel",
    description: "Administrationsbereich für das SEO-Glossar",
    path: "/admin",
    noIndex: true,
  }),
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
