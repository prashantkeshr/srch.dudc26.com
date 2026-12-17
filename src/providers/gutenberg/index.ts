import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson } from '../base/http';

const BOOKISH = /\b(book|books|novel|novels|author|poem|poems|poetry|literature|classic|classics|story|stories|read|ebook|shakespeare|dickens|austen|tolstoy|twain|homer|plato|aristotle|play|drama|philosophy|fiction|essay|essays)\b/i;

export class GutenbergProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'gutenberg',
    name: 'Project Gutenberg',
    enabled: true,
    baseUrl: 'https://gutendex.com',
    timeout: 6000,
    categories: ['all'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1 || !BOOKISH.test(query)) return { results: [], hasMore: false };
    const q = query.replace(BOOKISH, ' ').replace(/\s+/g, ' ').trim() || query;
    const data = await getJson(`https://gutendex.com/books/?search=${encodeURIComponent(q)}`, signal, this.config.timeout);
    const results: SearchResult[] = (data?.results ?? []).slice(0, 4).map((b: Record<string, any>, i: number): SearchResult => ({
      id: `gutenberg-${b.id}`,
      title: `${b.title} — free ebook`,
      url: `https://www.gutenberg.org/ebooks/${b.id}`,
      displayUrl: `gutenberg.org/ebooks/${b.id}`,
      description: `${(b.authors ?? []).map((a: any) => a.name).join('; ') || 'Unknown author'} · ${(b.download_count ?? 0).toLocaleString()} downloads · Free to read and download`,
      category: 'all',
      source: 'gutenberg',
      sourceName: 'Project Gutenberg',
      favicon: 'https://www.google.com/s2/favicons?domain=gutenberg.org&sz=32',
      thumbnailUrl: b.formats?.['image/jpeg'],
      relevanceScore: 0.58 - i * 0.02,
      qualityScore: Math.min(1, Math.log10(1 + (b.download_count ?? 0)) / 5),
      isLocal: false,
      isSponsored: false,
    }));
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://gutendex.com/books/?search=test', undefined, 4000)) !== null;
  }
}
