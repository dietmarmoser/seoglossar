import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function checkGlossaries() {
  try {
    const glossaries = await prisma.glossary.findMany({
      select: {
        id: true,
        name: true,
        type: true,
        _count: {
          select: {
            terms: true
          }
        }
      }
    });

    console.log('Verfügbare Glossare:\n');
    glossaries.forEach(g => {
      console.log(`ID ${g.id}: ${g.name} (Typ: ${g.type}, ${g._count.terms} Begriffe)`);
    });

  } catch (error) {
    console.error('Fehler:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkGlossaries();
