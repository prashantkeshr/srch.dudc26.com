import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

const PROXY_URL = 'https://dhurta-search-proxy.blackscont00.workers.dev';

let proxyDownUntil = 0;
const PROXY_RETRY_MS = 2 * 60 * 1000;

async function fetchWithFallback(path: string, signal?: AbortSignal): Promise<Response> {
  // Public SearXNG instances block browser requests (CORS) and would leak the query to
  // many third parties, so everything goes through the single proxy.
  if (Date.now() < proxyDownUntil) throw new Error('SearXNG proxy unavailable');
  const timeout = AbortSignal.timeout(6000);
  try {
    const res = await fetch(`${PROXY_URL}${path}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Proxy ${res.status}`);
    return res;
  } catch (err) {
    if (!signal?.aborted) proxyDownUntil = Date.now() + PROXY_RETRY_MS;
    throw err;
  }
}

export class SearXNGProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'searxng',
    name: 'SearXNG',
    enabled: true,
    timeout: 4000,
    categories: ['all', 'images', 'videos', 'news'],
  };

  private mapCategory(category: string): string {
    const map: Record<string, string> = {
      all: 'general',
      images: 'images',
      videos: 'videos',
      news: 'news',
      shopping: 'general',
    };
    return map[category] ?? 'general';
  }

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, category, page, signal } = params;
    const searchCategory = this.mapCategory(category);

    const qs = new URLSearchParams();
    qs.set('q', query);
    qs.set('format', 'json');
    qs.set('categories', searchCategory);
    qs.set('pageno', String(page));
    qs.set('language', params.filters.language ?? 'en');

    if (params.filters.safeSearch === 'strict') qs.set('safesearch', '2');
    else if (params.filters.safeSearch === 'moderate') qs.set('safesearch', '1');
    else qs.set('safesearch', '0');

    if (params.filters.dateRange) {
      const rangeMap: Record<string, string> = { day: 'day', week: 'week', month: 'month', year: 'year' };
      if (rangeMap[params.filters.dateRange]) qs.set('time_range', rangeMap[params.filters.dateRange]);
    }

    try {
      const response = await fetchWithFallback(`/search?${qs.toString()}`, signal);
      const data = await response.json();

      const results: SearchResult[] = (data.results ?? []).map((r: Record<string, unknown>, i: number): SearchResult => ({
        id: `searxng-${page}-${i}`,
        title: String(r.title ?? ''),
        url: String(r.url ?? ''),
        displayUrl: String(r.pretty_url ?? r.url ?? ''),
        description: String(r.content ?? ''),
        category,
        source: 'searxng',
        sourceName: String(r.engine ?? 'SearXNG'),
        thumbnailUrl: r.thumbnail ? String(r.thumbnail) : undefined,
        imageUrl: r.img_src ? String(r.img_src) : undefined,
        publishedAt: r.publishedDate ? String(r.publishedDate) : undefined,
        isLocal: false,
        isSponsored: false,
        relevanceScore: 1 - i * 0.02,
      }));

      return {
        results,
        totalResults: data.number_of_results ?? results.length,
        hasMore: results.length >= 10,
        suggestions: data.suggestions ?? [],
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await fetchWithFallback('/search?q=test&format=json&categories=general&pageno=1');
      return true;
    } catch {
      return false;
    }
  }

  async getSuggestions(query: string): Promise<string[]> {
    try {
      const res = await fetchWithFallback(`/autocompleter?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      return Array.isArray(data) ? data.map(String).slice(0, 8) : [];
    } catch {
      return [];
    }
  }
}
