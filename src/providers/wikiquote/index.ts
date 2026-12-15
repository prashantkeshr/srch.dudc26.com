import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikiquoteProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikiquote',
    name: 'Wikiquote',
    enabled: true,
    baseUrl: 'https://en.wikiquote.org',
    timeout: 5000,
    categories: ['all'],
  };

  private quoteTerms = /\b(quote|quotes|saying|sayings|famous|inspiration|motivat|wisdom|proverb|philosophy)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.quoteTerms.test(query)) return { results: [], hasMore: false };

    const cleanQuery = query.replace(/\b(quotes?|sayings?|famous)\b/gi, '').trim();
    if (!cleanQuery) return { results: [], hasMore: false };

    const url = `https://en.wikiquote.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&srlimit=5&srprop=snippet&format=json&origin=*`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data.query?.search ?? [];
      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const title = String(item.title ?? '');
        const snippet = String(item.snippet ?? '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

        return {
          id: `wq-${i}`,
          title: `${title} — Quotes`,
          url: `https://en.wikiquote.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
          displayUrl: `en.wikiquote.org/wiki/${title}`,
          description: snippet,
          category: 'all',
          source: 'wikiquote',
          sourceName: 'Wikiquote',
          favicon: 'https://en.wikiquote.org/favicon.ico',
          relevanceScore: 0.65 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://en.wikiquote.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(4000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
