
import Link from 'next/link';
import { Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 mt-auto">
      <div className="container max-w-7xl py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:justify-between sm:items-center">
          {/* Copyright */}
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Sellerfun. Alle Rechte vorbehalten.
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-4 text-sm items-center">
            <Link 
              href="/faq" 
              className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            >
              FAQ
            </Link>
            <Link 
              href="/support" 
              className="flex items-center gap-2 text-pink-600 dark:text-pink-400 hover:text-pink-700 dark:hover:text-pink-300 font-semibold text-base group relative"
            >
              <Heart className="w-5 h-5 group-hover:fill-pink-600 dark:group-hover:fill-pink-400 transition-all duration-300 animate-pulse" />
              <span className="underline underline-offset-4 decoration-2">
                Unterstützen (PWYW)
              </span>
            </Link>
            <Link 
              href="/impressum" 
              className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            >
              Impressum
            </Link>
            <Link 
              href="/datenschutz" 
              className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            >
              Datenschutz
            </Link>
            <Link 
              href="/agb" 
              className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            >
              AGB
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-xs text-muted-foreground">
            Ein Service von{' '}
            <a 
              href="https://www.sellerfun.de" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-foreground underline underline-offset-4"
            >
              sellerfun.de
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
