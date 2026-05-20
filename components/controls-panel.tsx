
'use client';

import { useState, useMemo } from 'react';
import { SeoTerm } from '@/lib/types';
import { Search, Plus, Sparkles, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ControlsPanelProps {
  terms: SeoTerm[];
  selectedTerm: SeoTerm | null;
  onTermSelect: (term: SeoTerm) => void;
  onAddNew: () => void;
  canAddTerms?: boolean;
  glossaryName?: string;
  onAutoGenerate?: (searchTerm: string) => Promise<void>;
  onExportAllCSV?: () => void;
  onExportAllPDF?: () => void;
  onExportTermsTXT?: () => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  terms,
  selectedTerm,
  onTermSelect,
  onAddNew,
  canAddTerms = false,
  glossaryName,
  onAutoGenerate,
  onExportAllCSV,
  onExportAllPDF,
  onExportTermsTXT,
}) => {
  const [filter, setFilter] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTerms = useMemo(() => {
    if (!filter) return terms;
    return terms.filter(term =>
      term.term.toLowerCase().includes(filter.toLowerCase())
    );
  }, [terms, filter]);

  const handleAutoGenerate = async () => {
    if (!filter.trim() || !onAutoGenerate) return;
    
    setIsGenerating(true);
    try {
      await onAutoGenerate(filter.trim());
      setFilter(''); // Clear search after successful generation
    } catch (error) {
      console.error('Error auto-generating term:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const showAutoGenerate = filter.trim() && filteredTerms.length === 0 && canAddTerms && onAutoGenerate;

  return (
    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-4 h-fit">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          {glossaryName ? `${glossaryName} Begriffe` : 'Begriffe'}
        </h2>
        {canAddTerms && (
          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-white bg-teal-500 rounded-md hover:bg-teal-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 dark:focus:ring-offset-gray-800"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Neu</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Begriff suchen..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          disabled={isGenerating}
          className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      {/* Terms List */}
      <div className="overflow-y-auto max-h-96 space-y-1">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((term) => (
            <button
              key={term.id || term.term}
              onClick={() => onTermSelect(term)}
              className={`w-full text-left px-3 py-2 rounded-md transition-colors duration-200 ${
                selectedTerm?.term === term.term
                  ? 'bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-300 font-semibold'
                  : 'hover:bg-gray-200/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="font-medium text-sm leading-tight">
                {term.term}
              </div>
            </button>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Search className="mx-auto mb-2" size={24} />
            <p className="text-sm mb-3">
              {filter ? `"${filter}" nicht gefunden` : 'Keine Begriffe gefunden'}
            </p>
            
            {showAutoGenerate && (
              <button
                onClick={handleAutoGenerate}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-md hover:from-purple-600 hover:to-pink-600 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Wird generiert...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Mit KI generieren
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          {filteredTerms.length} von {terms.length} Begriffen
        </p>
        
        {/* Export All Button */}
        {terms.length > 0 && (onExportAllCSV || onExportAllPDF || onExportTermsTXT) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                className="w-full flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Alle exportieren</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-[220px]">
              {onExportAllPDF && (
                <DropdownMenuItem onClick={onExportAllPDF}>
                  Als PDF (kompakt)
                </DropdownMenuItem>
              )}
              {onExportAllCSV && (
                <DropdownMenuItem onClick={onExportAllCSV}>
                  Als CSV (Excel)
                </DropdownMenuItem>
              )}
              {onExportTermsTXT && (
                <DropdownMenuItem onClick={onExportTermsTXT}>
                  Als TXT (nur Begriffe)
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
};
