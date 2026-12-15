import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikiSearchProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikisearch',
    name: 'Wikipedia Search',
    enabled: true,
    baseUrl: 'https://en.wikipedia.org',
    timeout: 6000,
    categories: ['all'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 2) return { results: [], hasMore: false };

    const offset = (page - 1) * 10;
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&sroffset=${offset}&srlimit=10&srprop=snippet|titlesnippet|sectionsnippet&format=json&origin=*`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
      const data = await res.json();

      const items = data.query?.search ?? [];
      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const title = String(item.title ?? '');
        const snippet = String(item.snippet ?? '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

        return {
          id: `wiki-${page}-${i}`,
          title,
          url: pageUrl,
          displayUrl: pageUrl,
          description: snippet,
          category: 'all',
          source: 'wikisearch',
          sourceName: 'Wikipedia',
          favicon: 'https://en.wikipedia.org/favicon.ico',
          relevanceScore: 0.75 - i * 0.02,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: data.query?.searchinfo?.totalhits ?? results.length,
        hasMore: items.length >= 10,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
