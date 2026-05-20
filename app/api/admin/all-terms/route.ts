
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

// GET all terms for admin
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true }
    });

    if (userData?.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Keine Berechtigung' },
        { status: 403 }
      );
    }

    const terms = await prisma.seoTerm.findMany({
      include: {
        glossary: {
          select: {
            id: true,
            name: true,
            icon: true,
            user: {
              select: {
                id: true,
                email: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: [
        { glossary: { name: 'asc' } },
        { term: 'asc' }
      ]
    });

    return NextResponse.json(terms);
  } catch (error) {
    console.error('Error fetching all terms:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Begriffe' }, { status: 500 });
  }
}
