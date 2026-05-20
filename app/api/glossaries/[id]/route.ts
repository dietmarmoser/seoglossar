
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyAuth } from '@/lib/auth';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

// GET /api/glossaries/[id] - Get a specific glossary by ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const params = await context.params;
    const glossaryId = parseInt(params.id);

    if (isNaN(glossaryId)) {
      return NextResponse.json({ error: 'Ungültige Glossar-ID' }, { status: 400 });
    }

    // Get the glossary and check if user has access (owned or shared)
    const glossary = await prisma.glossary.findFirst({
      where: {
        id: glossaryId,
        OR: [
          { userId: user.id },
          { shares: { some: { userId: user.id } } }
        ]
      },
      select: {
        id: true,
        name: true,
        description: true,
        icon: true,
        systemPrompt: true
      }
    });

    if (!glossary) {
      return NextResponse.json({ error: 'Glossar nicht gefunden oder kein Zugriff' }, { status: 404 });
    }

    return NextResponse.json(glossary);
  } catch (error) {
    console.error('Error fetching glossary:', error);
    return NextResponse.json({ error: 'Interner Server-Fehler' }, { status: 500 });
  }
}
