import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikibooksProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikibooks',
    name: 'Wikibooks',
    enabled: true,
    baseUrl: 'https://en.wikibooks.org',
    timeout: 5000,
    categories: ['all'],
  };

  private learnTerms = /\b(tutorial|guide|learn|how to|howto|cookbook|textbook|course|lesson|beginner|introduction to|getting started|handbook|manual|reference|documentation|cheat sheet|example|walkthrough)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.learnTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://en.wikibooks.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=4&srprop=snippet&format=json&origin=*`;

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
          id: `wb-${i}`,
          title,
          url: `https://en.wikibooks.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
          displayUrl: `en.wikibooks.org/wiki/${title}`,
          description: snippet,
          category: 'all',
          source: 'wikibooks',
          sourceName: 'Wikibooks',
          favicon: 'https://en.wikibooks.org/favicon.ico',
          relevanceScore: 0.6 - i * 0.03,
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
      const res = await fetch('https://en.wikibooks.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(4000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
