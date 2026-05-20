
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID fehlt' },
        { status: 400 }
      );
    }

    // Check if already recorded
    const existing = await prisma.supportPayment.findUnique({
      where: { sessionId },
    });

    if (existing) {
      return NextResponse.json({ success: true, alreadyRecorded: true });
    }

    // Verify session with Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return NextResponse.json(
        { error: 'Zahlung nicht abgeschlossen' },
        { status: 400 }
      );
    }

    // Record payment
    const amount = (session.amount_total || 0) / 100; // Convert cents to EUR

    await prisma.supportPayment.create({
      data: {
        amount,
        sessionId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Payment recording error:', error);
    return NextResponse.json(
      { error: 'Fehler beim Speichern der Zahlung' },
      { status: 500 }
    );
  }
}
