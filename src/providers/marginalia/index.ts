import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson, faviconFor, hostOf, stripHtml } from '../base/http';

export class MarginaliaProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'marginalia',
    name: 'Marginalia',
    enabled: true,
    baseUrl: 'https://api.marginalia.nu',
    timeout: 6000,
    categories: ['all'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1 || query.trim().length < 2) return { results: [], hasMore: false };
    const data = await getJson(`https://api.marginalia.nu/public/search/${encodeURIComponent(query)}?count=6`, signal, this.config.timeout);
    const results: SearchResult[] = (data?.results ?? []).map((r: Record<string, unknown>, i: number): SearchResult => {
      const url = String(r.url ?? '');
      const host = hostOf(url);
      return {
        id: `marginalia-${i}`,
        title: stripHtml(String(r.title ?? host)),
        url,
        displayUrl: host,
        description: stripHtml(String(r.description ?? '')),
        category: 'all',
        source: 'marginalia',
        sourceName: 'Marginalia',
        favicon: faviconFor(host),
        relevanceScore: 0.52 - i * 0.02,
        isLocal: false,
        isSponsored: false,
      };
    }).filter((r: SearchResult) => r.url);
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://api.marginalia.nu/public/search/test?count=1', undefined, 4000)) !== null;
  }
}
