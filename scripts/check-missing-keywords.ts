import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkMissingKeywords() {
  try {
    const glossary = await prisma.glossary.findFirst({
      where: {
        name: {
          contains: 'Apotheke',
          mode: 'insensitive'
        }
      },
      include: {
        terms: true
      }
    });

    if (!glossary) {
      console.log('❌ Glossar nicht gefunden');
      return;
    }

    const missingTerms = glossary.terms.filter(term => {
      const hasAllData = term.searchVolume && term.clickCount && term.competition && 
                         term.trend && term.cpc && term.searchIntent && 
                         term.deviceMobile && term.deviceDesktop;
      return !hasAllData;
    });

    console.log(`\n❌ Fehlende SEO-Daten für ${missingTerms.length} Begriffe:\n`);
    missingTerms.forEach((term, index) => {
      console.log(`${index + 1}. ${term.term}`);
    });

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMissingKeywords();
