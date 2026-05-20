
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import { SeoTerm, GeminiResponse } from '@/lib/types';
import { Header } from '@/components/header';
import { ControlsPanel } from '@/components/controls-panel';
import { OutputDisplay } from '@/components/output-display';
import { AddTermModal } from '@/components/add-term-modal';
import { GlossarySelector } from '@/components/glossary-selector';
import { StructuredData } from '@/components/structured-data';
import { generateOrganizationSchema, generateWebsiteSchema, generateTermSchema } from '@/lib/seo-config';
import { ExitIntentModal } from '@/components/exit-intent-modal';
import { FloatingSupportButton } from '@/components/floating-support-button';
import { SupportHintBanner } from '@/components/support-hint-banner';
import { LandingPage } from '@/components/landing-page';

// Client-side function to fetch terms from API
const fetchTerms = async (glossaryId?: number): Promise<SeoTerm[]> => {
  try {
    const url = glossaryId ? `/api/terms?glossaryId=${glossaryId}` : '/api/terms';
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch terms');
    return await response.json();
  } catch (error) {
    console.error('Error fetching terms:', error);
    return [];
  }
};

// Client-side function to add new term to database
const addTermToDatabase = async (term: SeoTerm): Promise<SeoTerm | null> => {
  try {
    const response = await fetch('/api/terms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(term),
    });
    if (!response.ok) throw new Error('Failed to add term');
    return await response.json();
  } catch (error) {
    console.error('Error adding term:', error);
    return null;
  }
};

interface GlossaryData {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  systemPrompt?: string;
  type?: string;
}

