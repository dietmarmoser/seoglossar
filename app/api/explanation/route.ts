
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getKeywordMetrics } from '@/lib/google-ads';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

// Helper function to enrich related terms with DB data (price, websiteUrl)
async function enrichRelatedTerms(relatedTerms: string[], glossaryId: number) {
  const enrichedTerms = await Promise.all(
    relatedTerms.map(async (termName) => {
      // Try to find this term in the database
      const dbTerm = await prisma.seoTerm.findFirst({
        where: {
          term: {
            equals: termName.trim(),
            mode: 'insensitive'
          },
          glossaryId: glossaryId
        },
        select: {
          term: true,
          price: true,
          websiteUrl: true
        }
      });

      // Return enriched data if found, otherwise just the term name
      if (dbTerm) {
        return {
          term: dbTerm.term,
          price: dbTerm.price,
          websiteUrl: dbTerm.websiteUrl,
          inDatabase: true
        };
      }

      return {
        term: termName,
        price: null,
        websiteUrl: null,
        inDatabase: false
      };
    })
  );

  return enrichedTerms;
}

export async function POST(request: NextRequest) {
  try {
    const { term, definition, price, websiteUrl, glossaryId } = await request.json();

    if (!term || !definition) {
      return NextResponse.json({ error: 'Begriff und Definition sind erforderlich' }, { status: 400 });
    }

    // Get glossary type early to check if we need keywords
    let isKeywordGlossary = false;
    if (glossaryId) {
      const glossary = await prisma.glossary.findUnique({
        where: { id: glossaryId },
        select: { type: true }
      });
      
      if (glossary && glossary.type === 'KEYWORD') {
        isKeywordGlossary = true;
      }
    }

    // Check if we already have a cached explanation for this term
    if (glossaryId) {
      const existingTerm = await prisma.seoTerm.findFirst({
        where: {
          term: {
            equals: term.trim(),
            mode: 'insensitive'
          },
          glossaryId: glossaryId
        }
      });

      // If we have a cached explanation, return it immediately
      if (existingTerm?.explanation) {
        try {
          const cachedData = JSON.parse(existingTerm.explanation);
          
          // Enrich related terms with DB data if available (backward compatibility)
          const enrichedRelatedTerms = await enrichRelatedTerms(
            cachedData.relatedTerms || [],
            glossaryId
          );
          
          // Enrich short-tail and long-tail keywords from database first, fallback to cached data
          let shortTailFromDB = [];
          let longTailFromDB = [];
          
          try {
            if (existingTerm.shortTailKeywords) {
              shortTailFromDB = JSON.parse(existingTerm.shortTailKeywords);
            }
            if (existingTerm.longTailKeywords) {
              longTailFromDB = JSON.parse(existingTerm.longTailKeywords);
            }
          } catch (e) {
            console.error('Error parsing keywords from DB:', e);
          }
          
          const enrichedShortTail = (shortTailFromDB.length > 0 ? shortTailFromDB : cachedData.shortTailKeywords)
            ? await enrichRelatedTerms(shortTailFromDB.length > 0 ? shortTailFromDB : cachedData.shortTailKeywords, glossaryId)
            : [];
          
          const enrichedLongTail = (longTailFromDB.length > 0 ? longTailFromDB : cachedData.longTailKeywords)
            ? await enrichRelatedTerms(longTailFromDB.length > 0 ? longTailFromDB : cachedData.longTailKeywords, glossaryId)
            : [];
          
          const response: any = {
            explanation: cachedData.explanation || '',
            examples: cachedData.examples || [],
            relatedTerms: enrichedRelatedTerms // Keep for backward compatibility
          };
          
          // Check if keywords are missing for keyword glossaries (check both DB and cache)
          const shouldRegenerateKeywords = isKeywordGlossary && 
            (shortTailFromDB.length === 0 || longTailFromDB.length === 0) &&
            (!cachedData.shortTailKeywords || !cachedData.longTailKeywords);
          
          if (shouldRegenerateKeywords) {
            console.log('Keywords missing in cache for keyword glossary, regenerating...');
            // Don't use cache, force regeneration by continuing to LLM API call
          } else {
            // Use cached data
            // Add short-tail and long-tail keywords if available
            if (enrichedShortTail.length > 0) response.shortTailKeywords = enrichedShortTail;
            if (enrichedLongTail.length > 0) response.longTailKeywords = enrichedLongTail;
          
            // Add SEO metrics from database (preferring DB over cached JSON)
            if (existingTerm.searchVolume) response.searchVolume = existingTerm.searchVolume;
            if (existingTerm.difficulty) response.difficulty = existingTerm.difficulty;
            if (existingTerm.clickCount) response.clickCount = existingTerm.clickCount;
            if (existingTerm.competition) response.competition = existingTerm.competition;
            if (existingTerm.trend) response.trend = existingTerm.trend;
            if (existingTerm.cpc) response.cpc = existingTerm.cpc;
            if (existingTerm.searchIntent) response.searchIntent = existingTerm.searchIntent;
            if (existingTerm.deviceMobile) response.deviceMobile = existingTerm.deviceMobile;
            if (existingTerm.deviceDesktop) response.deviceDesktop = existingTerm.deviceDesktop;
            
            // Fallback to cached JSON if not in DB fields
            if (!response.clickCount && cachedData.clickCount) response.clickCount = cachedData.clickCount;
            if (!response.competition && cachedData.competition) response.competition = cachedData.competition;
            if (!response.trend && cachedData.trend) response.trend = cachedData.trend;
            if (!response.cpc && cachedData.cpc) response.cpc = cachedData.cpc;
            if (!response.searchIntent && cachedData.searchIntent) response.searchIntent = cachedData.searchIntent;
            if (!response.deviceMobile && cachedData.deviceMobile) response.deviceMobile = cachedData.deviceMobile;
            if (!response.deviceDesktop && cachedData.deviceDesktop) response.deviceDesktop = cachedData.deviceDesktop;
            
            // Add cached related keywords and frequent questions if available
            if (cachedData.relatedKeywords) response.relatedKeywords = cachedData.relatedKeywords;
            if (cachedData.frequentQuestions) response.frequentQuestions = cachedData.frequentQuestions;
            
            return NextResponse.json(response);
          }
        } catch (parseError) {
          console.error('Error parsing cached explanation:', parseError);
          // Continue to generate new explanation if cached data is corrupted
        }
      }
    }

    // Get the glossary to retrieve the system prompt
    let systemPrompt = "Du bist ein freundlicher Experte, der komplexe Themen einfach erklärt.";
    
    if (glossaryId) {
      const glossary = await prisma.glossary.findUnique({
        where: { id: glossaryId },
        select: { systemPrompt: true }
      });
      
      if (glossary && glossary.systemPrompt) {
        systemPrompt = glossary.systemPrompt;
      }
    }

    // Check if this glossary contains programs/tools by checking other terms
    let isProgram = !!(price || websiteUrl); // Default: check current term
    
    if (glossaryId && !isProgram) {
      // If current term doesn't have price/url, check if other terms in glossary do
      const glossaryTermsWithPriceOrUrl = await prisma.seoTerm.count({
        where: {
          glossaryId: glossaryId,
          OR: [
            { price: { not: null } },
            { websiteUrl: { not: null } }
          ]
        }
      });
      
      // If any terms in this glossary have price or URL, treat it as a program glossary
      isProgram = glossaryTermsWithPriceOrUrl > 0;
    }
    
    // Build additional context for programs
    let programContext = '';
    if (isProgram) {
      programContext = '\n\n**Hinweis:** Dies ist ein Programm/Tool.';
      if (price) {
        programContext += `\nPreis: ${price}`;
      }
      if (websiteUrl) {
        programContext += `\nWebsite: ${websiteUrl}`;
      }
    }

    // Prepare the prompt for the LLM API based on glossary type
    let messages;
    
    if (isKeywordGlossary) {
      // Special prompt for keyword glossaries
      messages = [
        {
          role: "user",
          content: `${systemPrompt}

Analysiere das folgende SEO-Keyword und generiere eine detaillierte SEO-Analyse mit Keyword-Vorschlägen und geschätzten SEO-Metriken.

Keyword: "${term}"
Definition: "${definition}"

Bitte antworte im JSON-Format mit der folgenden Struktur:
{
  "explanation": "Kurze SEO-Analyse des Keywords: Suchintention, Zielgruppe, Wettbewerb",
  "examples": [
    "Content-Idee 1: Konkreter Vorschlag für Content um dieses Keyword",
    "Content-Idee 2: Zweiter Vorschlag für Content-Marketing"
  ],
  "shortTailKeywords": [
    "Short-Tail-Keyword 1 (1-2 Wörter)",
    "Short-Tail-Keyword 2 (1-2 Wörter)",
    "Short-Tail-Keyword 3 (1-2 Wörter)",
    "Short-Tail-Keyword 4 (1-2 Wörter)",
    "Short-Tail-Keyword 5 (1-2 Wörter)"
  ],
  "longTailKeywords": [
    "Long-Tail-Keyword 1 (3-5 Wörter, spezifische Suchanfrage)",
    "Long-Tail-Keyword 2 (3-5 Wörter, spezifische Suchanfrage)",
    "Long-Tail-Keyword 3 (4-6 Wörter, Frageformat möglich)",
    "Long-Tail-Keyword 4 (3-5 Wörter, spezifische Suchanfrage)",
    "Long-Tail-Keyword 5 (4-6 Wörter, Frageformat möglich)",
    "Long-Tail-Keyword 6 (3-5 Wörter, spezifische Suchanfrage)",
    "Long-Tail-Keyword 7 (4-6 Wörter, spezifische Suchanfrage)",
    "Long-Tail-Keyword 8 (3-5 Wörter, spezifische Suchanfrage)"
  ],
  "searchVolume": "Geschätzte monatliche Suchanfragen (z.B. '~5.400' oder '1.000-10.000')",
  "clickCount": "Geschätzte Anzahl Klicks pro Monat (z.B. '~2.100' oder '500-2.000')",
  "competition": "Wettbewerb als Prozentsatz (z.B. '75%' für hohen Wettbewerb)",
  "trend": "Trend-Entwicklung (z.B. 'Steigend', 'Stabil', 'Fallend', 'Saisonal')",
  "cpc": "Geschätzter Cost-per-Click (z.B. '€2.50' oder '€1.20-€3.80')",
  "searchIntent": "Hauptsuchintention (z.B. 'Informational', 'Navigational', 'Transactional', 'Commercial')",
  "deviceMobile": "Anteil Mobile-Suchen als Prozentsatz (z.B. '65%')",
  "deviceDesktop": "Anteil Desktop-Suchen als Prozentsatz (z.B. '35%')",
  "difficulty": "Geschätzte SEO-Schwierigkeit (z.B. 'Leicht', 'Mittel', 'Schwer', 'Sehr schwer')"
}

WICHTIG: 
- Short-Tail-Keywords: 1-2 Wörter, hohe Suchvolumen, allgemeine Begriffe
- Long-Tail-Keywords: 3-6 Wörter, spezifischere Suchanfragen, oft mit Fragen oder Kontext
- Alle Metriken sind geschätzte Werte basierend auf typischen SEO-Daten
- Generiere mindestens 5 Short-Tail und 8 Long-Tail Keywords
Antworte nur mit gültigem JSON. Keine Markdown, keine Codeblöcke.`
        }
      ];
    } else {
      // Original prompt for standard glossaries (without short/long-tail keywords)
      messages = [
        {
          role: "user",
          content: `${systemPrompt}

Für den gegebenen ${isProgram ? 'Programm/Tool' : 'Begriff'}, generiere eine anfängerfreundliche Erklärung, 1-2 konkrete praktische Anwendungsbeispiele und verwandte Begriffe.

${isProgram ? 'Programm/Tool' : 'Begriff'}: "${term}"
Definition: "${definition}"${programContext}

${isProgram ? 'Fokussiere dich auf die praktischen Funktionen, Hauptmerkmale und Anwendungsfälle des Programms. Schlage ähnliche Programme/Tools als Alternative vor - sowohl direkte Konkurrenten als auch ergänzende Tools.' : ''}

Bitte antworte im JSON-Format mit der folgenden Struktur:
{
  "explanation": "Anfängerfreundliche Erklärung ${isProgram ? 'des Programms' : 'des Begriffs'}",
  "examples": [
    "Erstes praktisches Beispiel",
    "Zweites praktisches Beispiel"
  ],
  "relatedTerms": [
    ${isProgram ? '"Ähnliches Programm 1"' : '"Verwandter Begriff 1"'},
    ${isProgram ? '"Ähnliches Programm 2"' : '"Verwandter Begriff 2"'}, 
    ${isProgram ? '"Ähnliches Programm 3"' : '"Verwandter Begriff 3"'},
    ${isProgram ? '"Ähnliches Programm 4"' : '"Verwandter Begriff 4"'},
    ${isProgram ? '"Ähnliches Programm 5"' : '"Verwandter Begriff 5"'},
    ${isProgram ? '"Ähnliches Programm 6"' : '"Verwandter Begriff 6"'},
    ${isProgram ? '"Ähnliches Programm 7"' : '"Verwandter Begriff 7"'},
    ${isProgram ? '"Ähnliches Programm 8"' : '"Verwandter Begriff 8"'}
  ]
}

Antworte nur mit gültigem JSON. Keine Markdown, keine Codeblöcke.`
        }
      ];
    }

    // Call the LLM API without streaming - simpler and more reliable
    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 2000,
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Fehler bei der API-Anfrage' }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      return NextResponse.json({ error: 'Keine Antwort von der KI erhalten' }, { status: 500 });
    }

    try {
      const result = JSON.parse(content.trim());
      
      // For keyword glossaries, try to get REAL data from Google Keyword Planner
      let googleMetrics = null;
      if (isKeywordGlossary) {
        try {
          console.log('Fetching real keyword data from Google Keyword Planner for:', term);
          googleMetrics = await getKeywordMetrics(term);
          
          if (googleMetrics) {
            console.log('Successfully fetched Google metrics:', googleMetrics);
            // Override AI estimates with real Google data
            result.searchVolume = googleMetrics.searchVolume;
            result.competition = googleMetrics.competition;
            result.cpc = googleMetrics.cpc;
            result.trend = googleMetrics.trend;
            result.clickCount = googleMetrics.clickCount;
            result.searchIntent = googleMetrics.searchIntent;
            result.deviceMobile = googleMetrics.deviceMobile;
            result.deviceDesktop = googleMetrics.deviceDesktop;
            result.difficulty = googleMetrics.difficulty;
            
            // Add related keywords from Google Keyword Planner
            if (googleMetrics.relatedKeywords && googleMetrics.relatedKeywords.length > 0) {
              result.relatedKeywords = googleMetrics.relatedKeywords;
            }
          } else {
            console.log('No Google metrics available, using AI estimates');
          }
        } catch (googleError) {
          console.error('Error fetching Google Keyword Planner data:', googleError);
          console.log('Falling back to AI estimates');
          // Continue with AI estimates as fallback
        }
      }
      
      // Generate frequent questions using AI for all glossaries
      try {
        console.log('Generating frequent questions for:', term);
        const questionsResponse = await fetch('https://apps.abacus.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{
              role: "user",
              content: `Generiere 5-7 häufig gestellte Fragen zum Thema "${term}" mit kurzen, prägnanten Antworten (1-2 Sätze pro Antwort).

Definition des Begriffs: "${definition}"

Antworte im JSON-Format:
{
  "questions": [
    {
      "question": "Erste häufige Frage?",
      "answer": "Kurze, prägnante Antwort in 1-2 Sätzen."
    },
    {
      "question": "Zweite häufige Frage?",
      "answer": "Kurze, prägnante Antwort in 1-2 Sätzen."
    }
  ]
}

WICHTIG: Fragen sollten praktisch, relevant und für Anfänger verständlich sein. Antworte nur mit gültigem JSON.`
            }],
            max_tokens: 1000,
            temperature: 0.7,
            response_format: { type: "json_object" }
          }),
        });
        
        if (questionsResponse.ok) {
          const questionsData = await questionsResponse.json();
          const questionsContent = questionsData.choices?.[0]?.message?.content;
          
          if (questionsContent) {
            const questionsResult = JSON.parse(questionsContent.trim());
            if (questionsResult.questions && questionsResult.questions.length > 0) {
              result.frequentQuestions = questionsResult.questions;
              console.log('Successfully generated', questionsResult.questions.length, 'questions');
            }
          }
        }
      } catch (questionsError) {
        console.error('Error generating frequent questions:', questionsError);
        // Continue without questions if generation fails
      }
      
      // Cache the explanation in the database for future requests
      if (glossaryId) {
        try {
          const explanationData: any = {
            explanation: result.explanation,
            examples: result.examples,
            relatedTerms: result.relatedTerms || [] // Keep for backward compatibility
          };
          
          // Add short-tail and long-tail keywords if available
          if (result.shortTailKeywords) explanationData.shortTailKeywords = result.shortTailKeywords;
          if (result.longTailKeywords) explanationData.longTailKeywords = result.longTailKeywords;
          
          // Add all SEO metrics to the JSON cache
          if (result.clickCount) explanationData.clickCount = result.clickCount;
          if (result.competition) explanationData.competition = result.competition;
          if (result.trend) explanationData.trend = result.trend;
          if (result.cpc) explanationData.cpc = result.cpc;
          if (result.searchIntent) explanationData.searchIntent = result.searchIntent;
          if (result.deviceMobile) explanationData.deviceMobile = result.deviceMobile;
          if (result.deviceDesktop) explanationData.deviceDesktop = result.deviceDesktop;
          
          // Add related keywords and frequent questions to the cache
          if (result.relatedKeywords) explanationData.relatedKeywords = result.relatedKeywords;
          if (result.frequentQuestions) explanationData.frequentQuestions = result.frequentQuestions;
          
          const updateData: any = {
            explanation: JSON.stringify(explanationData)
          };
          
          // Add all SEO fields to database (for all glossary types)
          if (result.searchVolume) updateData.searchVolume = result.searchVolume;
          if (result.difficulty) updateData.difficulty = result.difficulty;
          if (result.clickCount) updateData.clickCount = result.clickCount;
          if (result.competition) updateData.competition = result.competition;
          if (result.trend) updateData.trend = result.trend;
          if (result.cpc) updateData.cpc = result.cpc;
          if (result.searchIntent) updateData.searchIntent = result.searchIntent;
          if (result.deviceMobile) updateData.deviceMobile = result.deviceMobile;
          if (result.deviceDesktop) updateData.deviceDesktop = result.deviceDesktop;
          // Store keyword categories as JSON
          if (result.shortTailKeywords && result.shortTailKeywords.length > 0) {
            updateData.shortTailKeywords = JSON.stringify(result.shortTailKeywords);
          }
          if (result.longTailKeywords && result.longTailKeywords.length > 0) {
            updateData.longTailKeywords = JSON.stringify(result.longTailKeywords);
          }
          
          await prisma.seoTerm.updateMany({
            where: {
              term: {
                equals: term.trim(),
                mode: 'insensitive'
              },
              glossaryId: glossaryId
            },
            data: updateData
          });
        } catch (dbError) {
          console.error('Error caching explanation:', dbError);
          // Continue even if caching fails
        }
      }

      // Enrich related terms with DB data if available (backward compatibility)
      const enrichedRelatedTerms = await enrichRelatedTerms(
        result.relatedTerms || [],
        glossaryId || 0
      );
      
      // Enrich short-tail and long-tail keywords if they exist
      const enrichedShortTail = result.shortTailKeywords 
        ? await enrichRelatedTerms(result.shortTailKeywords, glossaryId || 0)
        : [];
      
      const enrichedLongTail = result.longTailKeywords
        ? await enrichRelatedTerms(result.longTailKeywords, glossaryId || 0)
        : [];
      
      const response: any = {
        explanation: result.explanation || '',
        examples: result.examples || [],
        relatedTerms: enrichedRelatedTerms // Keep for backward compatibility
      };
      
      // Add short-tail and long-tail keywords if available
      if (enrichedShortTail.length > 0) response.shortTailKeywords = enrichedShortTail;
      if (enrichedLongTail.length > 0) response.longTailKeywords = enrichedLongTail;
      
      // Add keyword-specific data if available
      if (isKeywordGlossary) {
        if (result.searchVolume) response.searchVolume = result.searchVolume;
        if (result.clickCount) response.clickCount = result.clickCount;
        if (result.competition) response.competition = result.competition;
        if (result.trend) response.trend = result.trend;
        if (result.cpc) response.cpc = result.cpc;
        if (result.searchIntent) response.searchIntent = result.searchIntent;
        if (result.deviceMobile) response.deviceMobile = result.deviceMobile;
        if (result.deviceDesktop) response.deviceDesktop = result.deviceDesktop;
        if (result.difficulty) response.difficulty = result.difficulty;
      }
      
      // Add related keywords and frequent questions for all glossaries
      if (result.relatedKeywords) response.relatedKeywords = result.relatedKeywords;
      if (result.frequentQuestions) response.frequentQuestions = result.frequentQuestions;
      
      return NextResponse.json(response);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json({ error: 'Fehler beim Verarbeiten der Antwort' }, { status: 500 });
    }

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Interner Server-Fehler' }, { status: 500 });
  }
}
