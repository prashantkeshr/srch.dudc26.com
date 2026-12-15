import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WiktionaryProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wiktionary',
    name: 'Wiktionary',
    enabled: true,
    baseUrl: 'https://en.wiktionary.org',
    timeout: 5000,
    categories: ['all'],
  };

  private definitionTerms = /\b(define|definition|meaning|synonym|antonym|word|pronunciation|etymology|translate|translation|dictionary|what does .+ mean|what is .+ mean)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.definitionTerms.test(query)) return { results: [], hasMore: false };

    const cleanQuery = query.replace(/\b(define|definition|meaning of|what does|what is|mean)\b/gi, '').trim();
    if (!cleanQuery) return { results: [], hasMore: false };

    const url = `https://en.wiktionary.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&srlimit=5&srprop=snippet&format=json&origin=*`;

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
          id: `wikt-${i}`,
          title: `${title} — Definition`,
          url: `https://en.wiktionary.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
          displayUrl: `en.wiktionary.org/wiki/${title}`,
          description: snippet,
          category: 'all',
          source: 'wiktionary',
          sourceName: 'Wiktionary',
          favicon: 'https://en.wiktionary.org/favicon.ico',
          relevanceScore: 0.72 - i * 0.03,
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
      const res = await fetch('https://en.wiktionary.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(4000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
