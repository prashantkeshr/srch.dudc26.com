export type SearchCategory =
  | 'all'
  | 'ai'
  | 'images'
  | 'videos'
  | 'short_videos'
  | 'shopping'
  | 'news'
  | 'knowledge'
  | 'books'
  | 'academic'
  | 'maps'
  | 'local'
  | 'documents'
  | 'audio'
  | 'forums'
  | 'more';

export interface SearchResult {
  id: string;
  title: string;
  url?: string;
  displayUrl?: string;
  description?: string;
  category: SearchCategory;
  source: string;
  sourceName: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  favicon?: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  language?: string;
  country?: string;
  license?: string;
  creator?: string;
  duration?: number;
  price?: number;
  currency?: string;
  rating?: number;
  relevanceScore?: number;
  qualityScore?: number;
  isLocal: boolean;
  isSponsored: boolean;
  metadata?: Record<string, unknown>;
}

export interface ImageResult extends SearchResult {
  imageUrl?: string;
  width?: number;
  height?: number;
  dimensions?: { width: number; height: number };
  format?: string;
  attribution?: string;
  licenseUrl?: string;
}

export interface VideoResult extends SearchResult {
  platform?: string;
  channelName?: string;
  viewCount?: number;
  isShortForm?: boolean;
}

export interface NewsResult extends SearchResult {
  publisher?: string;
  publisherLogo?: string;
  section?: string;
}

export interface ShoppingResult extends SearchResult {
  merchant?: string;
  availability?: string;
  reviewCount?: number;
  originalPrice?: number;
}

export interface KnowledgeResult {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  source?: { name: string; url: string };
  facts?: Array<{ label: string; value: string; url?: string }>;
  relatedTopics?: Array<{ title: string; imageUrl?: string }>;
}

export interface SearchFilters {
  dateRange?: 'day' | 'week' | 'month' | 'year' | 'custom';
  language?: string;
  region?: string;
  safeSearch?: 'off' | 'moderate' | 'strict';
  sortBy?: 'relevance' | 'date';
  size?: 'small' | 'medium' | 'large';
  color?: string;
  orientation?: 'square' | 'landscape' | 'portrait';
  license?: string;
  duration?: 'short' | 'medium' | 'long';
  priceRange?: { min?: number; max?: number };
}

export interface SearchState {
  query: string;
  category: SearchCategory;
  filters: SearchFilters;
  results: SearchResult[];
  knowledgePanel?: KnowledgeResult;
  isLoading: boolean;
  error?: string;
  totalResults?: number;
  searchTime?: number;
  fromCache?: boolean;
  page: number;
  hasMore: boolean;
  suggestions: string[];
}

export interface SearchQuery {
  raw: string;
  terms: string[];
  exactPhrases: string[];
  excludedTerms: string[];
  site?: string;
  fileType?: string;
  before?: string;
  after?: string;
}
