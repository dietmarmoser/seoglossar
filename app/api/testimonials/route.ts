
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET approved testimonials
export async function GET() {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'desc' },
      take: 10, // Limit to latest 10
    });

    return NextResponse.json(testimonials);
  } catch (error) {
    console.error('Testimonials GET error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Laden der Testimonials' },
      { status: 500 }
    );
  }
}

// POST new testimonial
export async function POST(req: NextRequest) {
  try {
    const { author, message } = await req.json();

    if (!author || !message || author.trim().length === 0 || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name und Nachricht sind erforderlich' },
        { status: 400 }
      );
    }

    if (author.length > 100 || message.length > 500) {
      return NextResponse.json(
        { error: 'Name zu lang (max. 100 Zeichen) oder Nachricht zu lang (max. 500 Zeichen)' },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        author: author.trim(),
        message: message.trim(),
      },
    });

    return NextResponse.json({ 
      success: true,
      message: 'Vielen Dank! Ihr Testimonial wird nach Prüfung veröffentlicht.',
      id: testimonial.id 
    });
  } catch (error) {
    console.error('Testimonials POST error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Speichern des Testimonials' },
      { status: 500 }
    );
  }
}
