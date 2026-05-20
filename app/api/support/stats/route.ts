
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const payments = await prisma.supportPayment.findMany();

    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    const count = payments.length;
    const average = count > 0 ? total / count : 0;

    return NextResponse.json({
      average: Math.round(average * 100) / 100, // Round to 2 decimals
      count,
      total: Math.round(total * 100) / 100,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Laden der Statistiken' },
      { status: 500 }
    );
  }
}
