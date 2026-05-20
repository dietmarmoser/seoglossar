
export interface User {
  id: number;
  email: string;
  name?: string | null;
  role: 'USER' | 'ADMIN';
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export type GlossaryType = 'STANDARD' | 'KEYWORD';

export interface Glossary {
  id?: number;
  name: string;
  description?: string;
  icon?: string;
  type?: GlossaryType;
  isPrivate?: boolean;
  systemPrompt?: string;
  userId?: number;
  createdAt?: Date;
  updatedAt?: Date;
  terms?: SeoTerm[];
  user?: User;
  isShared?: boolean;
}

export interface SeoTerm {
  id?: number;
  term: string;
  definition: string;
  explanation?: string | null;
  price?: string | null;
  websiteUrl?: string | null;
  searchVolume?: string | null;
  difficulty?: string | null;
  isLongTail?: boolean;
  // Additional SEO metrics
  clickCount?: string | null;
  competition?: string | null;
  trend?: string | null;
  cpc?: string | null;
  searchIntent?: string | null;
  deviceMobile?: string | null;
  deviceDesktop?: string | null;
  // Keyword categories
  shortTailKeywords?: RelatedTerm[] | null;
  longTailKeywords?: RelatedTerm[] | null;
  glossaryId?: number;
  glossary?: Glossary;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RelatedTerm {
  term: string;
  price: string | null;
  websiteUrl: string | null;
  inDatabase: boolean;
}

export interface RelatedKeyword {
  keyword: string;
  searchVolume: string;
  competition: string;
  cpc: string;
}

export interface FrequentQuestion {
  question: string;
  answer: string;
}

export interface GeminiResponse {
  explanation: string;
  examples: string[];
  relatedTerms: RelatedTerm[]; // Backward compatibility
  shortTailKeywords?: RelatedTerm[]; // 1-2 words, high volume
  longTailKeywords?: RelatedTerm[]; // 3-6 words, specific queries
  searchVolume?: string;
  difficulty?: string;
  // Additional SEO metrics
  clickCount?: string;
  competition?: string;
  trend?: string;
  cpc?: string;
  searchIntent?: string;
  deviceMobile?: string;
  deviceDesktop?: string;
  // New features
  relatedKeywords?: RelatedKeyword[];
  frequentQuestions?: FrequentQuestion[];
}

export interface GeminiValidationResponse {
  isValid: boolean;
  reason: string;
}

export interface ApiError {
  error: string;
  message?: string;
}
