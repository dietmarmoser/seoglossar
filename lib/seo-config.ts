
/**
 * Zentrale SEO-Konfiguration für die gesamte Website
 */

export const siteConfig = {
  name: "SEO Glossar | Sellerfun",
  title: "SEO Glossar - 150+ Fachbegriffe verständlich erklärt",
  description: "Umfassendes SEO-Glossar mit über 150 Fachbegriffen aus Suchmaschinenoptimierung, Online-Marketing und E-Commerce. KI-gestützte Erklärungen, praktische Beispiele und verwandte Begriffe.",
  url: "https://glossar.sellerfun.eu",
  ogImage: "https://glossar.sellerfun.eu/og-image.png",
  keywords: [
    "SEO",
    "Suchmaschinenoptimierung",
    "SEO Glossar",
    "SEO Begriffe",
    "SEO Lexikon",
    "Digital Marketing",
    "Online Marketing",
    "E-Commerce SEO",
    "SEO Fachbegriffe",
    "Google SEO",
    "Keyword Recherche",
    "Backlinks",
    "On-Page SEO",
    "Off-Page SEO",
    "Technical SEO",
    "SEO Strategie",
    "Content Marketing",
    "Meta Tags",
    "Schema Markup",
    "SEO Optimierung",
  ],
  author: {
    name: "Sellerfun",
    url: "https://sellerfun.eu",
  },
  social: {
    twitter: "@sellerfun",
  },
}

export const defaultMetadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: siteConfig.social.twitter,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  manifest: "/site.webmanifest",
  other: {
    "msvalidate.01": "AF6BBEF840BFA72DF83544D42C0DD4D6",
  },
}

/**
 * Generiert optimierte Metadaten für spezifische Seiten
 */
export function generatePageMetadata({
  title,
  description,
  keywords,
  path = "",
  ogImage,
  noIndex = false,
}: {
  title: string
  description: string
  keywords?: string[]
  path?: string
  ogImage?: string
  noIndex?: boolean
}) {
  const url = `${siteConfig.url}${path}`
  const image = ogImage || siteConfig.ogImage

  return {
    title,
    description,
    keywords: keywords || siteConfig.keywords,
    alternates: {
      canonical: url,
    },
    robots: {
      index: !noIndex,
      follow: true,
      googleBot: {
        index: !noIndex,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large" as const,
        "max-snippet": -1,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: "de_DE",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      creator: siteConfig.social.twitter,
    },
  }
}

/**
 * Generiert JSON-LD strukturierte Daten für Organization
 */
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.author.name,
    url: siteConfig.author.url,
    logo: `${siteConfig.url}/sellerfun-logo.jpg`,
    description: "E-Commerce und SEO Lösungen für Online-Händler",
    sameAs: [
      "https://www.linkedin.com/company/sellerfun",
      "https://twitter.com/sellerfun",
    ],
  }
}

/**
 * Generiert JSON-LD strukturierte Daten für WebSite
 */
export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    publisher: {
      "@type": "Organization",
      name: siteConfig.author.name,
      url: siteConfig.author.url,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/sellerfun-logo.jpg`,
      },
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.url}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  }
}

/**
 * Generiert JSON-LD strukturierte Daten für einen Glossar-Begriff
 */
export function generateTermSchema(term: string, definition: string) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: term,
    description: definition,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "SEO Glossar",
      description: "Umfassendes Glossar für Suchmaschinenoptimierung",
    },
  }
}

/**
 * Generiert JSON-LD strukturierte Daten für FAQPage
 */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

/**
 * Generiert JSON-LD strukturierte Daten für BreadcrumbList
 */
export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  }
}
