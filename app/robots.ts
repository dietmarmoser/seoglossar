import { MetadataRoute } from "next"

/**
 * Dynamische robots.txt für Crawler-Steuerung
 * Erlaubt Zugriff auf öffentliche Inhalte, blockiert Admin, API und Auth-Bereiche
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",      // Admin-Bereich
          "/admin/*",    // Alle Admin-Unterseiten
          "/api",        // API-Endpunkte
          "/api/*",      // Alle API-Routen
          "/auth",       // Auth-Bereich
          "/auth/*",     // Login/Signup Seiten
        ],
      },
    ],
    sitemap: "https://glossar.sellerfun.eu/sitemap.xml",
  }
}
