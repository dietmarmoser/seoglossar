
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Sparkles, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Record payment in database
    if (sessionId) {
      fetch('/api/support/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }).catch(err => console.error('Error recording payment:', err));
    }

    // Google Analytics Event: Zahlung erfolgreich
    if (typeof window !== 'undefined' && (window as any).gtag && sessionId) {
      (window as any).gtag('event', 'Zahlung_erfolgreich', {
        transaktions_id: sessionId,
        währung: 'EUR',
        seite: 'Support-Erfolg',
        artikel: [{
          name: 'Support-Spende',
        }]
      });
    }
  }, [sessionId]);

  if (!mounted) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="container max-w-2xl mx-auto">
        <Card className="border-2 border-green-500/50">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <CheckCircle2 className="w-20 h-20 text-green-500 animate-bounce" />
                <Sparkles className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <CardTitle className="text-3xl font-extrabold">
              Vielen Dank für deine Unterstützung! 🎉
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Deine Zahlung wurde erfolgreich verarbeitet
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <p className="text-sm text-center font-medium">
                💚 Deine Unterstützung hilft uns, das SEO-Glossar weiter zu verbessern und für alle kostenlos anzubieten.
              </p>
            </div>

            {sessionId && (
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Session-ID: <code className="bg-muted px-2 py-1 rounded">{sessionId}</code>
                </p>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold text-center">Was passiert jetzt?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>Du erhältst eine Bestätigung per E-Mail von Stripe</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>Deine Unterstützung fließt direkt in die Weiterentwicklung</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>Das Glossar bleibt weiterhin kostenlos für alle verfügbar</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 pt-4">
              <Button asChild size="lg" className="w-full">
                <Link href="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Zurück zum Glossar
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
