
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { term, definition } = await request.json();

    if (!term || !definition) {
      return NextResponse.json({ error: 'Begriff und Definition sind erforderlich' }, { status: 400 });
    }

    // Prepare the prompt for the LLM API
    const messages = [
      {
        role: "user",
        content: `Du bist ein strenger SEO-Experte. Prüfe, ob der folgende Begriff und seine Definition für das Thema "Suchmaschinenoptimierung" relevant sind.

Begriff: "${term}"
Definition: "${definition}"

Bitte antworte im JSON-Format mit der folgenden Struktur:
{
  "isValid": true/false,
  "reason": "Begründung warum der Begriff SEO-relevant ist oder nicht"
}

Ein Begriff ist SEO-relevant wenn er direkt oder indirekt mit Suchmaschinenoptimierung, Website-Performance, Online-Marketing, Content-Erstellung für Suchmaschinen oder verwandten digitalen Marketing-Aspekten zu tun hat.

Antworte nur mit gültigem JSON. Keine Markdown, keine Codeblöcke.`
      }
    ];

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
        max_tokens: 500,
        temperature: 0.3,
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
      return NextResponse.json({
        isValid: result.isValid || false,
        reason: result.reason || 'Die Validierung konnte nicht durchgeführt werden.'
      });
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json({ 
        isValid: false,
        reason: 'Die Validierung konnte nicht durchgeführt werden. Bitte versuchen Sie es erneut.'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Interner Server-Fehler' }, { status: 500 });
  }
}
