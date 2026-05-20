import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

const terms = [
  {
    term: 'Suchvolumen',
    definition: 'Die Anzahl der Suchanfragen für ein bestimmtes Keyword in einem definierten Zeitraum'
  },
  {
    term: 'Anzahl Klicks',
    definition: 'Die Anzahl der Klicks, die ein Suchergebnis für ein Keyword erhält'
  },
  {
    term: 'Wettbewerb in%',
    definition: 'Der prozentuale Wettbewerb für ein Keyword in der organischen Suche'
  },
  {
    term: 'Trend',
    definition: 'Die zeitliche Entwicklung des Suchinteresses für ein Keyword'
  },
  {
    term: 'CPC',
    definition: 'Cost-per-Click - Der durchschnittliche Preis pro Klick für bezahlte Werbung auf ein Keyword'
  },
  {
    term: 'Suchintention',
    definition: 'Die Absicht oder das Ziel des Nutzers hinter einer Suchanfrage'
  },
  {
    term: 'Device Mobile in %',
    definition: 'Der prozentuale Anteil der Suchanfragen, die von mobilen Geräten stammen'
  },
  {
    term: 'Device Desktop in %',
    definition: 'Der prozentuale Anteil der Suchanfragen, die von Desktop-Computern stammen'
  }
];

async function addTerms() {
  try {
    // Find the SEO Keywords glossary (or the first glossary)
    const glossary = await prisma.glossary.findFirst({
      where: {
        OR: [
          { name: { contains: 'SEO', mode: 'insensitive' } },
          { name: { contains: 'Keyword', mode: 'insensitive' } },
          { type: 'KEYWORD' }
        ]
      },
      orderBy: { id: 'asc' }
    });

    if (!glossary) {
      console.error('Kein passendes Glossar gefunden. Bitte erstellen Sie zuerst ein SEO-Keywords-Glossar.');
      return;
    }

    console.log(`Verwende Glossar: ${glossary.name} (ID: ${glossary.id})`);
    console.log(`\nFüge ${terms.length} Begriffe hinzu...\n`);

    for (const termData of terms) {
      // Check if term already exists
      const existing = await prisma.seoTerm.findFirst({
        where: {
          term: {
            equals: termData.term,
            mode: 'insensitive'
          },
          glossaryId: glossary.id
        }
      });

      if (existing) {
        console.log(`✓ "${termData.term}" existiert bereits`);
        continue;
      }

      // Add the term
      const newTerm = await prisma.seoTerm.create({
        data: {
          term: termData.term,
          definition: termData.definition,
          glossaryId: glossary.id,
          isLongTail: false // Default value for SEO keywords
        }
      });

      console.log(`✓ "${termData.term}" hinzugefügt (ID: ${newTerm.id})`);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n✅ Alle Begriffe wurden erfolgreich hinzugefügt!');
    console.log('\nDie KI-Erklärungen werden automatisch generiert, wenn Sie die Begriffe zum ersten Mal aufrufen.');
    
  } catch (error) {
    console.error('Fehler beim Hinzufügen der Begriffe:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addTerms();
