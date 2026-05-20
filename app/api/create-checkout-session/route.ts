
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json();

    // Validate amount
    if (!amount || typeof amount !== 'number' || amount < 100) {
      return NextResponse.json(
        { error: 'Ungültiger Betrag. Mindestbetrag ist 1€ (100 Cent).' },
        { status: 400 }
      );
    }

    // Get origin for dynamic URLs
    const origin = req.headers.get('origin') || 'http://localhost:3000';

    // Create Stripe Checkout Session
    // Note: Only 'card' is active by default. Enable SEPA/Giropay/Sofort in Stripe Dashboard.
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'], // Additional methods: 'sepa_debit', 'giropay', 'sofort'
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Unterstützung für SEO Glossar',
              description: 'Danke für deine Unterstützung unseres kostenlosen SEO-Glossars!',
              images: [`${origin}/og-image.png`],
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/support/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/support?canceled=true`,
      metadata: {
        type: 'pwyw_donation',
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Stripe error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Interner Serverfehler' },
      { status: 500 }
    );
  }
}
