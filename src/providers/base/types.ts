import type { SearchResult, SearchCategory, SearchFilters } from '../../types/search';

export interface ProviderConfig {
  id: string;
  name: string;
  enabled: boolean;
  baseUrl?: string;
  timeout?: number;
  categories: SearchCategory[];
}

export interface ProviderSearchParams {
  query: string;
  category: SearchCategory;
  filters: SearchFilters;
  page: number;
  pageSize: number;
  signal?: AbortSignal;
}

export interface ProviderSearchResponse {
  results: SearchResult[];
  totalResults?: number;
  hasMore: boolean;
  searchTime?: number;
  suggestions?: string[];
}

export interface SearchProvider {
  config: ProviderConfig;
  search(params: ProviderSearchParams): Promise<ProviderSearchResponse>;
  healthCheck(): Promise<boolean>;
  getSuggestions?(query: string): Promise<string[]>;
}
