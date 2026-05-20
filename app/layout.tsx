
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from '@next/third-parties/google';
import { defaultMetadata } from "@/lib/seo-config";

export const metadata: Metadata = {
  ...defaultMetadata,
  other: {
    'msvalidate.01': 'AF6BBEF840BFA72DF83544D42C0DD4D6',
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <meta name="msvalidate.01" content="AF6BBEF840BFA72DF83544D42C0DD4D6" />
      </head>
      <body
        className="antialiased min-h-screen transition-colors font-sans flex flex-col"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          <Footer />
          <CookieBanner />
          <Toaster />
        </ThemeProvider>
        <GoogleAnalytics gaId="G-KNFGC5SK7E" />
      </body>
    </html>
  );
}
