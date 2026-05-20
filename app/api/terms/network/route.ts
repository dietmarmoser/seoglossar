
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

interface NetworkNode {
  id: string;
  term: string;
  level: number;
}

interface NetworkLink {
  source: string;
  target: string;
}

interface NetworkData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { term, glossaryId } = body;

    if (!term || !glossaryId) {
      return NextResponse.json(
        { error: 'Begriff und Glossar-ID sind erforderlich' },
        { status: 400 }
      );
    }

    // Check if user has access to this glossary
    const glossary = await prisma.glossary.findFirst({
      where: {
        id: parseInt(glossaryId),
        OR: [
          { userId: user.userId },
          { shares: { some: { userId: user.userId } } }
        ]
      },
      include: {
        terms: true
      }
    });

    if (!glossary) {
      return NextResponse.json(
        { error: 'Glossar nicht gefunden oder kein Zugriff' },
        { status: 404 }
      );
    }

    // Build simple network data (only 1 level - center node + related terms)
    const nodes: NetworkNode[] = [];
    const links: NetworkLink[] = [];

    // Add main term as center node
    nodes.push({
      id: term,
      term: term,
      level: 0
    });

    // Get system prompt for AI calls
    const systemPrompt = glossary.systemPrompt || 
      'Du bist ein freundlicher Experte, der komplexe Themen einfach erklärt.';

    // Get list of available terms in glossary for better suggestions
    const availableTerms = glossary.terms.map(t => t.term).join(', ');
    
    try {
      // Call Gemini API to get related terms
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `${systemPrompt}\n\nNenne 8 verwandte Begriffe zum Thema "${term}". 
                
Bevorzuge Begriffe aus dieser Liste (falls thematisch passend): ${availableTerms}

Gib NUR die 8 Begriffe zurück, durch Kommas getrennt, ohne Erklärungen oder Nummerierung.`
              }]
            }],
            generationConfig: {
              temperature: 0.8,
              maxOutputTokens: 300,
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        
        // Parse related terms
        const relatedTerms = text
          .split(/[,\n]/)
          .map((t: string) => t.trim())
          .filter((t: string) => t.length > 0 && t.length < 100)
          .slice(0, 8); // Max 8 related terms

        // Add related terms as nodes and create links
        for (const relatedTerm of relatedTerms) {
          nodes.push({
            id: relatedTerm,
            term: relatedTerm,
            level: 1
          });
          
          links.push({
            source: term,
            target: relatedTerm
          });
        }
      }
    } catch (error) {
      console.error('Error fetching related terms:', error);
    }

    const networkData: NetworkData = { nodes, links };

    return NextResponse.json(networkData);
  } catch (error) {
    console.error('Error building network:', error);
    return NextResponse.json(
      { error: 'Fehler beim Erstellen des Netzwerks' },
      { status: 500 }
    );
  }
}
