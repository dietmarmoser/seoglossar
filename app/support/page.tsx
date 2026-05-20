
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Heart, Sparkles, CheckCircle2, Send } from 'lucide-react';
import { toast } from 'sonner';

interface Stats {
  average: number;
  count: number;
  total: number;
}

interface Testimonial {
  id: number;
  author: string;
  message: string;
  createdAt: string;
}

export default function SupportPage() {
  const [amount, setAmount] = useState<number>(500); // Default to 5€ (in cents)
  const [isProcessing, setIsProcessing] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [testimonialForm, setTestimonialForm] = useState({ author: '', message: '' });
  const [isSubmittingTestimonial, setIsSubmittingTestimonial] = useState(false);

  useEffect(() => {
    // Load stats
    fetch('/api/support/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error('Error loading stats:', err));

    // Load testimonials
    fetch('/api/testimonials')
      .then(res => res.json())
      .then(data => setTestimonials(data))
      .catch(err => console.error('Error loading testimonials:', err));
  }, []);

  const suggestedAmounts = [
    { value: 100, label: '1€', description: '☕ Ein Kaffee' },
    { value: 300, label: '3€', description: '🍰 Ein Stück Kuchen' },
    { value: 500, label: '5€', description: '🍕 Eine Pizza' },
    { value: 1000, label: '10€', description: '🌟 Großzügig' },
    { value: 2000, label: '20€', description: '🚀 Super Support' },
  ];

  const handlePayment = async (selectedAmount: number) => {
    // Track "Kostenlose_Nutzung_gewählt" event if amount is 0
    if (selectedAmount === 0) {
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'Kostenlose_Nutzung_gewählt', {
          betrag: 0,
          seite: 'Support'
        });
      }
      toast.success('Vielen Dank! Nutze das Glossar weiterhin kostenlos 💚');
      return;
    }

    setIsProcessing(true);

    try {
      // Track "Checkout_gestartet" event
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'Checkout_gestartet', {
          betrag: selectedAmount / 100,
          währung: 'EUR',
          artikel: 'Unterstützung',
          seite: 'Support'
        });
      }

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: selectedAmount }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        toast.error(data.error || 'Fehler beim Erstellen der Zahlung');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Ein Fehler ist aufgetreten. Bitte versuche es erneut.');
      setIsProcessing(false);
    }
  };

  const handleSubmitTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!testimonialForm.author.trim() || !testimonialForm.message.trim()) {
      toast.error('Bitte fülle alle Felder aus');
      return;
    }

    setIsSubmittingTestimonial(true);

    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testimonialForm),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Vielen Dank für dein Feedback!');
        setTestimonialForm({ author: '', message: '' });
      } else {
        toast.error(data.error || 'Fehler beim Senden');
      }
    } catch (error) {
      console.error('Testimonial submission error:', error);
      toast.error('Ein Fehler ist aufgetreten. Bitte versuche es erneut.');
    } finally {
      setIsSubmittingTestimonial(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="container max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            Unterstütze das SEO-Glossar 💜
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unser Glossar ist und bleibt <span className="font-bold text-purple-600 dark:text-purple-400">100% kostenlos</span>.
            {' '}Wenn es dir hilft, kannst du uns nach dem{' '}
            <span className="font-bold">Pay What You Want</span>-Prinzip unterstützen.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 mb-12">
          {/* Support Card */}
          <Card className="border-2 border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-6 h-6 text-purple-600" />
                Wähle deinen Beitrag
              </CardTitle>
              <CardDescription>
                Jeder Betrag hilft uns, das Glossar weiter zu verbessern
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {suggestedAmounts.map((suggestion) => (
                  <Button
                    key={suggestion.value}
                    variant={amount === suggestion.value ? 'default' : 'outline'}
                    onClick={() => setAmount(suggestion.value)}
                    className="h-auto flex-col py-3"
                  >
                    <span className="text-lg font-bold">{suggestion.label}</span>
                    <span className="text-xs opacity-80">{suggestion.description}</span>
                  </Button>
                ))}
              </div>

              <div className="pt-2">
                <label className="text-sm font-medium mb-2 block">
                  Oder gib einen eigenen Betrag ein:
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={amount / 100}
                    onChange={(e) => setAmount(Math.max(1, parseFloat(e.target.value) || 0) * 100)}
                    className="flex-1 px-3 py-2 border border-input rounded-md bg-background"
                    placeholder="Betrag in €"
                  />
                  <span className="flex items-center px-3 text-sm text-muted-foreground">€</span>
                </div>
              </div>

              <Button
                onClick={() => handlePayment(amount)}
                disabled={isProcessing || amount < 100}
                size="lg"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    Wird geladen...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    {(amount / 100).toFixed(2)}€ unterstützen
                  </span>
                )}
              </Button>

              <Button
                onClick={() => handlePayment(0)}
                variant="ghost"
                size="sm"
                className="w-full"
                disabled={isProcessing}
              >
                💚 Kostenlos weiterverwenden
              </Button>
            </CardContent>
          </Card>

          {/* Stats & Info Card */}
          <Card className="border-2 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-600" />
                Transparenz & Impact
              </CardTitle>
              <CardDescription>
                So wird deine Unterstützung verwendet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {stats ? `${stats.average.toFixed(2)}€` : '...'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Durchschnittliche Unterstützung
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {stats ? stats.count : '...'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Unterstützer insgesamt
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="font-semibold text-sm">Wofür wir die Unterstützung nutzen:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Server- & Hosting-Kosten</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Weiterentwicklung neuer Features</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Content-Pflege & Updates</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Kostenloser Zugang für alle</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Testimonials Section */}
        <div className="grid gap-8 md:grid-cols-2 mb-8">
          <Card className="border-2 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="text-center">Was andere sagen 💬</CardTitle>
              <CardDescription className="text-center">
                Feedback von Nutzern wie dir
              </CardDescription>
            </CardHeader>
            <CardContent>
              {testimonials.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Noch keine Testimonials vorhanden. Sei der Erste!
                </p>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {testimonials.map((testimonial) => (
                    <div key={testimonial.id} className="bg-muted p-4 rounded-lg">
                      <p className="text-sm italic mb-2">
                        &quot;{testimonial.message}&quot;
                      </p>
                      <p className="text-xs text-muted-foreground">— {testimonial.author}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-2 border-orange-200 dark:border-orange-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Teile dein Feedback
              </CardTitle>
              <CardDescription>
                Lass uns wissen, wie dir das Glossar hilft
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitTestimonial} className="space-y-4">
                <div>
                  <Label htmlFor="author">Dein Name</Label>
                  <Input
                    id="author"
                    value={testimonialForm.author}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, author: e.target.value })}
                    placeholder="z.B. Max M."
                    maxLength={100}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="message">Deine Nachricht</Label>
                  <Textarea
                    id="message"
                    value={testimonialForm.message}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, message: e.target.value })}
                    placeholder="Erzähle uns, wie das Glossar dir geholfen hat..."
                    rows={4}
                    maxLength={500}
                    className="resize-none"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {testimonialForm.message.length}/500 Zeichen
                  </p>
                </div>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isSubmittingTestimonial}
                >
                  {isSubmittingTestimonial ? (
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Wird gesendet...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-4 h-4" />
                      Feedback absenden
                    </span>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Dein Feedback wird nach Prüfung veröffentlicht
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
