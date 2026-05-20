require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkKeywords() {
  try {
    // Find Keywords Apotheke glossary
    const glossary = await prisma.glossary.findFirst({
      where: { name: 'Keywords Apotheke' }
    });
    
    if (!glossary) {
      console.log('Glossary "Keywords Apotheke" not found');
      return;
    }
    
    console.log('Found glossary:', glossary.name, 'ID:', glossary.id);
    
    // Get a few terms from this glossary
    const terms = await prisma.seoTerm.findMany({
      where: { glossaryId: glossary.id },
      take: 3
    });
    
    console.log('\nChecking keywords in cached data:');
    for (const term of terms) {
      console.log('\nTerm:', term.term);
      
      if (term.explanation) {
        try {
          const cached = JSON.parse(term.explanation);
          console.log('  Has shortTailKeywords:', !!cached.shortTailKeywords, cached.shortTailKeywords?.length || 0);
          console.log('  Has longTailKeywords:', !!cached.longTailKeywords, cached.longTailKeywords?.length || 0);
          if (cached.shortTailKeywords && cached.shortTailKeywords.length > 0) {
            console.log('  Short-tail samples:', cached.shortTailKeywords.slice(0, 2));
          }
          if (cached.longTailKeywords && cached.longTailKeywords.length > 0) {
            console.log('  Long-tail samples:', cached.longTailKeywords.slice(0, 2));
          }
        } catch (e) {
          console.log('  Error parsing cached data:', e.message);
        }
      } else {
        console.log('  No explanation cached');
      }
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkKeywords();
