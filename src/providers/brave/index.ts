import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class BraveSearchProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'brave',
    name: 'Brave Search',
    enabled: true,
    baseUrl: 'https://search.brave.com',
    timeout: 5000,
    categories: ['all', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    if (page > 1) return { results: [], hasMore: false };

    const type = category === 'news' ? '&source=news' : '';
    const url = `https://search.brave.com/api/suggest?q=${encodeURIComponent(query)}${type}&rich=true&count=8`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data[1] ?? [];
      const urls = data[3] ?? [];
      const descriptions = data[2] ?? [];

      const results: SearchResult[] = [];
      for (let i = 0; i < items.length && i < 6; i++) {
        const title = String(items[i] ?? '');
        const itemUrl = urls[i] ? String(urls[i]) : '';
        const desc = descriptions[i] ? String(descriptions[i]) : '';
        if (!title || !itemUrl || !itemUrl.startsWith('http')) continue;

        results.push({
          id: `brave-${i}`,
          title,
          url: itemUrl,
          displayUrl: itemUrl,
          description: desc,
          category,
          source: 'brave',
          sourceName: 'Brave Search',
          favicon: `https://www.google.com/s2/favicons?domain=${new URL(itemUrl).hostname}&sz=32`,
          relevanceScore: 0.6 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        });
      }

      return { results, totalResults: results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://search.brave.com/api/suggest?q=test&count=1', {
        signal: AbortSignal.timeout(4000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
