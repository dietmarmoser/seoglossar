
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

// GET: Alle Glossare abrufen (nur für Admins)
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

    const glossaries = await db.glossary.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        _count: {
          select: {
            terms: true,
            shares: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(glossaries);
  } catch (error) {
    console.error('Error fetching glossaries:', error);
    return NextResponse.json(
      { error: 'Fehler beim Abrufen der Glossare' },
      { status: 500 }
    );
  }
}
