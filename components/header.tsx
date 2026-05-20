
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ThemeToggle } from './theme-toggle';
import { Button } from './ui/button';
import { LogOut, User, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface UserData {
  id: number;
  email: string;
  name: string | null;
  role?: 'USER' | 'ADMIN';
}

interface HeaderProps {
  glossaryName?: string;
}

export const Header: React.FC<HeaderProps> = ({ glossaryName }) => {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch('/api/auth/session');
      const data = await response.json();
      setUser(data.user);
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Erfolgreich abgemeldet');
      setUser(null);
      router.push('/auth/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Fehler beim Abmelden');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm h-16">
      <div className="container mx-auto px-4 md:px-6 h-full flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
        >
          <div className="relative w-12 h-12 flex-shrink-0">
            <Image
              src="/sellerfun-logo.jpg"
              alt="Sellerfun Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col -space-y-1">
            <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
              {glossaryName ? (
                <>
                  <span className="hidden sm:inline">{glossaryName} </span>Glossar
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Fachbegriffe </span>Glossar
                </>
              )}
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 hidden sm:block">
              ein Service von sellerfun.eu
            </p>
          </div>
        </Link>
        
        <div className="flex items-center gap-3">
          {!isLoading && user && (
            <>
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <User className="h-4 w-4" />
                <span>{user.name || user.email}</span>
              </div>
              {user.role === 'ADMIN' && (
                <Link href="/admin">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Shield className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Abmelden</span>
              </Button>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
