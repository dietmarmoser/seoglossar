import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkApothekeStatus() {
  try {
    // Find the "Keywords Apotheke" glossary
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
      console.log('❌ Glossar "Keywords Apotheke" nicht gefunden');
      return;
    }

    console.log(`✅ Glossar: "${glossary.name}"`);
    console.log(`📊 Gesamt: ${glossary.terms.length} Begriffe\n`);

    let withFullData = 0;
    let withPartialData = 0;
    let withNoData = 0;

    glossary.terms.forEach(term => {
      const hasAllData = term.searchVolume && term.clickCount && term.competition && 
                         term.trend && term.cpc && term.searchIntent && 
                         term.deviceMobile && term.deviceDesktop;
      
      const hasSomeData = term.searchVolume || term.clickCount || term.competition || 
                          term.trend || term.cpc || term.searchIntent;

      if (hasAllData) {
        withFullData++;
      } else if (hasSomeData) {
        withPartialData++;
      } else {
        withNoData++;
      }
    });

    console.log(`✅ Vollständige SEO-Daten: ${withFullData}`);
    console.log(`⚠️  Teilweise SEO-Daten: ${withPartialData}`);
    console.log(`❌ Keine SEO-Daten: ${withNoData}\n`);

    // Show first 10 terms with their status
    console.log('📋 Erste 10 Begriffe:');
    glossary.terms.slice(0, 10).forEach((term, index) => {
      const hasAllData = term.searchVolume && term.clickCount && term.competition && 
                         term.trend && term.cpc && term.searchIntent && 
                         term.deviceMobile && term.deviceDesktop;
      
      const status = hasAllData ? '✅' : '❌';
      console.log(`${index + 1}. ${status} ${term.term}`);
    });

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkApothekeStatus();
