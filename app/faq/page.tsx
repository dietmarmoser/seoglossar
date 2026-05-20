
'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { StructuredData } from '@/components/structured-data';
import { generateFAQSchema } from '@/lib/seo-config';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const faqData = [
  {
    question: "Was ist das SEO Glossar von Sellerfun?",
    answer: "Das SEO Glossar von Sellerfun ist eine umfassende Sammlung von über 150 SEO-Fachbegriffen, die verständlich erklärt werden. Es hilft Online-Händlern, E-Commerce-Experten und Marketing-Professionals, die wichtigsten Begriffe der Suchmaschinenoptimierung zu verstehen und anzuwenden."
  },
  {
    question: "Wie kann ich das SEO Glossar nutzen?",
    answer: "Nach der Anmeldung können Sie ein Glossar auswählen und durch die Begriffe navigieren. Klicken Sie auf einen Begriff, um eine detaillierte Erklärung, Beispiele und verwandte Begriffe zu erhalten. Für SEO-Keywords erhalten Sie zusätzlich Daten wie Suchvolumen, CPC und Wettbewerb."
  },
  {
    question: "Was ist der Unterschied zwischen Standard-Glossaren und SEO-Keyword-Glossaren?",
    answer: "Standard-Glossare enthalten allgemeine SEO-Begriffe mit ausführlichen Erklärungen. SEO-Keyword-Glossare bieten zusätzlich professionelle Keyword-Daten wie monatliches Suchvolumen, Cost-per-Click (CPC), Wettbewerbsintensität, Trend-Analysen und verwandte Keywords – ideal für die strategische SEO-Planung."
  },
  {
    question: "Welche SEO-Daten erhalte ich für Keywords?",
    answer: "Für SEO-Keywords liefern wir umfassende Daten: monatliches Suchvolumen, durchschnittlicher CPC, Wettbewerbsintensität (niedrig/mittel/hoch), Trend-Entwicklung, Device-Verteilung (Mobile/Desktop), Keyword-Schwierigkeit, verwandte Keywords und häufig gestellte Fragen."
  },
  {
    question: "Kann ich eigene Begriffe hinzufügen?",
    answer: "Ja, mit entsprechenden Berechtigungen können Sie neue Begriffe zum Glossar hinzufügen. Diese werden automatisch von unserer KI analysiert und mit relevanten Informationen angereichert. Die KI generiert Erklärungen, Beispiele und verwandte Begriffe basierend auf dem Kontext des Glossars."
  },
  {
    question: "Was bedeutet 'Pay What You Want'?",
    answer: "Unser 'Pay What You Want'-Modell ermöglicht es Ihnen, das SEO Glossar kostenlos zu nutzen oder mit einem Betrag Ihrer Wahl zu unterstützen. Ab 3€ können Sie einen beliebigen Betrag wählen. Die Zahlung ist völlig freiwillig und hilft uns, das Projekt weiterzuentwickeln."
  },
  {
    question: "Wie werden die KI-gestützten Erklärungen generiert?",
    answer: "Wir nutzen fortschrittliche KI-Technologie (Gemini), um präzise und verständliche Erklärungen zu erstellen. Die KI berücksichtigt den Kontext des Glossars und liefert praxisnahe Beispiele, verwandte Begriffe und bei SEO-Keywords zusätzliche Daten aus professionellen Keyword-Tools."
  },
  {
    question: "Für wen ist das SEO Glossar geeignet?",
    answer: "Das Glossar richtet sich an alle, die sich mit SEO beschäftigen: E-Commerce-Händler, Online-Marketing-Manager, SEO-Einsteiger, Content-Creator, Webentwickler und Digital-Marketing-Agenturen. Die Erklärungen sind sowohl für Anfänger verständlich als auch für Profis wertvoll."
  },
  {
    question: "Werden die Begriffe regelmäßig aktualisiert?",
    answer: "Ja, das Glossar wird kontinuierlich erweitert und aktualisiert. Neue SEO-Trends und -Begriffe werden zeitnah aufgenommen. Die KI-gestützten Erklärungen berücksichtigen aktuelle Best Practices und Entwicklungen in der Suchmaschinenoptimierung."
  },
  {
    question: "Welche Browser werden unterstützt?",
    answer: "Das SEO Glossar funktioniert in allen modernen Browsern: Chrome, Firefox, Safari, Edge und Opera. Die Webseite ist responsive und optimiert für Desktop, Tablet und Mobile-Geräte. Wir empfehlen die Verwendung der aktuellsten Browser-Version für die beste Performance."
  },
  {
    question: "Wie kann ich verwandte Begriffe finden?",
    answer: "Bei jedem Begriff werden automatisch verwandte Begriffe angezeigt. Klicken Sie auf einen verwandten Begriff, um direkt zur dessen Erklärung zu springen. So können Sie Ihr SEO-Wissen strukturiert erweitern und Zusammenhänge besser verstehen."
  },
  {
    question: "Was ist die Network-Ansicht?",
    answer: "Die Network-Ansicht visualisiert die Beziehungen zwischen SEO-Begriffen in einem interaktiven Netzwerk-Graphen. Sie zeigt, wie Begriffe miteinander verbunden sind und hilft, thematische Cluster und wichtige Kernbegriffe zu identifizieren."
  }
];

export default function FAQPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* SEO: FAQ Schema */}
      <StructuredData data={[generateFAQSchema(faqData)]} />

      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Zurück-Link */}
        <Link 
          href="/"
          className="inline-flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück zum Glossar
        </Link>

        {/* Titel */}
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Häufig gestellte Fragen
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Alles, was Sie über das SEO Glossar von Sellerfun wissen müssen
          </p>

          {/* FAQ Accordion */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 md:p-8">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqData.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg px-6 py-2"
                >
                  <AccordionTrigger className="text-left text-lg font-semibold text-gray-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-400">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 dark:text-gray-400 pt-4 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Kontakt CTA */}
          <div className="mt-12 p-6 bg-gradient-to-r from-purple-50 to-teal-50 dark:from-purple-950/20 dark:to-teal-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Noch Fragen?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Wenn Sie weitere Fragen haben, die hier nicht beantwortet wurden, kontaktieren Sie uns gerne über unsere Support-Seite.
            </p>
            <Link 
              href="/support"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-teal-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-teal-700 transition-all shadow-md hover:shadow-lg"
            >
              Zur Support-Seite
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
