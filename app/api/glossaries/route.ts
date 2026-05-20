
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// GET: Fetch all glossaries for the authenticated user (eigene + freigegebene)
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    // Eigene Glossare abrufen
    const ownGlossaries = await prisma.glossary.findMany({
      where: {
        userId: user.userId
      },
      include: {
        _count: {
          select: { terms: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Freigegebene Glossare abrufen
    const sharedGlossaries = await prisma.glossary.findMany({
      where: {
        shares: {
          some: {
            userId: user.userId
          }
        }
      },
      include: {
        _count: {
          select: { terms: true }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Öffentliche Glossare abrufen (die nicht dem Benutzer gehören)
    const publicGlossaries = await prisma.glossary.findMany({
      where: {
        AND: [
          { isPrivate: false },
          { userId: { not: user.userId } }
        ]
      },
      include: {
        _count: {
          select: { terms: true }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Markiere freigegebene Glossare
    const sharedWithFlag = sharedGlossaries.map(g => ({
      ...g,
      isShared: true
    }));

    // Markiere öffentliche Glossare
    const publicWithFlag = publicGlossaries.map(g => ({
      ...g,
      isPublic: true
    }));

    // Kombiniere alle Listen
    const allGlossaries = [...ownGlossaries, ...sharedWithFlag, ...publicWithFlag];

    return NextResponse.json(allGlossaries);
  } catch (error) {
    console.error('Error fetching glossaries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch glossaries' },
      { status: 500 }
    );
  }
}

// POST: Create a new glossary
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, icon, type, isPrivate } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Glossary name is required' },
        { status: 400 }
      );
    }

    const glossary = await prisma.glossary.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        icon: icon || null,
        type: type || 'STANDARD',
        isPrivate: isPrivate || false,
        userId: user.userId
      }
    });

    return NextResponse.json(glossary, { status: 201 });
  } catch (error: any) {
    console.error('Error creating glossary:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A glossary with this name already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create glossary' },
      { status: 500 }
    );
  }
}

// PUT: Update a glossary
export async function PUT(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, name, description, icon, systemPrompt, type, isPrivate } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Glossary ID is required' },
        { status: 400 }
      );
    }

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Glossary name is required' },
        { status: 400 }
      );
    }

    // Get user info to check if admin
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true }
    });

    // Check if glossary exists
    const glossary = await prisma.glossary.findUnique({
      where: { id: parseInt(id) }
    });

    if (!glossary) {
      return NextResponse.json(
        { error: 'Glossary not found' },
        { status: 404 }
      );
    }

    // Allow update if user is admin or owner
    if (userData?.role !== 'ADMIN' && glossary.userId !== user.userId) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    const updatedGlossary = await prisma.glossary.update({
      where: { id: parseInt(id) },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        icon: icon || null,
        systemPrompt: systemPrompt?.trim() || undefined,
        type: type || undefined,
        isPrivate: isPrivate !== undefined ? isPrivate : undefined,
      }
    });

    return NextResponse.json(updatedGlossary);
  } catch (error: any) {
    console.error('Error updating glossary:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A glossary with this name already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update glossary' },
      { status: 500 }
    );
  }
}

// DELETE: Delete a glossary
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
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Glossary ID is required' },
        { status: 400 }
      );
    }

    // Get user info to check if admin
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true }
    });

    // Check if glossary exists
    const glossary = await prisma.glossary.findUnique({
      where: { id: parseInt(id) }
    });

    if (!glossary) {
      return NextResponse.json(
        { error: 'Glossary not found' },
        { status: 404 }
      );
    }

    // Allow deletion if user is admin or owner
    if (userData?.role !== 'ADMIN' && glossary.userId !== user.userId) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    await prisma.glossary.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json({ message: 'Glossary deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting glossary:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Glossary not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to delete glossary' },
      { status: 500 }
    );
  }
}
