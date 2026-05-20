import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function refreshApotheke() {
  try {
    // Find the "Apotheke" term
    const term = await prisma.seoTerm.findFirst({
      where: {
        term: {
          equals: 'Apotheke',
          mode: 'insensitive'
        }
      },
      include: {
        glossary: true
      }
    });

    if (!term) {
      console.log('❌ Begriff "Apotheke" nicht gefunden');
      return;
    }

    console.log('✅ Begriff "Apotheke" gefunden:', {
      id: term.id,
      glossaryId: term.glossaryId,
      glossaryName: term.glossary.name
    });

    // Clear the cached explanation to force regeneration
    console.log('\n🗑️  Lösche gecachte Erklärung...');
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
        deviceDesktop: null,
        difficulty: null
      }
    });
    console.log('✅ Cache gelöscht');

    // Wait a bit for the database to sync
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Call the explanation API to regenerate all SEO data
    console.log('\n🔄 Generiere SEO-Daten neu...');
    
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
      const errorText = await response.text();
      console.log('❌ Fehler beim API-Aufruf:', response.status, errorText);
      return;
    }

    const result = await response.json();
    console.log('\n✅ SEO-Daten erfolgreich generiert!');
    console.log('API Response:', JSON.stringify(result, null, 2));
    
    // Wait a bit for the database to sync
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Verify the updated data
    const updatedTerm = await prisma.seoTerm.findUnique({
      where: { id: term.id }
    });

    console.log('\n📊 Aktualisierte SEO-Daten in der Datenbank:');
    console.log('- Suchvolumen:', updatedTerm?.searchVolume || 'N/A');
    console.log('- Anzahl Klicks:', updatedTerm?.clickCount || 'N/A');
    console.log('- Wettbewerb:', updatedTerm?.competition || 'N/A');
    console.log('- Trend:', updatedTerm?.trend || 'N/A');
    console.log('- CPC:', updatedTerm?.cpc || 'N/A');
    console.log('- Suchintention:', updatedTerm?.searchIntent || 'N/A');
    console.log('- Device Mobile:', updatedTerm?.deviceMobile || 'N/A');
    console.log('- Device Desktop:', updatedTerm?.deviceDesktop || 'N/A');
    console.log('- Schwierigkeit:', updatedTerm?.difficulty || 'N/A');

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

refreshApotheke();
