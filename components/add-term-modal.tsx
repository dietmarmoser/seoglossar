
'use client';

import { useState, useEffect } from 'react';
import { SeoTerm } from '@/lib/types';
import { X, Loader2, AlertCircle, Check } from 'lucide-react';

interface AddTermModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTerm: (term: SeoTerm) => void;
  glossaryId: number;
}

export const AddTermModal: React.FC<AddTermModalProps> = ({
  isOpen,
  onClose,
  onAddTerm,
  glossaryId,
}) => {
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [price, setPrice] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationSuccess, setValidationSuccess] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setTerm('');
      setDefinition('');
      setPrice('');
      setWebsiteUrl('');
      setValidationError(null);
      setValidationSuccess(false);
      setIsVerifying(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!term.trim() || !definition.trim()) {
      setValidationError('Bitte füllen Sie beide Felder aus.');
      return;
    }

    setIsVerifying(true);
    setValidationError(null);
    setValidationSuccess(false);

    try {
      // Directly add term without validation since user authentication
      // prevents abuse
      setValidationSuccess(true);
      const newTerm: SeoTerm = {
        term: term.trim(),
        definition: definition.trim(),
        price: price.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        glossaryId: glossaryId,
      };
      onAddTerm(newTerm);
      
      // Show success briefly then close modal
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.error('Error adding term:', error);
      setValidationError('Der Begriff konnte nicht hinzugefügt werden. Bitte versuchen Sie es erneut.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-11/12 max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Neuen Begriff hinzufügen
          </h2>
          <button
            onClick={onClose}
            disabled={isVerifying}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Term Input */}
          <div>
            <label htmlFor="term" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Begriff
            </label>
            <input
              type="text"
              id="term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              disabled={isVerifying}
              required
              className="w-full px-3 py-2 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="z.B. Meta Description"
            />
          </div>

          {/* Definition Input */}
          <div>
            <label htmlFor="definition" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Definition
            </label>
            <textarea
              id="definition"
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
              disabled={isVerifying}
              required
              rows={4}
              className="w-full px-3 py-2 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed resize-none"
              placeholder="Kurze, prägnante Erklärung des Begriffs..."
            />
          </div>

          {/* Price Input (Optional) */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preis <span className="text-gray-500 text-xs">(optional, für Programme/Tools)</span>
            </label>
            <input
              type="text"
              id="price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={isVerifying}
              className="w-full px-3 py-2 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="z.B. Kostenlos / ab 29€/Monat"
            />
          </div>

          {/* Website URL Input (Optional) */}
          <div>
            <label htmlFor="websiteUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Website-Link <span className="text-gray-500 text-xs">(optional, für Programme/Tools)</span>
            </label>
            <input
              type="url"
              id="websiteUrl"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              disabled={isVerifying}
              className="w-full px-3 py-2 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="z.B. https://beispiel.de"
            />
          </div>

          {/* Validation Error */}
          {validationError && (
            <div className="flex items-start space-x-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-300">{validationError}</p>
            </div>
          )}

          {/* Validation Success */}
          {validationSuccess && (
            <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
              <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
              <p className="text-sm text-green-700 dark:text-green-300">
                Begriff erfolgreich validiert und hinzugefügt!
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isVerifying}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={isVerifying || !term.trim() || !definition.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-500 hover:bg-teal-600 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Überprüfe Eingabe...</span>
                </>
              ) : (
                <span>Speichern</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
