import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class CurrentsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'currents',
    name: 'Currents News',
    enabled: true,
    baseUrl: 'https://api.currentsapi.services',
    timeout: 5000,
    categories: ['news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const url = `https://api.currentsapi.services/v1/search?keywords=${encodeURIComponent(query)}&language=en&apiKey=null&type=1`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const articles = data.news ?? [];
      const results: SearchResult[] = articles.slice(0, 6).map((a: Record<string, unknown>, i: number): SearchResult => ({
        id: `currents-${i}`,
        title: String(a.title ?? ''),
        url: String(a.url ?? ''),
        displayUrl: String(a.url ?? ''),
        description: String(a.description ?? '').substring(0, 200),
        category: 'news',
        source: 'currents',
        sourceName: String(a.author ?? 'Currents'),
        favicon: `https://www.google.com/s2/favicons?domain=${a.url ? new URL(String(a.url)).hostname : 'news.com'}&sz=32`,
        thumbnailUrl: a.image && String(a.image) !== 'None' ? String(a.image) : undefined,
        publishedAt: a.published ? String(a.published) : undefined,
        relevanceScore: 0.6 - i * 0.03,
        isLocal: false,
        isSponsored: false,
      }));

      return { results, totalResults: results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}
