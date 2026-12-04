import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

const INSTANCES = [
  'https://search.sapti.me',
  'https://searxng.site',
  'https://search.bus-hit.me',
  'https://search.ononoki.org',
  'https://searx.tiekoetter.com',
  'https://search.hbubli.cc',
  'https://priv.au',
  'https://searx.be',
  'https://search.mdosch.de',
  'https://searx.work',
];

let workingInstance: string | null = null;
let lastCheck = 0;
const CHECK_INTERVAL = 5 * 60 * 1000;

async function findWorkingInstance(signal?: AbortSignal): Promise<string | null> {
  if (workingInstance && Date.now() - lastCheck < CHECK_INTERVAL) {
    return workingInstance;
  }

  const raceSignal = signal ?? AbortSignal.timeout(3000);
  const winner = await Promise.any(
    INSTANCES.map(async (instance) => {
      const res = await fetch(
        `${instance}/search?q=test&format=json&categories=general&pageno=1`,
        { signal: raceSignal, headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('not ok');
      const data = await res.json();
      if (!data.results) throw new Error('no results');
      return instance;
    })
  ).catch(() => null);

  if (winner) {
    workingInstance = winner;
    lastCheck = Date.now();
  }
  return winner;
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

    const instance = await findWorkingInstance(signal);
    if (!instance) return { results: [], hasMore: false };

    const searchCategory = this.mapCategory(category);
    const url = new URL('/search', instance);
    url.searchParams.set('q', query);
    url.searchParams.set('format', 'json');
    url.searchParams.set('categories', searchCategory);
    url.searchParams.set('pageno', String(page));
    url.searchParams.set('language', params.filters.language ?? 'en');

    if (params.filters.safeSearch === 'strict') url.searchParams.set('safesearch', '2');
    else if (params.filters.safeSearch === 'moderate') url.searchParams.set('safesearch', '1');
    else url.searchParams.set('safesearch', '0');

    if (params.filters.dateRange) {
      const rangeMap: Record<string, string> = { day: 'day', week: 'week', month: 'month', year: 'year' };
      if (rangeMap[params.filters.dateRange]) url.searchParams.set('time_range', rangeMap[params.filters.dateRange]);
    }

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

      const response = await fetch(url.toString(), {
        signal: combinedSignal,
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        workingInstance = null;
        throw new Error(`SearXNG returned ${response.status}`);
      }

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
      workingInstance = null;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    const instance = await findWorkingInstance();
    return instance !== null;
  }

  async getSuggestions(query: string): Promise<string[]> {
    if (!workingInstance) return [];
    try {
      const url = new URL('/autocompleter', workingInstance);
      url.searchParams.set('q', query);
      const res = await fetch(url.toString(), { signal: AbortSignal.timeout(3000) });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data.map(String).slice(0, 8) : [];
    } catch {
      return [];
    }
  }
}
