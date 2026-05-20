
'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const cookieConsent = localStorage.getItem('cookie-consent');
    if (!cookieConsent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setShowBanner(false);
  };

  const declineCookies = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-t shadow-lg">
      <div className="container max-w-6xl py-4 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <p className="text-sm text-foreground">
              Wir verwenden Cookies, um Ihr Erlebnis zu verbessern. Technisch notwendige Cookies werden 
              automatisch gesetzt. Weitere Informationen finden Sie in unserer{' '}
              <a 
                href="/datenschutz" 
                className="underline underline-offset-4 hover:text-primary transition-colors"
              >
                Datenschutzerklärung
              </a>
              .
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={declineCookies}
              className="whitespace-nowrap"
            >
              Ablehnen
            </Button>
            <Button
              size="sm"
              onClick={acceptCookies}
              className="whitespace-nowrap"
            >
              Alle akzeptieren
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
