import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateAllApothekeKeywords() {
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

    console.log(`✅ Glossar gefunden: "${glossary.name}" mit ${glossary.terms.length} Begriffen`);

    // Update each term
    for (let i = 0; i < glossary.terms.length; i++) {
      const term = glossary.terms[i];
      console.log(`\n[${i + 1}/${glossary.terms.length}] 🔄 Aktualisiere: ${term.term}`);

      // Check if term already has all SEO data including short/long-tail keywords
      const hasAllData = term.searchVolume && term.clickCount && term.competition && 
                         term.trend && term.cpc && term.searchIntent && 
                         term.deviceMobile && term.deviceDesktop;
      
      let hasKeywordLists = false;
      if (term.explanation) {
        try {
          const cachedData = JSON.parse(term.explanation);
          hasKeywordLists = cachedData.shortTailKeywords && cachedData.longTailKeywords &&
                           cachedData.shortTailKeywords.length > 0 && cachedData.longTailKeywords.length > 0;
        } catch (e) {
          // Invalid JSON, needs regeneration
          hasKeywordLists = false;
        }
      }

      if (hasAllData && hasKeywordLists) {
        console.log('   ✓ Bereits vollständige SEO-Daten und Keywords vorhanden, überspringe...');
        continue;
      }
      
      if (!hasKeywordLists) {
        console.log('   ⚠ Short/Long-Tail Keywords fehlen, regeneriere...');
      }

      // Clear the cached explanation to force regeneration
      await prisma.seoTerm.update({
        where: { id: term.id },
        data: {
          explanation: null,
          searchVolume: null,
          clickCount: null,
          competition: null,
          trend: null,
          cpc: null,
          searchIntent: null,
          deviceMobile: null,
          deviceDesktop: null
        }
      });

      // Call the explanation API
      try {
        const response = await fetch('http://localhost:3000/api/explanation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            term: term.term,
            definition: term.definition,
            price: term.price,
            websiteUrl: term.websiteUrl,
            glossaryId: term.glossaryId
          }),
        });

        if (!response.ok) {
          console.log('   ❌ Fehler beim API-Aufruf:', response.status);
          continue;
        }

        const result = await response.json();
        console.log('   ✅ SEO-Daten generiert');
        
        // Wait a bit to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.log('   ❌ Fehler:', error);
      }
    }

    console.log('\n✅ Aktualisierung abgeschlossen!');

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAllApothekeKeywords();
