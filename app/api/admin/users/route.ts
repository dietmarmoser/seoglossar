
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// GET: Alle Benutzer abrufen (nur für Admins)
export async function GET(req: NextRequest) {
  try {
    const authUser = await verifyAuth(req);
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    // Prüfen ob der Benutzer Admin ist
    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Keine Berechtigung. Admin-Zugriff erforderlich.' },
        { status: 403 }
      );
    }

    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        canAddTerms: true,
        canCreateGlossaries: true,
        createdAt: true,
        _count: {
          select: {
            glossaries: true,
            sharedGlossaries: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Fehler beim Abrufen der Benutzer' },
      { status: 500 }
    );
  }
}

// POST: Neuen Benutzer erstellen (nur für Admins)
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
    const { email, password, name, role, canAddTerms, canCreateGlossaries } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'E-Mail und Passwort sind erforderlich' },
        { status: 400 }
      );
    }

    // Prüfen ob E-Mail bereits existiert
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'E-Mail ist bereits registriert' },
        { status: 400 }
      );
    }

    // Passwort hashen
    const hashedPassword = await bcrypt.hash(password, 10);

    // Neuen Benutzer erstellen
    const newUser = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        role: role === 'ADMIN' ? 'ADMIN' : 'USER',
        canAddTerms: canAddTerms ?? true,
        canCreateGlossaries: canCreateGlossaries ?? true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        canAddTerms: true,
        canCreateGlossaries: true,
        createdAt: true,
      },
    });

    return NextResponse.json(newUser, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Fehler beim Erstellen des Benutzers' },
      { status: 500 }
    );
  }
}

// PUT: Benutzer aktualisieren (nur für Admins)
export async function PUT(req: NextRequest) {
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
    const { userId, email, name, role, canAddTerms, canCreateGlossaries } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'Benutzer-ID ist erforderlich' },
        { status: 400 }
      );
    }

    // Benutzer aktualisieren
    const updatedUser = await db.user.update({
      where: { id: parseInt(userId) },
      data: {
        email: email,
        name: name || null,
        role: role === 'ADMIN' ? 'ADMIN' : 'USER',
        canAddTerms: canAddTerms ?? true,
        canCreateGlossaries: canCreateGlossaries ?? true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        canAddTerms: true,
        canCreateGlossaries: true,
        createdAt: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Fehler beim Aktualisieren des Benutzers' },
      { status: 500 }
    );
  }
}

// DELETE: Benutzer löschen (nur für Admins)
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
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Benutzer-ID ist erforderlich' },
        { status: 400 }
      );
    }

    // Verhindern, dass sich der Admin selbst löscht
    if (parseInt(userId) === authUser.id) {
      return NextResponse.json(
        { error: 'Sie können sich nicht selbst löschen' },
        { status: 400 }
      );
    }

    await db.user.delete({
      where: { id: parseInt(userId) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Fehler beim Löschen des Benutzers' },
      { status: 500 }
    );
  }
}
