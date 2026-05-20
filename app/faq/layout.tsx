
import { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/seo-config';

export const metadata: Metadata = generatePageMetadata({
  title: 'Häufig gestellte Fragen (FAQ)',
  description: 'Antworten auf die häufigsten Fragen zum SEO Glossar von Sellerfun. Erfahren Sie, wie Sie das Glossar nutzen, welche Funktionen verfügbar sind und wie unsere KI-gestützten Erklärungen funktionieren.',
  path: '/faq',
  keywords: ['FAQ', 'Häufige Fragen', 'SEO Glossar Hilfe', 'Anleitung', 'Support', 'Fragen und Antworten', 'SEO Begriffe erklärt', 'Sellerfun Hilfe'],
});

export default function FAQLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
