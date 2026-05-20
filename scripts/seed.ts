
import { PrismaClient } from '@prisma/client';
import { SEO_TERMS } from '../lib/constants';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed users, glossaries and terms...');
  
  // Clear existing data first
  await prisma.seoTerm.deleteMany({});
  await prisma.glossaryShare.deleteMany({});
  await prisma.glossary.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('Cleared existing data');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Created admin user (email: admin@example.com, password: admin123)');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 10);
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@example.com',
      password: hashedPassword,
      name: 'Demo User',
      role: 'USER',
    },
  });
  console.log('Created demo user (email: demo@example.com, password: demo123)');

  // Create SEO Glossary
  const seoGlossary = await prisma.glossary.create({
    data: {
      name: 'SEO',
      description: 'Wichtige Begriffe und Konzepte aus der Suchmaschinenoptimierung',
      icon: '🔍',
      systemPrompt: 'Du bist ein freundlicher SEO-Experte, der komplexe Themen rund um Suchmaschinenoptimierung einfach erklärt.',
      userId: demoUser.id,
    },
  });
  console.log('Created SEO glossary');

  // Create KI Glossary
  const kiGlossary = await prisma.glossary.create({
    data: {
      name: 'KI',
      description: 'Grundlegende Begriffe aus der Künstlichen Intelligenz und Machine Learning',
      icon: '🤖',
      systemPrompt: 'Du bist ein freundlicher KI-Experte, der komplexe Konzepte der Künstlichen Intelligenz und des Machine Learning verständlich erklärt.',
      userId: demoUser.id,
    },
  });
  console.log('Created KI glossary');

  // Create Versand Glossary
  const versandGlossary = await prisma.glossary.create({
    data: {
      name: 'Versand',
      description: 'Wichtige Begriffe aus Logistik und E-Commerce Versand',
      icon: '📦',
      systemPrompt: 'Du bist ein freundlicher Logistik-Experte, der komplexe Themen rund um E-Commerce-Versand und Logistik einfach erklärt.',
      userId: demoUser.id,
    },
  });
  console.log('Created Versand glossary');

  // Insert SEO terms
  let createdCount = 0;
  for (const term of SEO_TERMS) {
    try {
      await prisma.seoTerm.create({
        data: {
          term: term.term,
          definition: term.definition,
          glossaryId: seoGlossary.id,
        },
      });
      createdCount++;
    } catch (error) {
      console.error(`Error creating term "${term.term}":`, error);
    }
  }
  console.log(`Seeded ${createdCount} SEO terms`);

  // Sample KI terms
  const kiTerms = [
    { term: 'Machine Learning', definition: 'Ein Teilbereich der KI, bei dem Algorithmen aus Daten lernen und sich verbessern, ohne explizit programmiert zu werden.' },
    { term: 'Neural Network', definition: 'Ein künstliches neuronales Netzwerk, das nach dem Vorbild des menschlichen Gehirns strukturiert ist und zur Mustererkennung verwendet wird.' },
    { term: 'Deep Learning', definition: 'Eine Methode des maschinellen Lernens, die mehrschichtige neuronale Netze verwendet, um komplexe Muster in großen Datenmengen zu erkennen.' },
    { term: 'Natural Language Processing', definition: 'NLP ermöglicht Computern, menschliche Sprache zu verstehen, zu interpretieren und darauf zu reagieren.' },
    { term: 'Training Data', definition: 'Datensätze, die verwendet werden, um ein Machine-Learning-Modell zu trainieren und seine Parameter anzupassen.' },
  ];

  for (const term of kiTerms) {
    try {
      await prisma.seoTerm.create({
        data: {
          term: term.term,
          definition: term.definition,
          glossaryId: kiGlossary.id,
        },
      });
    } catch (error) {
      console.error(`Error creating KI term "${term.term}":`, error);
    }
  }
  console.log(`Seeded ${kiTerms.length} KI terms`);

  // Sample Versand terms
  const versandTerms = [
    { term: 'Dropshipping', definition: 'Ein Geschäftsmodell, bei dem der Händler die Produkte nicht selbst auf Lager hat, sondern direkt vom Lieferanten an den Kunden versendet.' },
    { term: 'Fulfillment', definition: 'Der gesamte Prozess von der Bestellannahme über Lagerung, Kommissionierung, Verpackung bis zur Auslieferung der Ware an den Kunden.' },
    { term: 'Tracking Number', definition: 'Eine eindeutige Identifikationsnummer, mit der Sendungen während des Transports verfolgt werden können.' },
    { term: 'Versanddienstleister', definition: 'Unternehmen wie DHL, UPS oder Hermes, die den physischen Transport von Waren übernehmen.' },
    { term: 'Retoure', definition: 'Die Rücksendung von Waren durch den Kunden an den Händler oder Hersteller.' },
  ];

  for (const term of versandTerms) {
    try {
      await prisma.seoTerm.create({
        data: {
          term: term.term,
          definition: term.definition,
          glossaryId: versandGlossary.id,
        },
      });
    } catch (error) {
      console.error(`Error creating Versand term "${term.term}":`, error);
    }
  }
  console.log(`Seeded ${versandTerms.length} Versand terms`);

  // Verify the data
  const totalGlossaries = await prisma.glossary.count();
  const totalTerms = await prisma.seoTerm.count();
  console.log(`\nSeeding complete!`);
  console.log(`Total glossaries: ${totalGlossaries}`);
  console.log(`Total terms: ${totalTerms}`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
