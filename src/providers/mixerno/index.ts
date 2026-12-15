import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class MixernoProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'mixerno',
    name: 'Mixerno',
    enabled: true,
    baseUrl: 'https://api.qwant.com',
    timeout: 5000,
    categories: ['all', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, category, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const qwantCat = category === 'news' ? 'news' : 'web';
    const url = `https://api.qwant.com/v3/search/${qwantCat}?q=${encodeURIComponent(query)}&count=6&locale=en_US&offset=0&safesearch=1`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data.data?.result?.items?.mainline?.[0]?.items ?? data.data?.result?.items ?? [];
      const results: SearchResult[] = (items as Array<Record<string, unknown>>).slice(0, 6).map((item, i): SearchResult => {
        const title = String(item.title ?? '');
        const itemUrl = String(item.url ?? item.source ?? '');
        const desc = String(item.desc ?? item.description ?? '');

        let displayUrl = '';
        try { displayUrl = new URL(itemUrl).hostname; } catch { displayUrl = 'web'; }

        return {
          id: `qwant-${i}`,
          title: title.replace(/<[^>]*>/g, ''),
          url: itemUrl,
          displayUrl,
          description: desc.replace(/<[^>]*>/g, ''),
          category: category === 'news' ? 'news' : 'all',
          source: 'mixerno',
          sourceName: 'Qwant',
          favicon: `https://www.google.com/s2/favicons?domain=${displayUrl}&sz=32`,
          relevanceScore: 0.58 - i * 0.02,
          publishedAt: item.date ? new Date(item.date as string).toISOString() : undefined,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.qwant.com/v3/search/web?q=test&count=1&locale=en_US', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
