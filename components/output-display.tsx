
'use client';

import { SeoTerm, GeminiResponse } from '@/lib/types';
import { Loader2, AlertCircle, Lightbulb, BookOpen, Link, TrendingUp, Target, MousePointerClick, Percent, LineChart, Euro, Smartphone, Monitor, Search, HelpCircle, ArrowRight, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface OutputDisplayProps {
  selectedTerm: SeoTerm | null;
  geminiResponse: GeminiResponse | null;
  isLoading: boolean;
  error: string | null;
  onSelectRelatedTerm: (termName: string) => void;
  glossaryId: number | null;
}

export const OutputDisplay: React.FC<OutputDisplayProps> = ({
  selectedTerm,
  geminiResponse,
  isLoading,
  error,
  onSelectRelatedTerm,
  glossaryId,
}) => {
  const [currentDate, setCurrentDate] = useState<string>('');
  
  useEffect(() => {
    // Set date only on client to avoid hydration mismatch
    setCurrentDate(new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }));
  }, []);
  
  // Helper function to get keywords with priority: selectedTerm (DB) > geminiResponse (API)
  const getShortTailKeywords = () => {
    if (selectedTerm?.shortTailKeywords && selectedTerm.shortTailKeywords.length > 0) {
      return selectedTerm.shortTailKeywords;
    }
    return geminiResponse?.shortTailKeywords || [];
  };
  
  const getLongTailKeywords = () => {
    if (selectedTerm?.longTailKeywords && selectedTerm.longTailKeywords.length > 0) {
      return selectedTerm.longTailKeywords;
    }
    return geminiResponse?.longTailKeywords || [];
  };

  // Export to CSV function
  const exportToCSV = () => {
    if (!selectedTerm || !geminiResponse) return;

    let csvContent = "Begriff,Wert\n";
    
    // Basic info
    csvContent += `"Begriff","${selectedTerm.term}"\n`;
    csvContent += `"Definition","${selectedTerm.definition?.replace(/"/g, '""') || ''}"\n`;
    
    // Price and Website
    if (selectedTerm.price) {
      csvContent += `"Preis","${selectedTerm.price}"\n`;
    }
    if (selectedTerm.websiteUrl) {
      csvContent += `"Website","${selectedTerm.websiteUrl}"\n`;
    }
    
    // SEO Metrics - prefer selectedTerm (DB) over geminiResponse
    if (geminiResponse.searchVolume || selectedTerm.searchVolume) {
      csvContent += `"Suchvolumen","${selectedTerm.searchVolume || geminiResponse.searchVolume}"\n`;
    }
    if (geminiResponse.clickCount || selectedTerm.clickCount) {
      csvContent += `"Anzahl Klicks","${selectedTerm.clickCount || geminiResponse.clickCount}"\n`;
    }
    if (geminiResponse.competition || selectedTerm.competition) {
      csvContent += `"Wettbewerb","${selectedTerm.competition || geminiResponse.competition}"\n`;
    }
    if (geminiResponse.trend || selectedTerm.trend) {
      csvContent += `"Trend","${selectedTerm.trend || geminiResponse.trend}"\n`;
    }
    if (geminiResponse.cpc || selectedTerm.cpc) {
      csvContent += `"CPC","${selectedTerm.cpc || geminiResponse.cpc}"\n`;
    }
    if (geminiResponse.searchIntent || selectedTerm.searchIntent) {
      csvContent += `"Suchintention","${selectedTerm.searchIntent || geminiResponse.searchIntent}"\n`;
    }
    if (geminiResponse.deviceMobile || selectedTerm.deviceMobile) {
      csvContent += `"Device Mobile","${selectedTerm.deviceMobile || geminiResponse.deviceMobile}"\n`;
    }
    if (geminiResponse.deviceDesktop || selectedTerm.deviceDesktop) {
      csvContent += `"Device Desktop","${selectedTerm.deviceDesktop || geminiResponse.deviceDesktop}"\n`;
    }
    if (geminiResponse.difficulty || selectedTerm.difficulty) {
      csvContent += `"Schwierigkeit","${selectedTerm.difficulty || geminiResponse.difficulty}"\n`;
    }
    if (selectedTerm.isLongTail) {
      csvContent += `"Long-Tail Keyword","Ja"\n`;
    }
    
    csvContent += `\n"Erklärung","${geminiResponse.explanation?.replace(/"/g, '""') || ''}"\n`;
    
    // Examples
    if (geminiResponse.examples && geminiResponse.examples.length > 0) {
      csvContent += '\n"Praktische Beispiele"\n';
      geminiResponse.examples.forEach((example, index) => {
        csvContent += `"${index + 1}","${example.replace(/"/g, '""')}"\n`;
      });
    }
    
    // Short-Tail Keywords
    const shortTailKeywords = getShortTailKeywords();
    if (shortTailKeywords.length > 0) {
      csvContent += '\n"Short-Tail Keywords (1-2 Wörter)"\n';
      shortTailKeywords.forEach((term) => {
        csvContent += `"${term.term}","${term.price || ''}","${term.websiteUrl || ''}"\n`;
      });
    }
    
    // Long-Tail Keywords
    const longTailKeywords = getLongTailKeywords();
    if (longTailKeywords.length > 0) {
      csvContent += '\n"Long-Tail Keywords (3-6 Wörter)"\n';
      longTailKeywords.forEach((term) => {
        csvContent += `"${term.term}","${term.price || ''}","${term.websiteUrl || ''}"\n`;
      });
    }
    
    // Related Terms (Backward Compatibility)
    if (geminiResponse.relatedTerms && geminiResponse.relatedTerms.length > 0 && shortTailKeywords.length === 0 && longTailKeywords.length === 0) {
      csvContent += '\n"Verwandte Begriffe"\n';
      geminiResponse.relatedTerms.forEach((term) => {
        csvContent += `"${term.term}","${term.price || ''}","${term.websiteUrl || ''}"\n`;
      });
    }
    
    // Related Keywords
    if (geminiResponse.relatedKeywords && geminiResponse.relatedKeywords.length > 0) {
      csvContent += '\n"Verwandte Suchbegriffe","Suchvolumen","Wettbewerb","CPC"\n';
      geminiResponse.relatedKeywords.forEach((keyword) => {
        csvContent += `"${keyword.keyword}","${keyword.searchVolume}","${keyword.competition}","${keyword.cpc}"\n`;
      });
    }
    
    // Frequent Questions
    if (geminiResponse.frequentQuestions && geminiResponse.frequentQuestions.length > 0) {
      csvContent += '\n"Häufig gestellte Fragen"\n';
      geminiResponse.frequentQuestions.forEach((faq) => {
        csvContent += `"${faq.question.replace(/"/g, '""')}","${faq.answer.replace(/"/g, '""')}"\n`;
      });
    }
    
    // Create download
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${selectedTerm.term.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track download
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Export_CSV', {
        begriff: selectedTerm.term,
        seite: 'Hauptseite'
      });
    }
  };

  // Export to PDF function
  const exportToPDF = () => {
    if (!selectedTerm || !geminiResponse) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let yPosition = 20;
    const lineHeight = 7;
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - (margin * 2);

    // Helper to add text with word wrap
    const addText = (text: string, fontSize: number = 12, isBold: boolean = false) => {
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

    // Title
    addText(selectedTerm.term, 20, true);
    yPosition += 3;
    
    // Definition
    addText(selectedTerm.definition || '', 11);
    yPosition += 5;
    
    // Price and Website
    if (selectedTerm.price || selectedTerm.websiteUrl) {
      if (selectedTerm.price) {
        addText(`Preis: ${selectedTerm.price}`, 10);
      }
      if (selectedTerm.websiteUrl) {
        addText(`Website: ${selectedTerm.websiteUrl}`, 10);
      }
      yPosition += 5;
    }
    
    // SEO Metrics - check both geminiResponse and selectedTerm
    const hasMetrics = geminiResponse.searchVolume || selectedTerm.searchVolume || 
                       geminiResponse.clickCount || selectedTerm.clickCount ||
                       geminiResponse.competition || selectedTerm.competition || 
                       geminiResponse.trend || selectedTerm.trend || 
                       geminiResponse.cpc || selectedTerm.cpc || 
                       geminiResponse.difficulty || selectedTerm.difficulty ||
                       geminiResponse.searchIntent || selectedTerm.searchIntent ||
                       geminiResponse.deviceMobile || selectedTerm.deviceMobile ||
                       geminiResponse.deviceDesktop || selectedTerm.deviceDesktop;
    
    if (hasMetrics) {
      // Add page break before SEO section if needed
      if (yPosition > 230) {
        doc.addPage();
        yPosition = 20;
      }
      
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('SEO-Metriken & Keyword-Analyse', 14, true);
      yPosition += 3;
      
      // Primary Metrics
      if (geminiResponse.searchVolume || selectedTerm.searchVolume) {
        addText(`📊 Suchvolumen: ${selectedTerm.searchVolume || geminiResponse.searchVolume}`, 10);
      }
      if (geminiResponse.clickCount || selectedTerm.clickCount) {
        addText(`👆 Anzahl Klicks: ${selectedTerm.clickCount || geminiResponse.clickCount}`, 10);
      }
      if (geminiResponse.competition || selectedTerm.competition) {
        addText(`⚔️  Wettbewerb: ${selectedTerm.competition || geminiResponse.competition}`, 10);
      }
      if (geminiResponse.difficulty || selectedTerm.difficulty) {
        addText(`🎯 Schwierigkeit: ${selectedTerm.difficulty || geminiResponse.difficulty}`, 10);
      }
      
      yPosition += 2;
      
      // Financial & Trend Metrics
      if (geminiResponse.cpc || selectedTerm.cpc) {
        addText(`💰 Cost-per-Click (CPC): ${selectedTerm.cpc || geminiResponse.cpc}`, 10);
      }
      if (geminiResponse.trend || selectedTerm.trend) {
        addText(`📈 Trend: ${selectedTerm.trend || geminiResponse.trend}`, 10);
      }
      
      yPosition += 2;
      
      // Intent & Device Distribution
      if (geminiResponse.searchIntent || selectedTerm.searchIntent) {
        addText(`🔍 Suchintention: ${selectedTerm.searchIntent || geminiResponse.searchIntent}`, 10);
      }
      if (geminiResponse.deviceMobile || selectedTerm.deviceMobile) {
        addText(`📱 Gerät Mobile: ${selectedTerm.deviceMobile || geminiResponse.deviceMobile}`, 10);
      }
      if (geminiResponse.deviceDesktop || selectedTerm.deviceDesktop) {
        addText(`💻 Gerät Desktop: ${selectedTerm.deviceDesktop || geminiResponse.deviceDesktop}`, 10);
      }
      
      if (selectedTerm.isLongTail) {
        yPosition += 1;
        addText('🎯 Long-Tail Keyword: Ja', 10, true);
      }
      yPosition += 5;
    }
    
    // Explanation with proper line breaks
    if (yPosition > 230) {
      doc.addPage();
      yPosition = 20;
    }
    addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
    yPosition += 2;
    addText('Einfach erklärt', 14, true);
    yPosition += 3;
    
    // Split explanation by paragraphs and add proper spacing
    if (geminiResponse.explanation) {
      const paragraphs = geminiResponse.explanation.split('\n').filter(p => p.trim());
      paragraphs.forEach((paragraph, index) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        addText(paragraph.trim(), 10);
        if (index < paragraphs.length - 1) {
          yPosition += 2; // Extra spacing between paragraphs
        }
      });
    }
    yPosition += 5;
    
    // Examples
    if (geminiResponse.examples && geminiResponse.examples.length > 0) {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Praktische Beispiele', 14, true);
      yPosition += 3;
      geminiResponse.examples.forEach((example, index) => {
        addText(`${index + 1}. ${example}`, 10);
        yPosition += 1;
      });
      yPosition += 4;
    }
    
    // Short-Tail Keywords
    const pdfShortTailKeywords = getShortTailKeywords();
    if (pdfShortTailKeywords.length > 0) {
      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Short-Tail Keywords', 14, true);
      addText('(1-2 Wörter • Hohe Suchvolumen • Allgemeine Begriffe)', 9);
      yPosition += 3;
      pdfShortTailKeywords.forEach((term) => {
        let termText = `• ${term.term}`;
        if (term.price) termText += ` (${term.price})`;
        addText(termText, 10);
      });
      yPosition += 4;
    }
    
    // Long-Tail Keywords
    const pdfLongTailKeywords = getLongTailKeywords();
    if (pdfLongTailKeywords.length > 0) {
      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Long-Tail Keywords', 14, true);
      addText('(3-6 Wörter • Spezifische Suchanfragen • Geringerer Wettbewerb)', 9);
      yPosition += 3;
      pdfLongTailKeywords.forEach((term) => {
        let termText = `• ${term.term}`;
        if (term.price) termText += ` (${term.price})`;
        addText(termText, 10);
      });
      yPosition += 4;
    }
    
    // Related Terms (Backward Compatibility)
    if (geminiResponse.relatedTerms && geminiResponse.relatedTerms.length > 0 && pdfShortTailKeywords.length === 0 && pdfLongTailKeywords.length === 0) {
      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Verwandte Begriffe', 14, true);
      yPosition += 3;
      geminiResponse.relatedTerms.forEach((term) => {
        let termText = `• ${term.term}`;
        if (term.price) termText += ` (${term.price})`;
        addText(termText, 10);
      });
      yPosition += 4;
    }
    
    // Related Keywords
    if (geminiResponse.relatedKeywords && geminiResponse.relatedKeywords.length > 0) {
      if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Verwandte Suchbegriffe', 14, true);
      yPosition += 3;
      geminiResponse.relatedKeywords.forEach((keyword) => {
        addText(`• ${keyword.keyword}`, 9, true);
        addText(`  SV: ${keyword.searchVolume} | Wettb.: ${keyword.competition} | CPC: ${keyword.cpc}`, 9);
        yPosition += 1;
      });
      yPosition += 4;
    }
    
    // Frequent Questions
    if (geminiResponse.frequentQuestions && geminiResponse.frequentQuestions.length > 0) {
      if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
      }
      addText('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 10);
      yPosition += 2;
      addText('Häufig gestellte Fragen', 14, true);
      yPosition += 3;
      geminiResponse.frequentQuestions.forEach((faq, index) => {
        if (yPosition > 260) {
          doc.addPage();
          yPosition = 20;
        }
        addText(`${index + 1}. ${faq.question}`, 10, true);
        yPosition += 1;
        addText(faq.answer, 10);
        yPosition += 3;
      });
    }
    
    // Footer
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Erstellt am ${new Date().toLocaleDateString('de-DE')} | SEO Glossar - Sellerfun`, margin, doc.internal.pageSize.getHeight() - 10);
    
    // Save
    doc.save(`${selectedTerm.term.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);

    // Track download
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Export_PDF', {
        begriff: selectedTerm.term,
        seite: 'Hauptseite'
      });
    }
  };
  
  // Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded-md mb-3" style={{ width: '60%' }}></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4" style={{ width: '80%' }}></div>
      </div>
      
      <div>
        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-3" style={{ width: '40%' }}></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" style={{ width: '100%' }}></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" style={{ width: '90%' }}></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" style={{ width: '80%' }}></div>
        </div>
      </div>
      
      <div>
        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-3" style={{ width: '50%' }}></div>
        <div className="space-y-3">
          <div className="flex">
            <div className="w-2 h-4 bg-gray-200 dark:bg-gray-700 rounded mr-3 flex-shrink-0 mt-1"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" style={{ width: '85%' }}></div>
          </div>
          <div className="flex">
            <div className="w-2 h-4 bg-gray-200 dark:bg-gray-700 rounded mr-3 flex-shrink-0 mt-1"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" style={{ width: '75%' }}></div>
          </div>
        </div>
      </div>

      <div>
        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-3" style={{ width: '45%' }}></div>
        <div className="flex flex-wrap gap-2">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full" style={{ width: '80px' }}></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full" style={{ width: '100px' }}></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full" style={{ width: '90px' }}></div>
        </div>
      </div>
    </div>
  );

  // Error Display
  const ErrorDisplay = () => (
    <div className="flex items-start space-x-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
      <div>
        <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
          Fehler beim Laden der Erklärung
        </h3>
        <p className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</p>
      </div>
    </div>
  );

  // Empty State
  if (!selectedTerm) {
    return (
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-6 md:p-8 lg:sticky lg:top-6 lg:max-h-[calc(100vh-4.5rem)] flex items-center justify-center min-h-96">
        <div className="text-center space-y-4">
          <BookOpen className="mx-auto w-12 h-12 text-gray-400 dark:text-gray-500" />
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Bitte wählen Sie einen Begriff aus der Liste aus
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-6 md:p-8 lg:sticky lg:top-6 lg:max-h-[calc(100vh-4.5rem)] lg:overflow-y-auto">
      {/* Term Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 flex-1">
            {selectedTerm.term}
          </h2>
          
          {/* Download Button */}
          {!isLoading && !error && geminiResponse && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex items-center gap-2 flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={exportToPDF}>
                  Als PDF herunterladen
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportToCSV}>
                  Als CSV herunterladen (Excel)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        
        <p className="text-sm italic text-gray-500 dark:text-gray-400 leading-relaxed">
          {selectedTerm.definition}
        </p>
        
        {/* Price and Website for Programs/Tools */}
        {(selectedTerm.price || selectedTerm.websiteUrl) && (
          <div className="mt-4 flex flex-wrap gap-3">
            {selectedTerm.price && (
              <div className="inline-flex items-center px-3 py-1.5 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-lg text-sm font-medium">
                💰 {selectedTerm.price}
              </div>
            )}
            {selectedTerm.websiteUrl && (
              <a
                href={selectedTerm.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
              >
                🔗 Website besuchen
              </a>
            )}
          </div>
        )}
        
        {/* Keyword Metadata */}
        {(geminiResponse?.searchVolume || geminiResponse?.clickCount || geminiResponse?.competition || geminiResponse?.trend || geminiResponse?.cpc || geminiResponse?.searchIntent || geminiResponse?.deviceMobile || geminiResponse?.deviceDesktop || geminiResponse?.difficulty || selectedTerm.searchVolume || selectedTerm.difficulty || selectedTerm.isLongTail) && (
          <div className="mt-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span className="text-base font-semibold text-amber-900 dark:text-amber-100">SEO-Metriken</span>
            </div>
            <p className="text-xs text-amber-800 dark:text-amber-200 mb-3 leading-relaxed">
              Daten vom{' '}
              <a 
                href="https://ads.google.com/aw/keywordplanner" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-amber-900 dark:hover:text-amber-100 font-medium"
              >
                Google Keyword Planner
              </a>
              {' '}• Durchschnittswerte der letzten 12 Monate für Deutschland{currentDate && ` • Stand: ${currentDate}`}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(geminiResponse?.searchVolume || selectedTerm.searchVolume) && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Suchvolumen:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse?.searchVolume || selectedTerm.searchVolume}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.clickCount && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <MousePointerClick className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Anzahl Klicks:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.clickCount}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.competition && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Percent className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Wettbewerb:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.competition}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.trend && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <LineChart className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Trend:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.trend}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.cpc && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Euro className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">CPC:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.cpc}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.searchIntent && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Suchintention:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.searchIntent}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.deviceMobile && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Smartphone className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Device Mobile:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.deviceMobile}
                    </span>
                  </div>
                </div>
              )}
              {geminiResponse?.deviceDesktop && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Monitor className="w-4 h-4 text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Device Desktop:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse.deviceDesktop}
                    </span>
                  </div>
                </div>
              )}
              {(geminiResponse?.difficulty || selectedTerm.difficulty) && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-lg text-sm">
                  <Target className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-600 dark:text-gray-400 text-xs">Schwierigkeit:</span>
                    <span className="ml-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      {geminiResponse?.difficulty || selectedTerm.difficulty}
                    </span>
                  </div>
                </div>
              )}
              {selectedTerm.isLongTail && (
                <div className="flex items-center gap-2 px-3 py-2 bg-purple-100 dark:bg-purple-900/30 border border-purple-300 dark:border-purple-700 rounded-lg text-sm md:col-span-2">
                  <span className="text-purple-700 dark:text-purple-300 font-medium">🔍 Long-Tail Keyword</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center space-x-3 mb-6">
          <Loader2 className="w-5 h-5 animate-spin text-teal-500" />
          <p className="text-gray-600 dark:text-gray-400">KI-Erklärung wird generiert...</p>
        </div>
      )}

      {/* Error State */}
      {error && <ErrorDisplay />}

      {/* Content */}
      {isLoading && <LoadingSkeleton />}
      
      {!isLoading && !error && geminiResponse && (
        <div className="space-y-6">
          {/* Explanation */}
          <section>
            <div className="flex items-center space-x-2 mb-3">
              <Lightbulb className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                Einfach erklärt
              </h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {geminiResponse.explanation}
            </p>
          </section>

          {/* Examples */}
          {geminiResponse.examples && geminiResponse.examples.length > 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Praktische Beispiele
                </h3>
              </div>
              <ul className="space-y-3">
                {geminiResponse.examples.map((example, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full flex-shrink-0 mt-2.5"></span>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{example}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Short-Tail Keywords */}
          {getShortTailKeywords().length > 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <Link className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Short-Tail Keywords
                </h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                1-2 Wörter • Hohe Suchvolumen • Allgemeine Begriffe
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {getShortTailKeywords().map((relatedTerm, index) => (
                  <div
                    key={index}
                    className="group p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 border border-purple-200 dark:border-purple-800 rounded-lg hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-md transition-all duration-200"
                  >
                    <button
                      onClick={() => onSelectRelatedTerm(relatedTerm.term)}
                      className="text-left w-full flex items-center justify-between font-medium text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-200 focus:outline-none"
                    >
                      <span className="underline decoration-transparent group-hover:decoration-purple-700 dark:group-hover:decoration-purple-300 underline-offset-4 transition-all duration-200">
                        {relatedTerm.term}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0 ml-2" />
                    </button>
                    
                    {(relatedTerm.price || relatedTerm.websiteUrl) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {relatedTerm.price && (
                          <span className="inline-flex items-center px-2 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">
                            💰 {relatedTerm.price}
                          </span>
                        )}
                        {relatedTerm.websiteUrl && (
                          <a
                            href={relatedTerm.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            🔗 Website
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Long-Tail Keywords */}
          {getLongTailKeywords().length > 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <Link className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Long-Tail Keywords
                </h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                3-6 Wörter • Spezifische Suchanfragen • Geringerer Wettbewerb
              </p>
              <div className="space-y-3">
                {getLongTailKeywords().map((relatedTerm, index) => (
                  <div
                    key={index}
                    className="group p-3 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/10 dark:to-cyan-900/10 border border-teal-200 dark:border-teal-800 rounded-lg hover:border-teal-400 dark:hover:border-teal-600 hover:shadow-md transition-all duration-200"
                  >
                    <button
                      onClick={() => onSelectRelatedTerm(relatedTerm.term)}
                      className="text-left w-full flex items-center justify-between font-medium text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 focus:outline-none"
                    >
                      <span className="underline decoration-transparent group-hover:decoration-teal-700 dark:group-hover:decoration-teal-300 underline-offset-4 transition-all duration-200">
                        {relatedTerm.term}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0 ml-2" />
                    </button>
                    
                    {(relatedTerm.price || relatedTerm.websiteUrl) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {relatedTerm.price && (
                          <span className="inline-flex items-center px-2 py-1 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 rounded text-xs font-medium">
                            💰 {relatedTerm.price}
                          </span>
                        )}
                        {relatedTerm.websiteUrl && (
                          <a
                            href={relatedTerm.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            🔗 Website
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Terms (Backward Compatibility) */}
          {geminiResponse.relatedTerms && geminiResponse.relatedTerms.length > 0 && getShortTailKeywords().length === 0 && getLongTailKeywords().length === 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <Link className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Verwandte Begriffe
                </h3>
              </div>
              <div className="space-y-3">
                {geminiResponse.relatedTerms.map((relatedTerm, index) => (
                  <div
                    key={index}
                    className="group p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-teal-300 dark:hover:border-teal-600 hover:shadow-md transition-all duration-200"
                  >
                    <button
                      onClick={() => onSelectRelatedTerm(relatedTerm.term)}
                      className="text-left w-full flex items-center justify-between font-medium text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 focus:outline-none"
                    >
                      <span className="underline decoration-transparent group-hover:decoration-teal-700 dark:group-hover:decoration-teal-300 underline-offset-4 transition-all duration-200">
                        {relatedTerm.term}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0 ml-2" />
                    </button>
                    
                    {(relatedTerm.price || relatedTerm.websiteUrl) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {relatedTerm.price && (
                          <span className="inline-flex items-center px-2 py-1 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 rounded text-xs font-medium">
                            💰 {relatedTerm.price}
                          </span>
                        )}
                        {relatedTerm.websiteUrl && (
                          <a
                            href={relatedTerm.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            🔗 Website
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Keywords from Google */}
          {geminiResponse.relatedKeywords && geminiResponse.relatedKeywords.length > 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <Search className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Verwandte Suchbegriffe
                </h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Vorschläge vom Google Keyword Planner
              </p>
              <div className="space-y-2">
                {geminiResponse.relatedKeywords.map((keyword, index) => (
                  <div
                    key={index}
                    className="group p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-200 dark:border-blue-800 rounded-lg hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => onSelectRelatedTerm(keyword.keyword)}
                          className="text-left font-medium text-blue-800 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-200 focus:outline-none flex items-center gap-2"
                        >
                          <span className="underline decoration-transparent group-hover:decoration-blue-800 dark:group-hover:decoration-blue-300 underline-offset-4 transition-all duration-200">
                            {keyword.keyword}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center flex-shrink-0">
                        <span className="inline-flex items-center px-2 py-1 bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 rounded text-xs">
                          <TrendingUp className="w-3 h-3 mr-1 text-blue-600 dark:text-blue-400" />
                          <span className="text-gray-700 dark:text-gray-300">{keyword.searchVolume}</span>
                        </span>
                        <span className="inline-flex items-center px-2 py-1 bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 rounded text-xs">
                          <Percent className="w-3 h-3 mr-1 text-red-600 dark:text-red-400" />
                          <span className="text-gray-700 dark:text-gray-300">{keyword.competition}</span>
                        </span>
                        <span className="inline-flex items-center px-2 py-1 bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 rounded text-xs">
                          <Euro className="w-3 h-3 mr-1 text-purple-600 dark:text-purple-400" />
                          <span className="text-gray-700 dark:text-gray-300">{keyword.cpc}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Frequent Questions */}
          {geminiResponse.frequentQuestions && geminiResponse.frequentQuestions.length > 0 && (
            <section>
              <div className="flex items-center space-x-2 mb-3">
                <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Häufig gestellte Fragen
                </h3>
              </div>
              <div className="space-y-4">
                {geminiResponse.frequentQuestions.map((faq, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 border border-purple-200 dark:border-purple-800 rounded-lg"
                  >
                    <h4 className="font-semibold text-purple-900 dark:text-purple-200 mb-2 flex items-start">
                      <span className="text-purple-600 dark:text-purple-400 mr-2 flex-shrink-0">Q:</span>
                      <span>{faq.question}</span>
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed pl-6">
                      <span className="text-purple-600 dark:text-purple-400 font-semibold mr-2">A:</span>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
