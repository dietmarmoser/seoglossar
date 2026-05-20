# 🔍 SEO Glossar – Sellerfun

<p align="center">
  <a href="https://glossar.sellerfun.eu">
    <img src="public/og-image.png" alt="SEO Glossar Banner" width="600">
  </a>
</p>

<p align="center">
  <strong>Das KI-gestützte SEO-Lexikon für deutschsprachige Online-Marketer</strong>
</p>

<p align="center">
  <a href="https://glossar.sellerfun.eu">🌐 Live-Demo</a> ·
  <a href="#-features">✨ Features</a> ·
  <a href="#-installation">🚀 Installation</a> ·
  <a href="#-tech-stack">🛠 Tech-Stack</a>
</p>

---

## 📖 Über das Projekt

**SEO Glossar** ist eine moderne Webanwendung, die SEO-Fachbegriffe mit Hilfe von KI verständlich erklärt. Ideal für Einsteiger und Profis im Online-Marketing, E-Commerce und der Suchmaschinenoptimierung.

> 🏢 Ein Projekt von **Ewald-Moser Sellerfun GbR** – [sellerfun.eu](https://glossar.sellerfun.eu)

---

## ✨ Features

### 📚 Glossar-Management
- **Mehrere Glossare** – Erstelle thematische Sammlungen (SEO, E-Commerce, Marketing …)
- **Standard- & Keyword-Glossare** – Unterschiedliche Typen für verschiedene Anwendungsfälle
- **Glossar-Sharing** – Teile Glossare mit anderen Nutzern
- **Eigene System-Prompts** – Passe den KI-Ton pro Glossar an

### 🤖 KI-gestützte Erklärungen
- **Automatische Begriffserklärung** – Gemini AI liefert verständliche Definitionen
- **Verwandte Begriffe** – Automatische Verknüpfung relevanter Fachbegriffe
- **Short-Tail & Long-Tail Keywords** – KI-generierte Keyword-Vorschläge
- **PDF-Export** – Erklärungen als PDF herunterladen

### 📊 SEO-Metriken
- **Google Keyword Planner** – Echte Suchvolumen und CPC-Daten *(nach API-Freischaltung)*
- **Wettbewerbsanalyse** – Competition Level & Keyword Difficulty
- **Suchintention** – Informational, Transactional, Navigational
- **Geräteverteilung** – Mobile vs. Desktop Aufteilung
- **Trend-Analyse** – Suchtrends im Zeitverlauf

### 💳 Monetarisierung
- **Pay What You Want** – Freiwillige Unterstützung via Stripe
- **Stripe Checkout** – Sichere Zahlungsabwicklung

### 🎨 Benutzeroberfläche
- **Dark/Light Mode** – Umschaltbare Themes
- **Responsive Design** – Optimiert für Desktop, Tablet & Mobile
- **Term-Netzwerk-Graph** – Visuelle Darstellung von Begriffsbeziehungen
- **Cookie-Banner** – DSGVO-konforme Cookie-Verwaltung
- **Landing Page** – Ansprechende Startseite mit Testimonials

### 🔐 Authentifizierung & Verwaltung
- **User-Registrierung & Login** – JWT-basierte Authentifizierung
- **Admin-Panel** – Nutzer-, Glossar- und Testimonial-Verwaltung
- **Rollenbasierte Zugriffskontrolle** – USER & ADMIN Rollen

### 📈 SEO & Analytics
- **Google Analytics 4** – Vollständiges Event-Tracking
- **Strukturierte Daten** – JSON-LD Schema.org Markup
- **Sitemap & Robots.txt** – Dynamische Generierung
- **OpenGraph & Twitter Cards** – Social Media Optimierung
- **Bing Webmaster Tools** – Verifizierung integriert

---

## 🛠 Tech-Stack

| Kategorie | Technologie |
|-----------|-------------|
| **Framework** | Next.js 14 (App Router) |
| **Sprache** | TypeScript |
| **Styling** | Tailwind CSS |
| **UI-Komponenten** | shadcn/ui |
| **Datenbank** | PostgreSQL + Prisma ORM |
| **KI** | Google Gemini API |
| **SEO-Daten** | Google Ads API (Keyword Planner) |
| **Zahlungen** | Stripe |
| **Analytics** | Google Analytics 4 |
| **Auth** | JWT (JSON Web Tokens) |
| **Hosting** | Abacus AI Platform |

---

## 🚀 Installation

### Voraussetzungen

- Node.js ≥ 18
- Yarn
- PostgreSQL-Datenbank

### 1. Repository klonen

```bash
git clone https://github.com/dietmarmoser/seoglossar.git
cd seoglossar
```

### 2. Dependencies installieren

```bash
yarn install
```

### 3. Environment-Variablen konfigurieren

Erstelle eine `.env`-Datei im Root-Verzeichnis:

```env
# Datenbank
DATABASE_URL="postgresql://user:password@host:5432/dbname"

# KI (Gemini)
GEMINI_API_KEY="dein-gemini-api-key"

# Stripe Payment
STRIPE_SECRET_KEY="sk_live_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."

# Google Ads API (Optional)
GOOGLE_ADS_CLIENT_ID="..."
GOOGLE_ADS_CLIENT_SECRET="..."
GOOGLE_ADS_REFRESH_TOKEN="..."
GOOGLE_ADS_DEVELOPER_TOKEN="..."
GOOGLE_ADS_CUSTOMER_ID="..."

# Google Analytics (Optional)
NEXT_PUBLIC_GA_MEASUREMENT_ID="G-XXXXXXXXXX"
```

### 4. Datenbank einrichten

```bash
yarn prisma generate
yarn prisma db push
yarn prisma db seed    # Optional: Beispieldaten laden
```

### 5. Entwicklungsserver starten

```bash
yarn dev
```

Die App läuft unter [http://localhost:3000](http://localhost:3000).

---

## 📁 Projektstruktur

```
├── app/
│   ├── admin/            # Admin-Panel
│   ├── agb/              # AGB-Seite
│   ├── api/              # API-Endpunkte
│   │   ├── admin/        #   Admin-APIs
│   │   ├── auth/         #   Login & Signup
│   │   ├── explanation/  #   KI-Erklärungen
│   │   ├── glossaries/   #   Glossar-CRUD
│   │   ├── support/      #   Zahlungen
│   │   └── testimonials/ #   Testimonials
│   ├── auth/             # Login/Signup-Seiten
│   ├── datenschutz/      # Datenschutzerklärung
│   ├── faq/              # FAQ-Seite
│   ├── impressum/        # Impressum
│   ├── support/          # Support/Spenden-Seite
│   ├── layout.tsx        # Root-Layout
│   ├── page.tsx          # Hauptseite
│   ├── robots.ts         # Dynamische robots.txt
│   └── sitemap.ts        # Dynamische Sitemap
├── components/
│   ├── ui/               # shadcn/ui Basiskomponenten
│   ├── glossary-selector.tsx
│   ├── output-display.tsx
│   ├── landing-page.tsx
│   ├── term-network-graph.tsx
│   └── ...
├── lib/
│   ├── auth.ts           # JWT-Authentifizierung
│   ├── db.ts             # Prisma-Client
│   ├── google-ads.ts     # Keyword Planner Integration
│   ├── seo-config.ts     # SEO-Konfiguration
│   ├── types.ts          # TypeScript-Typen
│   └── utils.ts          # Hilfsfunktionen
├── prisma/
│   └── schema.prisma     # Datenbank-Schema
├── public/               # Statische Assets
└── scripts/
    └── seed.ts           # Datenbank-Seed
```

---

## 🗄️ Datenbank-Schema

```mermaid
erDiagram
    User ||--o{ Glossary : besitzt
    User ||--o{ GlossaryShare : "hat Zugriff"
    Glossary ||--o{ SeoTerm : enthält
    Glossary ||--o{ GlossaryShare : "geteilt mit"

    User {
        int id PK
        string email UK
        string password
        string name
        UserRole role
        boolean canAddTerms
        boolean canCreateGlossaries
    }

    Glossary {
        int id PK
        string name
        string description
        string icon
        GlossaryType type
        boolean isPrivate
        string systemPrompt
    }

    SeoTerm {
        int id PK
        string term
        string definition
        string explanation
        string searchVolume
        string competition
        string cpc
        string trend
        string searchIntent
    }

    SupportPayment {
        int id PK
        float amount
        string sessionId UK
    }

    Testimonial {
        int id PK
        string author
        string message
        boolean approved
    }
```

---

## 🔧 API-Endpunkte

| Methode | Endpunkt | Beschreibung |
|---------|----------|-------------|
| `POST` | `/api/auth/signup` | Benutzer-Registrierung |
| `POST` | `/api/auth/login` | Benutzer-Login |
| `GET` | `/api/auth/session` | Session prüfen |
| `GET/POST` | `/api/glossaries` | Glossare abrufen/erstellen |
| `POST` | `/api/explanation` | KI-Erklärung generieren |
| `GET/POST` | `/api/testimonials` | Testimonials verwalten |
| `POST` | `/api/create-checkout-session` | Stripe Checkout |
| `POST` | `/api/support/payment` | Zahlung aufzeichnen |
| `GET/PATCH/DELETE` | `/api/admin/*` | Admin-Operationen |

---

## 📊 Google Analytics Events

| Event | Beschreibung |
|-------|--------------|
| `Begriff_ausgewählt` | Nutzer wählt einen SEO-Begriff |
| `Erklärung_geladen` | KI-Erklärung wurde generiert |
| `Glosar_ausgewählt` | Glossar gewechselt |
| `Checkout_gestartet` | Zahlungsvorgang gestartet |
| `Zahlung_erfolgreich` | Zahlung abgeschlossen |
| `Kostenlose_Nutzung_gewählt` | 0€-Option gewählt |

---

## 🔐 Sicherheit

- ✅ JWT-basierte Authentifizierung mit HTTP-only Cookies
- ✅ Passwort-Hashing mit bcrypt
- ✅ Rollenbasierte Zugriffskontrolle (RBAC)
- ✅ CSRF-Schutz
- ✅ Sensitive API-Keys nur serverseitig
- ✅ SQL-Injection-Schutz durch Prisma ORM
- ✅ DSGVO-konform (Datenschutz, Impressum, Cookie-Banner)

---

## 📄 Rechtliche Seiten

- [Impressum](https://glossar.sellerfun.eu/impressum)
- [Datenschutzerklärung](https://glossar.sellerfun.eu/datenschutz)
- [AGB](https://glossar.sellerfun.eu/agb)

---

## 🤝 Mitwirken

Beiträge sind willkommen! Bitte erstelle einen Fork und reiche einen Pull Request ein.

1. Fork des Repositories
2. Feature-Branch erstellen (`git checkout -b feature/neues-feature`)
3. Änderungen committen (`git commit -m 'Neues Feature hinzugefügt'`)
4. Branch pushen (`git push origin feature/neues-feature`)
5. Pull Request erstellen

---

## 📜 Lizenz

Dieses Projekt ist Eigentum der **Ewald-Moser Sellerfun GbR**. Alle Rechte vorbehalten.

---

## 📞 Kontakt

**Ewald-Moser Sellerfun GbR**

- 🌐 [glossar.sellerfun.eu](https://glossar.sellerfun.eu)
- 📧 [info@sellerfun.de](mailto:info@sellerfun.de)
- 📍 Langestr. 10, D-34590 Wabern

---

<p align="center">
  <sub>Mit ❤️ gebaut von <a href="https://glossar.sellerfun.eu">Sellerfun</a></sub>
</p>
