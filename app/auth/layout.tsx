
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Anmeldung | SEO Glossar",
  description: "Melde dich an, um auf das umfassende SEO-Glossar mit über 150 Fachbegriffen zuzugreifen.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
