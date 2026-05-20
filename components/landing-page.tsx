
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  BookOpen, 
  Zap, 
  TrendingUp, 
  Search, 
  Globe,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';

interface LandingPageProps {
  exampleTerms?: Array<{
    term: string;
    definition: string;
    category?: string;
  }>;
}

export function LandingPage({ exampleTerms = [] }: LandingPageProps) {
  const router = useRouter();

  // Fallback example terms wenn keine übergeben werden
  const defaultExamples = [
    {
      term: "SEO (Suchmaschinenoptimierung)",
      definition: "Maßnahmen zur Verbesserung der Sichtbarkeit einer Website in den organischen Suchergebnissen von Suchmaschinen wie Google.",
      category: "Grundlagen"
    },
    {
      term: "Backlink",
      definition: "Ein eingehender Link von einer externen Website. Backlinks sind ein wichtiger Ranking-Faktor für Suchmaschinen.",
      category: "Off-Page SEO"
    },
    {
      term: "Long-Tail-Keyword",
      definition: "Spezifische Suchbegriffe mit geringem Suchvolumen, aber oft höherer Conversion-Rate und geringerer Konkurrenz.",
      category: "Keyword-Recherche"
    },
    {
      term: "Meta Description",
      definition: "Kurze Beschreibung einer Webseite, die in den Suchergebnissen angezeigt wird und User zum Klick animieren soll.",
      category: "On-Page SEO"
    }
  ];

  const displayTerms = exampleTerms.length > 0 ? exampleTerms.slice(0, 4) : defaultExamples;

  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-purple-600" />,
      title: "KI-gestützte Erklärungen",
      description: "Komplexe SEO-Begriffe werden durch künstliche Intelligenz verständlich und praxisnah erklärt."
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-blue-600" />,
      title: "Keyword-Analyse",
      description: "Detaillierte Daten zu Suchvolumen, Wettbewerb, CPC und Suchintention für über 150 Begriffe."
    },
    {
      icon: <BookOpen className="w-6 h-6 text-green-600" />,
      title: "Mehrere Glossare",
      description: "Spezialisierte Glossare für verschiedene Branchen und Anwendungsbereiche (z.B. Apotheke, E-Commerce)."
    },
    {
      icon: <Zap className="w-6 h-6 text-orange-600" />,
      title: "Export-Funktionen",
      description: "Exportiere Begriffe und Analysen als PDF, CSV oder TXT für deine Dokumentation."
    },
    {
      icon: <Search className="w-6 h-6 text-teal-600" />,
      title: "Verwandte Begriffe",
      description: "Entdecke thematisch verwandte Begriffe und erweitere dein SEO-Wissen systematisch."
    },
    {
      icon: <Globe className="w-6 h-6 text-indigo-600" />,
      title: "Praktische Beispiele",
      description: "Jeder Begriff wird mit konkreten Beispielen und Anwendungsfällen illustriert."
    }
  ];

  return (
    <>
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-900/[0.04] dark:bg-grid-slate-100/[0.02] bg-[size:40px_40px]" />
        <div className="relative container max-w-6xl mx-auto px-4 py-16 sm:py-24">
          <div className="text-center space-y-8">
            {/* Logo/Brand */}
            <div className="flex justify-center">
              <Badge variant="outline" className="px-4 py-2 text-sm font-medium">
                <Sparkles className="w-4 h-4 mr-2 inline" />
                Powered by AI
              </Badge>
            </div>

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600">
                  SEO Glossar
                </span>
                <br />
                <span className="text-gray-900 dark:text-white">
                  150+ Fachbegriffe erklärt
                </span>
              </h1>
              <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 dark:text-gray-300">
                Dein umfassendes Nachschlagewerk für Suchmaschinenoptimierung, Online-Marketing und E-Commerce. 
                KI-gestützt, praxisnah und immer aktuell.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                className="w-full sm:w-auto text-base px-8 py-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                onClick={() => router.push('/auth/signup')}
              >
                Kostenlos anmelden
                <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="w-full sm:w-auto text-base px-8 py-6"
                onClick={() => router.push('/auth/login')}
              >
                Anmelden
              </Button>
            </div>

            {/* Social Proof */}
            <div className="flex flex-wrap justify-center items-center gap-6 pt-8 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>150+ Begriffe</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>KI-gestützt</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Kostenlos</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Warum unser SEO Glossar?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Alle Funktionen, die du für professionelle SEO-Recherche und -Dokumentation benötigst
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <div className="mb-2">{feature.icon}</div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Example Terms Section */}
      <section className="py-16 px-4 bg-white/50 dark:bg-gray-800/30">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Beispiel-Begriffe
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Ein kleiner Einblick in unser umfangreiches SEO-Glossar
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {displayTerms.map((term, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-xl">{term.term}</CardTitle>
                    {term.category && (
                      <Badge variant="secondary" className="shrink-0">
                        {term.category}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-300">
                    {term.definition}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA after examples */}
          <div className="text-center">
            <p className="text-lg mb-6 text-gray-600 dark:text-gray-300">
              Entdecke über 150 weitere Begriffe mit detaillierten Erklärungen und Analysen
            </p>
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              onClick={() => router.push('/auth/signup')}
            >
              Jetzt kostenlos starten
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 px-4">
        <div className="container max-w-4xl mx-auto">
          <Card className="border-2 border-primary bg-white dark:bg-gray-800">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-3xl sm:text-4xl font-bold mb-4">
                Bereit durchzustarten?
              </CardTitle>
              <CardDescription className="text-lg">
                Erstelle jetzt dein kostenloses Konto und erhalte sofortigen Zugriff auf alle Funktionen
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  onClick={() => router.push('/auth/signup')}
                >
                  Kostenlos registrieren
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => router.push('/auth/login')}
                >
                  Bereits registriert? Anmelden
                </Button>
              </div>

              <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
                Keine Kreditkarte erforderlich • Kostenlos • Jederzeit kündbar
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      </div>
    </>
  );
}
