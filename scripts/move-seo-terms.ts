import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

const terms = [
  'Suchvolumen',
  'Anzahl Klicks',
  'Wettbewerb in%',
  'Trend',
  'CPC',
  'Suchintention',
  'Device Mobile in %',
  'Device Desktop in %'
];

async function moveTerms() {
  try {
    // Find the KEYWORD glossary
    const keywordGlossary = await prisma.glossary.findFirst({
      where: {
        type: 'KEYWORD'
      }
    });

    if (!keywordGlossary) {
      console.error('Kein KEYWORD-Glossar gefunden.');
      return;
    }

    console.log(`Ziel-Glossar: ${keywordGlossary.name} (ID: ${keywordGlossary.id}, Typ: ${keywordGlossary.type})\n`);

    for (const termName of terms) {
      // Find the term in the wrong glossary (SEO Fachbegriffe, ID 1)
      const wrongTerm = await prisma.seoTerm.findFirst({
        where: {
          term: termName,
          glossaryId: 1 // SEO Fachbegriffe
        }
      });

      if (wrongTerm) {
        // Check if it already exists in the KEYWORD glossary
        const existingInKeyword = await prisma.seoTerm.findFirst({
          where: {
            term: termName,
            glossaryId: keywordGlossary.id
          }
        });

        if (existingInKeyword) {
          console.log(`✓ "${termName}" existiert bereits im KEYWORD-Glossar`);
          // Delete from wrong glossary
          await prisma.seoTerm.delete({
            where: { id: wrongTerm.id }
          });
          console.log(`  → aus falschem Glossar entfernt`);
        } else {
          // Move to KEYWORD glossary
          await prisma.seoTerm.update({
            where: { id: wrongTerm.id },
            data: { glossaryId: keywordGlossary.id }
          });
          console.log(`✓ "${termName}" verschoben ins KEYWORD-Glossar`);
        }
      } else {
        // Check if it's already in the KEYWORD glossary
        const inKeyword = await prisma.seoTerm.findFirst({
          where: {
            term: termName,
            glossaryId: keywordGlossary.id
          }
        });

        if (inKeyword) {
          console.log(`✓ "${termName}" ist bereits im KEYWORD-Glossar`);
        } else {
          console.log(`⚠ "${termName}" nicht gefunden`);
        }
      }
    }

    console.log('\n✅ Alle Begriffe wurden ins KEYWORD-Glossar verschoben!');

  } catch (error) {
    console.error('Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

moveTerms();
