
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

// GET all terms (with optional glossary filter)
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const glossaryId = searchParams.get('glossaryId');

    const terms = await prisma.seoTerm.findMany({
      where: {
        ...(glossaryId ? { glossaryId: parseInt(glossaryId) } : {}),
        glossary: {
          OR: [
            // Eigene Glossare
            { userId: user.userId },
            // Freigegebene Glossare
            {
              shares: {
                some: {
                  userId: user.userId
                }
              }
            },
            // Öffentliche Glossare
            { isPrivate: false }
          ]
        }
      },
      include: {
        glossary: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        }
      },
      orderBy: {
        term: 'asc'
      }
    });

    return NextResponse.json(terms);
  } catch (error) {
    console.error('Error fetching terms:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Begriffe' }, { status: 500 });
  }
}

// POST new term
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    // Check if user has permission to add terms
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { canAddTerms: true, role: true }
    });

    if (!userData?.canAddTerms && userData?.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Sie haben keine Berechtigung, neue Begriffe hinzuzufügen' },
        { status: 403 }
      );
    }

    const { term, definition, price, websiteUrl, glossaryId } = await request.json();

    if (!term || !definition) {
      return NextResponse.json({ error: 'Begriff und Definition sind erforderlich' }, { status: 400 });
    }

    if (!glossaryId) {
      return NextResponse.json({ error: 'Glossar muss ausgewählt werden' }, { status: 400 });
    }

    // Check if user has access to glossary (eigenes oder freigegebenes)
    const glossary = await prisma.glossary.findFirst({
      where: {
        id: glossaryId,
        OR: [
          { userId: user.userId },
          {
            shares: {
              some: {
                userId: user.userId
              }
            }
          }
        ]
      }
    });

    if (!glossary && userData?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Glossar nicht gefunden oder kein Zugriff' }, { status: 404 });
    }

    // Check if term already exists in this glossary
    const existingTerm = await prisma.seoTerm.findFirst({
      where: {
        term: {
          equals: term.trim(),
          mode: 'insensitive'
        },
        glossaryId: glossaryId
      }
    });

    if (existingTerm) {
      return NextResponse.json({ error: 'Begriff existiert bereits in diesem Glossar' }, { status: 400 });
    }

    // Create new term
    const newTerm = await prisma.seoTerm.create({
      data: {
        term: term.trim(),
        definition: definition.trim(),
        price: price?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
        glossaryId: glossaryId
      },
      include: {
        glossary: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        }
      }
    });

    return NextResponse.json(newTerm, { status: 201 });
  } catch (error) {
    console.error('Error creating term:', error);
    return NextResponse.json({ error: 'Fehler beim Hinzufügen des Begriffs' }, { status: 500 });
  }
}

// PUT update term
export async function PUT(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const { id, term, definition, price, websiteUrl } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Begriff-ID ist erforderlich' }, { status: 400 });
    }

    if (!term || !definition) {
      return NextResponse.json({ error: 'Begriff und Definition sind erforderlich' }, { status: 400 });
    }

    // Check if user is admin or has access to the term's glossary
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true }
    });

    const existingTerm = await prisma.seoTerm.findUnique({
      where: { id },
      include: {
        glossary: true
      }
    });

    if (!existingTerm) {
      return NextResponse.json({ error: 'Begriff nicht gefunden' }, { status: 404 });
    }

    // Check permissions
    const hasAccess = userData?.role === 'ADMIN' || 
      existingTerm.glossary.userId === user.userId ||
      await prisma.glossaryShare.findFirst({
        where: {
          glossaryId: existingTerm.glossaryId,
          userId: user.userId
        }
      });

    if (!hasAccess) {
      return NextResponse.json({ error: 'Keine Berechtigung zum Bearbeiten dieses Begriffs' }, { status: 403 });
    }

    // Update term
    const updatedTerm = await prisma.seoTerm.update({
      where: { id },
      data: {
        term: term.trim(),
        definition: definition.trim(),
        price: price?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
      },
      include: {
        glossary: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        }
      }
    });

    return NextResponse.json(updatedTerm);
  } catch (error) {
    console.error('Error updating term:', error);
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Begriffs' }, { status: 500 });
  }
}

// DELETE term
export async function DELETE(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const termId = searchParams.get('id');

    if (!termId) {
      return NextResponse.json({ error: 'Begriff-ID ist erforderlich' }, { status: 400 });
    }

    const id = parseInt(termId);

    // Check if user is admin or has access to the term's glossary
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true }
    });

    const existingTerm = await prisma.seoTerm.findUnique({
      where: { id },
      include: {
        glossary: true
      }
    });

    if (!existingTerm) {
      return NextResponse.json({ error: 'Begriff nicht gefunden' }, { status: 404 });
    }

    // Check permissions
    const hasAccess = userData?.role === 'ADMIN' || 
      existingTerm.glossary.userId === user.userId ||
      await prisma.glossaryShare.findFirst({
        where: {
          glossaryId: existingTerm.glossaryId,
          userId: user.userId
        }
      });

    if (!hasAccess) {
      return NextResponse.json({ error: 'Keine Berechtigung zum Löschen dieses Begriffs' }, { status: 403 });
    }

    // Delete term
    await prisma.seoTerm.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Begriff erfolgreich gelöscht' });
  } catch (error) {
    console.error('Error deleting term:', error);
    return NextResponse.json({ error: 'Fehler beim Löschen des Begriffs' }, { status: 500 });
  }
}