export default function HomePage() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [selectedGlossaryId, setSelectedGlossaryId] = useState<number | null>(null);
  const [selectedGlossary, setSelectedGlossary] = useState<GlossaryData | null>(null);
  const [terms, setTerms] = useState<SeoTerm[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<SeoTerm | null>(null);
  const [geminiResponse, setGeminiResponse] = useState<GeminiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [canAddTerms, setCanAddTerms] = useState<boolean>(false);
  const [canCreateGlossaries, setCanCreateGlossaries] = useState<boolean>(false);
  const [viewedTermsCount, setViewedTermsCount] = useState<number>(0);
  const [showSupportHint, setShowSupportHint] = useState<boolean>(false);
  const [exampleTerms, setExampleTerms] = useState<SeoTerm[]>([]);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/session');
        const data = await response.json();
        
        if (!data.user) {
          // Not authenticated - show landing page
          setIsAuthenticated(false);
          setIsCheckingAuth(false);
          // Load some example terms for landing page
          loadExampleTerms();
        } else {
          // Authenticated - show app
          setIsAuthenticated(true);
          setCanAddTerms(data.user.canAddTerms ?? false);
          setCanCreateGlossaries(data.user.canCreateGlossaries ?? false);
          setIsCheckingAuth(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
        setIsCheckingAuth(false);
        loadExampleTerms();
      }
    };

    checkAuth();
  }, [router]);

  // Load example terms for landing page
  const loadExampleTerms = async () => {
    try {
      const response = await fetch('/api/terms/public-examples');
      if (response.ok) {
        const data = await response.json();
        setExampleTerms(data);
      }
    } catch (error) {
      console.error('Error loading example terms:', error);
    }
  };

  // Load glossary data and terms when glossary changes
  useEffect(() => {
    if (selectedGlossaryId === null) {
      setIsInitialLoad(false);
      setSelectedGlossary(null);
      return;
    }

    const loadGlossaryAndTerms = async () => {
      setIsLoading(true);
      
      // Load glossary data
      try {
        const glossaryResponse = await fetch(`/api/glossaries/${selectedGlossaryId}`);
        if (glossaryResponse.ok) {
          const glossaryData = await glossaryResponse.json();
          setSelectedGlossary(glossaryData);
        }
      } catch (error) {
        console.error('Error loading glossary:', error);
      }
      
      // Load terms
      const fetchedTerms = await fetchTerms(selectedGlossaryId);
      
      // Sort terms alphabetically
      const sortedTerms = fetchedTerms.sort((a, b) => a.term.localeCompare(b.term));
      setTerms(sortedTerms);
      
      // Auto-select first term
      if (sortedTerms.length > 0) {
        handleTermSelect(sortedTerms[0]);
      } else {
        setSelectedTerm(null);
        setGeminiResponse(null);
        setIsLoading(false);
      }
      
      setIsInitialLoad(false);
    };

    loadGlossaryAndTerms();
  }, [selectedGlossaryId]);

  // Handle term selection and fetch AI explanation
  const handleTermSelect = useCallback(async (term: SeoTerm) => {
    setSelectedTerm(term);
    setGeminiResponse(null);
    setIsLoading(true);
    setError(null);

    // Track viewed terms count
    const newCount = viewedTermsCount + 1;
    setViewedTermsCount(newCount);
    
    // Show support hint after 5 terms (only once)
    if (newCount === 5 && !showSupportHint) {
      setShowSupportHint(true);
      
      // Track support hint display
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'Support_Hint_angezeigt', {
          seite: 'Hauptseite',
          nach_begriffen: 5
        });
      }
    }

    // Google Analytics Event: Begriff ausgewählt
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Begriff_ausgewählt', {
        glossar_name: selectedGlossary?.name || 'Unbekannt',
        begriff: term.term,
        glossar_typ: selectedGlossary?.type === 'KEYWORD' ? 'SEO-Keyword' : 'Standard',
        seite: 'Hauptseite'
      });
    }

    try {
      const response = await fetch('/api/explanation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          term: term.term,
          definition: term.definition,
          price: term.price,
          websiteUrl: term.websiteUrl,
          glossaryId: selectedGlossaryId,
        }),
      });

      if (!response.ok) {
        throw new Error('Fehler bei der API-Anfrage');
      }

      // Handle JSON response
      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }

      setGeminiResponse({
        explanation: result.explanation || '',
        examples: result.examples || [],
        relatedTerms: result.relatedTerms || [],
        shortTailKeywords: result.shortTailKeywords || [],
        longTailKeywords: result.longTailKeywords || [],
        searchVolume: result.searchVolume,
        clickCount: result.clickCount,
        competition: result.competition,
        trend: result.trend,
        cpc: result.cpc,
        searchIntent: result.searchIntent,
        deviceMobile: result.deviceMobile,
        deviceDesktop: result.deviceDesktop,
        difficulty: result.difficulty,
        relatedKeywords: result.relatedKeywords || [],
        frequentQuestions: result.frequentQuestions || [],
      });

      // Google Analytics Event: Erklärung erfolgreich geladen
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'Erklärung_geladen', {
          glossar_name: selectedGlossary?.name || 'Unbekannt',
          begriff: term.term,
          hat_seo_daten: result.searchVolume ? 'ja' : 'nein',
          glossar_typ: selectedGlossary?.type === 'KEYWORD' ? 'SEO-Keyword' : 'Standard',
          seite: 'Hauptseite'
        });
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error getting explanation:', error);
      setError('Fehler bei der Kommunikation mit der KI. Bitte versuchen Sie es erneut.');
      setIsLoading(false);
    }
  }, [selectedGlossaryId, viewedTermsCount, showSupportHint, selectedGlossary]);

  // Handle adding new terms
  const handleAddTerm = async (newTerm: SeoTerm) => {
    // Add to database
    const addedTerm = await addTermToDatabase(newTerm);
    if (addedTerm) {
      // Update local state
      const updatedTerms = [...terms, addedTerm].sort((a, b) => a.term.localeCompare(b.term));
      setTerms(updatedTerms);
      
      // Auto-select the new term
      handleTermSelect(addedTerm);
    }
  };

  // Handle auto-generating terms from search
  const handleAutoGenerate = useCallback(async (searchTerm: string) => {
    if (!selectedGlossaryId || !canAddTerms) {
      return;
    }

    // Google Analytics Event: Auto-Generierung gestartet
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Begriff_automatisch_generiert', {
        glossar_name: selectedGlossary?.name || 'Unbekannt',
        begriff: searchTerm,
        glossar_typ: selectedGlossary?.type === 'KEYWORD' ? 'SEO-Keyword' : 'Standard',
        seite: 'Hauptseite'
      });
    }

    try {
      setIsLoading(true);
      setError(null);

      // Step 1: Get AI explanation first
      const explanationResponse = await fetch('/api/explanation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          term: searchTerm,
          definition: `Automatisch generierte Definition für "${searchTerm}"`,
          glossaryId: selectedGlossaryId,
        }),
      });

      if (!explanationResponse.ok) {
        throw new Error('Fehler bei der KI-Generierung');
      }

      const aiResult = await explanationResponse.json();

      // Step 2: Create term with AI-generated definition
      const newTerm: SeoTerm = {
        term: searchTerm,
        definition: aiResult.explanation || `Automatisch generierte Definition für "${searchTerm}"`,
        glossaryId: selectedGlossaryId,
      };

      // Step 3: Save to database
      const addedTerm = await addTermToDatabase(newTerm);
      
      if (!addedTerm) {
        throw new Error('Fehler beim Speichern des Begriffs');
      }

      // Step 4: Update local state and select the new term
      const updatedTerms = [...terms, addedTerm].sort((a, b) => a.term.localeCompare(b.term));
      setTerms(updatedTerms);
      setSelectedTerm(addedTerm);
      
      // Set the AI response
      setGeminiResponse({
        explanation: aiResult.explanation || '',
        examples: aiResult.examples || [],
        relatedTerms: aiResult.relatedTerms || [],
        searchVolume: aiResult.searchVolume,
        clickCount: aiResult.clickCount,
        competition: aiResult.competition,
        trend: aiResult.trend,
        cpc: aiResult.cpc,
        searchIntent: aiResult.searchIntent,
        deviceMobile: aiResult.deviceMobile,
        deviceDesktop: aiResult.deviceDesktop,
        difficulty: aiResult.difficulty,
        relatedKeywords: aiResult.relatedKeywords || [],
        frequentQuestions: aiResult.frequentQuestions || [],
      });
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error auto-generating term:', error);
      setError('Fehler beim automatischen Generieren des Begriffs. Bitte versuchen Sie es erneut.');
      setIsLoading(false);
    }
  }, [selectedGlossaryId, canAddTerms, terms]);

  // Handle selecting related terms
  const handleSelectRelatedTerm = useCallback(async (termName: string) => {
    // Find existing term
    const existingTerm = terms.find(term => 
      term.term.toLowerCase() === termName.toLowerCase()
    );

    if (existingTerm) {
      handleTermSelect(existingTerm);
    } else {
      // Check if user has permission to add terms
      if (!canAddTerms) {
        setError(`Der Begriff "${termName}" existiert nicht in diesem Glossar. Sie haben keine Berechtigung, neue Begriffe hinzuzufügen.`);
        return;
      }
      
      // Use auto-generate for related terms as well
      await handleAutoGenerate(termName);
    }
  }, [terms, handleTermSelect, canAddTerms, handleAutoGenerate]);

  // Export all terms to CSV
  const exportAllTermsToCSV = useCallback(() => {
    if (!terms || terms.length === 0) return;

    let csvContent = "Begriff,Definition,Suchvolumen,Anzahl Klicks,Wettbewerb,Trend,CPC,Suchintention,Device Mobile,Device Desktop,Schwierigkeit,Long-Tail,Preis,Website\n";
    
    terms.forEach(term => {
      const escapeCsv = (str: string | undefined | null) => {
        if (!str) return '';
        return `"${str.replace(/"/g, '""')}"`;
      };
      
      csvContent += `${escapeCsv(term.term)},`;
      csvContent += `${escapeCsv(term.definition || '')},`;
      csvContent += `${escapeCsv(term.searchVolume || '')},`;
      csvContent += `${escapeCsv(term.clickCount || '')},`;
      csvContent += `${escapeCsv(term.competition || '')},`;
      csvContent += `${escapeCsv(term.trend || '')},`;
      csvContent += `${escapeCsv(term.cpc || '')},`;
      csvContent += `${escapeCsv(term.searchIntent || '')},`;
      csvContent += `${escapeCsv(term.deviceMobile || '')},`;
      csvContent += `${escapeCsv(term.deviceDesktop || '')},`;
      csvContent += `${escapeCsv(term.difficulty || '')},`;
      csvContent += `${term.isLongTail ? 'Ja' : 'Nein'},`;
      csvContent += `${escapeCsv(term.price || '')},`;
      csvContent += `${escapeCsv(term.websiteUrl || '')}\n`;
    });
    
    // Create download
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = selectedGlossary?.name 
      ? `${selectedGlossary.name.replace(/[^a-z0-9]/gi, '_')}_alle_begriffe_${new Date().toISOString().split('T')[0]}.csv`
      : `alle_begriffe_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track download
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Export_Alle_Begriffe_CSV', {
        glossar_name: selectedGlossary?.name || 'Unbekannt',
        anzahl_begriffe: terms.length,
        seite: 'Hauptseite'
      });
    }
  }, [terms, selectedGlossary]);

  // Export all terms to PDF
  const exportAllTermsToPDF = useCallback(async () => {
    if (!terms || terms.length === 0) return;

    // Dynamic import to avoid SSR issues
    const { default: jsPDF } = await import('jspdf');
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let yPosition = 20;
    const lineHeight = 6;
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const maxWidth = pageWidth - (margin * 2);

    // Helper to add text with word wrap
    const addText = (text: string, fontSize: number = 10, isBold: boolean = false) => {
      doc.setFontSize(fontSize);
      if (isBold) {
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setFont('helvetica', 'normal');
      }
      
      const lines = doc.splitTextToSize(text, maxWidth);
      lines.forEach((line: string) => {
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, margin, yPosition);
        yPosition += lineHeight;
      });
    };

    const addSmallText = (text: string, fontSize: number = 8) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', 'normal');
      
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(text, margin, yPosition);
      yPosition += lineHeight - 1;
    };

    // Title
    const title = selectedGlossary?.name 
      ? `${selectedGlossary.name} - Kompakte Liste`
      : 'Kompakte Begriffsliste';
    addText(title, 16, true);
    yPosition += 3;
    addSmallText(`Gesamt: ${terms.length} Begriffe | ${new Date().toLocaleDateString('de-DE')}`);
    yPosition += 5;

    // Add each term - compact format
    terms.forEach((term, index) => {
      // Check if we need a new page
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }

      // Term name in bold
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${term.term}`, margin, yPosition);
      yPosition += 5;
      
      // Definition (compact)
      if (term.definition) {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(term.definition, maxWidth);
        lines.slice(0, 3).forEach((line: string) => { // Max 3 lines
          if (yPosition > 280) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, margin, yPosition);
          yPosition += 4;
        });
      }
      
      // SEO Metrics in one line (compact)
      const seoInfo: string[] = [];
      if (term.searchVolume) seoInfo.push(`Vol: ${term.searchVolume}`);
      if (term.clickCount) seoInfo.push(`Klicks: ${term.clickCount}`);
      if (term.difficulty) seoInfo.push(`Diff: ${term.difficulty}`);
      if (term.competition) seoInfo.push(`Wettb: ${term.competition}`);
      if (term.cpc) seoInfo.push(`CPC: ${term.cpc}`);
      
      if (seoInfo.length > 0) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'italic');
        const seoLine = seoInfo.join(' | ');
        doc.text(seoLine, margin, yPosition);
        yPosition += 4;
      }
      
      yPosition += 2; // Small space between terms
    });
    
    // Footer on all pages
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      const footerY = doc.internal.pageSize.getHeight() - 10;
      doc.text(`SEO Glossar - Sellerfun | Seite ${i}/${totalPages}`, margin, footerY);
    }
    
    // Save
    const fileName = selectedGlossary?.name 
      ? `${selectedGlossary.name.replace(/[^a-z0-9]/gi, '_')}_kompakt_${new Date().toISOString().split('T')[0]}.pdf`
      : `begriffe_kompakt_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

    // Track download
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Export_Alle_Begriffe_PDF', {
        glossar_name: selectedGlossary?.name || 'Unbekannt',
        anzahl_begriffe: terms.length,
        seite: 'Hauptseite'
      });
    }
  }, [terms, selectedGlossary]);

  // Export only term names to TXT
  const exportTermsToTXT = useCallback(() => {
    if (!terms || terms.length === 0) return;

    // Create simple text list
    const txtContent = terms.map(term => term.term).join('\n');
    
    // Create download
    const blob = new Blob(['\ufeff' + txtContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = selectedGlossary?.name 
      ? `${selectedGlossary.name.replace(/[^a-z0-9]/gi, '_')}_begriffe_${new Date().toISOString().split('T')[0]}.txt`
      : `begriffe_${new Date().toISOString().split('T')[0]}.txt`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track download
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Export_Begriffe_TXT', {
        glossar_name: selectedGlossary?.name || 'Unbekannt',
        anzahl_begriffe: terms.length,
        seite: 'Hauptseite'
      });
    }
  }, [terms, selectedGlossary]);

  // Show loading spinner while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Überprüfe Anmeldung...
          </p>
        </div>
      </div>
    );
  }

  // Show landing page for non-authenticated users
  if (!isAuthenticated) {
    return (
      <>
        <StructuredData data={[generateOrganizationSchema(), generateWebsiteSchema()]} />
        <LandingPage 
          exampleTerms={exampleTerms.map(term => ({
            term: term.term,
            definition: term.definition,
            category: term.glossary?.name
          }))}
        />
      </>
    );
  }

  // Show loading spinner while loading initial app data
  if (isInitialLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Lade SEO-Begriffe...
          </p>
        </div>
      </div>
    );
  }

  // Generiere strukturierte Daten
  const structuredData = [
    generateOrganizationSchema(),
    generateWebsiteSchema(),
    // Füge DefinedTerm-Schema hinzu, wenn ein Begriff ausgewählt ist
    ...(selectedTerm && geminiResponse?.explanation 
      ? [generateTermSchema(selectedTerm.term, geminiResponse.explanation)]
      : []
    ),
  ];

  return (
    <div className="min-h-screen">
      {/* Strukturierte Daten für SEO */}
      <StructuredData data={structuredData} />
      
      {/* Exit Intent Modal */}
      <ExitIntentModal />
      
      {/* Floating Support Button */}
      <FloatingSupportButton />
      
      <Header glossaryName={selectedGlossary?.name} />
      
      <main className="container mx-auto p-4 md:p-6">
        {/* Glossary Selector */}
        <div className="mb-6 flex justify-center">
          <GlossarySelector
            selectedGlossaryId={selectedGlossaryId}
            onGlossaryChange={setSelectedGlossaryId}
            canCreateGlossaries={canCreateGlossaries}
          />
        </div>

        {/* Support Hint Banner - Shows after 5 terms viewed */}
        {showSupportHint && selectedGlossaryId && (
          <SupportHintBanner onDismiss={() => setShowSupportHint(false)} />
        )}

        {selectedGlossaryId ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Controls Panel */}
            <div className="lg:col-span-1">
              <ControlsPanel
                terms={terms}
                selectedTerm={selectedTerm}
                onTermSelect={handleTermSelect}
                onAddNew={() => setIsModalOpen(true)}
                canAddTerms={canAddTerms}
                glossaryName={selectedGlossary?.name}
                onAutoGenerate={handleAutoGenerate}
                onExportAllCSV={exportAllTermsToCSV}
                onExportAllPDF={exportAllTermsToPDF}
                onExportTermsTXT={exportTermsToTXT}
              />
            </div>
            
            {/* Output Display */}
            <div className="lg:col-span-3">
              <OutputDisplay
                selectedTerm={selectedTerm}
                geminiResponse={geminiResponse}
                isLoading={isLoading}
                error={error}
                onSelectRelatedTerm={handleSelectRelatedTerm}
                glossaryId={selectedGlossaryId}
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Bitte wählen Sie ein Glossar aus oder erstellen Sie ein neues.
            </p>
          </div>
        )}
      </main>

      {/* Add Term Modal */}
      {selectedGlossaryId && (
        <AddTermModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAddTerm={handleAddTerm}
          glossaryId={selectedGlossaryId}
        />
      )}
    </div>
  );
}
