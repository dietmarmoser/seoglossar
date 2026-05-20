import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const MISSING_KEYWORDS = [
  'Beauty Coaching',
  'vitamin beratung',
  'vitaminempfehlungen für schwangere',
  'Vitaminpräparate',
  'Vitamin D Präparate'
];

async function updateRemainingKeywords() {
  try {
    console.log(`🔄 Aktualisiere ${MISSING_KEYWORDS.length} fehlende Keywords...\n`);

    for (let i = 0; i < MISSING_KEYWORDS.length; i++) {
      const termName = MISSING_KEYWORDS[i];
      console.log(`[${i + 1}/${MISSING_KEYWORDS.length}] 🔄 Aktualisiere: ${termName}`);

      // Find the term
      const term = await prisma.seoTerm.findFirst({
        where: {
          term: {
            equals: termName,
            mode: 'insensitive'
          }
        }
      });

      if (!term) {
        console.log('   ❌ Begriff nicht gefunden');
        continue;
      }

      // Clear cached data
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

      // Call API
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
          console.log('   ❌ API-Fehler:', response.status);
          continue;
        }

        const result = await response.json();
        console.log('   ✅ SEO-Daten generiert');
        
        // Wait to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.log('   ❌ Fehler:', error);
      }
    }

    console.log('\n✅ Alle Keywords aktualisiert!');

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateRemainingKeywords();
