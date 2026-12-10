import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikinewsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikinews',
    name: 'Wikinews',
    enabled: true,
    baseUrl: 'https://en.wikinews.org',
    timeout: 6000,
    categories: ['news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, signal, page, pageSize } = params;
    const limit = Math.min(pageSize || 10, 20);
    const offset = ((page || 1) - 1) * limit;

    const url = `https://en.wikinews.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=${limit}&sroffset=${offset}&srprop=snippet|timestamp|size`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Wikinews returned ${res.status}`);
      const data = await res.json();
      const items = data.query?.search ?? [];

      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const title = String(item.title ?? '');
        const rawSnippet = String(item.snippet ?? '').replace(/<[^>]*>/g, '');
        const doc = new DOMParser().parseFromString(rawSnippet, 'text/html');
        const snippet = doc.body.textContent ?? rawSnippet;

        return {
          id: `wikinews-${offset + i}`,
          title,
          url: `https://en.wikinews.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
          displayUrl: `en.wikinews.org › ${title}`,
          description: snippet,
          category: 'news',
          source: 'wikinews',
          sourceName: 'Wikinews',
          publishedAt: item.timestamp ? String(item.timestamp) : undefined,
          favicon: 'https://www.google.com/s2/favicons?domain=en.wikinews.org&sz=32',
          isLocal: false,
          isSponsored: false,
          relevanceScore: 0.8 - i * 0.03,
          qualityScore: 0.75,
        };
      });

      const totalHits = data.query?.searchinfo?.totalhits ?? 0;
      return { results, totalResults: totalHits, hasMore: offset + items.length < totalHits };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://en.wikinews.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
