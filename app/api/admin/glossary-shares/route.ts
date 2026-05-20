
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

// GET: Alle Glossar-Freigaben abrufen (nur für Admins)
export async function GET(req: NextRequest) {
  try {
    const authUser = await verifyAuth(req);
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Keine Berechtigung. Admin-Zugriff erforderlich.' },
        { status: 403 }
      );
    }

    const shares = await db.glossaryShare.findMany({
      include: {
        glossary: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(shares);
  } catch (error) {
    console.error('Error fetching glossary shares:', error);
    return NextResponse.json(
      { error: 'Fehler beim Abrufen der Glossar-Freigaben' },
      { status: 500 }
    );
  }
}

// POST: Glossar einem Benutzer zuweisen (nur für Admins)
export async function POST(req: NextRequest) {
  try {
    const authUser = await verifyAuth(req);
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Keine Berechtigung. Admin-Zugriff erforderlich.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { glossaryId, userId } = body;

    if (!glossaryId || !userId) {
      return NextResponse.json(
        { error: 'Glossar-ID und Benutzer-ID sind erforderlich' },
        { status: 400 }
      );
    }

    // Prüfen ob Glossar existiert
    const glossary = await db.glossary.findUnique({
      where: { id: glossaryId },
    });

    if (!glossary) {
      return NextResponse.json(
        { error: 'Glossar nicht gefunden' },
        { status: 404 }
      );
    }

    // Prüfen ob Benutzer existiert
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Benutzer nicht gefunden' },
        { status: 404 }
      );
    }

    // Prüfen ob der Benutzer bereits der Besitzer ist
    if (glossary.userId === userId) {
      return NextResponse.json(
        { error: 'Der Benutzer ist bereits der Besitzer dieses Glossars' },
        { status: 400 }
      );
    }

    // Prüfen ob bereits eine Freigabe existiert
    const existingShare = await db.glossaryShare.findUnique({
      where: {
        glossaryId_userId: {
          glossaryId,
          userId,
        },
      },
    });

    if (existingShare) {
      return NextResponse.json(
        { error: 'Dieses Glossar ist bereits für diesen Benutzer freigegeben' },
        { status: 400 }
      );
    }

    // Neue Freigabe erstellen
    const share = await db.glossaryShare.create({
      data: {
        glossaryId,
        userId,
      },
      include: {
        glossary: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(share, { status: 201 });
  } catch (error) {
    console.error('Error creating glossary share:', error);
    return NextResponse.json(
      { error: 'Fehler beim Zuweisen des Glossars' },
      { status: 500 }
    );
  }
}

// DELETE: Glossar-Freigabe entfernen (nur für Admins)
export async function DELETE(req: NextRequest) {
  try {
    const authUser = await verifyAuth(req);
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Keine Berechtigung. Admin-Zugriff erforderlich.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const shareId = searchParams.get('shareId');

    if (!shareId) {
      return NextResponse.json(
        { error: 'Freigabe-ID ist erforderlich' },
        { status: 400 }
      );
    }

    await db.glossaryShare.delete({
      where: { id: parseInt(shareId) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting glossary share:', error);
    return NextResponse.json(
      { error: 'Fehler beim Entfernen der Glossar-Freigabe' },
      { status: 500 }
    );
  }
}
