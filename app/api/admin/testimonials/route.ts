
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyAuth } from '@/lib/auth';

const prisma = new PrismaClient();

// GET all testimonials (admin only)
export async function GET(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(testimonials);
  } catch (error) {
    console.error('Admin testimonials GET error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Laden der Testimonials' },
      { status: 500 }
    );
  }
}

// PATCH approve/reject testimonial
export async function PATCH(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, approved } = await req.json();

    if (typeof id !== 'number' || typeof approved !== 'boolean') {
      return NextResponse.json(
        { error: 'Ungültige Daten' },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: { approved },
    });

    return NextResponse.json(testimonial);
  } catch (error) {
    console.error('Admin testimonials PATCH error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Aktualisieren des Testimonials' },
      { status: 500 }
    );
  }
}

// DELETE testimonial
export async function DELETE(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get('id') || '');

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Ungültige ID' },
        { status: 400 }
      );
    }

    await prisma.testimonial.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin testimonials DELETE error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Löschen des Testimonials' },
      { status: 500 }
    );
  }
}
