import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { NewsResult } from '../../types/search';
import { getJson } from '../base/http';

function parseSeen(s?: string): string | undefined {
  const m = s?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : undefined;
}

export class GdeltProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'gdelt',
    name: 'GDELT News',
    enabled: true,
    baseUrl: 'https://api.gdeltproject.org',
    timeout: 8000,
    categories: ['news'],
  };

  async search({ query, page, pageSize, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1) return { results: [], hasMore: false };
    const max = Math.min(Math.max(pageSize, 5), 12);
    const q = `${query} sourcelang:english`;
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q)}&mode=artlist&maxrecords=${max}&format=json&sort=hybridrel&timespan=1m`;
    const data = await getJson(url, signal, this.config.timeout);
    const results: NewsResult[] = (data?.articles ?? []).map((a: Record<string, any>, i: number): NewsResult => ({
      id: `gdelt-${i}-${String(a.url).slice(-24)}`,
      title: String(a.title ?? ''),
      url: String(a.url ?? ''),
      displayUrl: String(a.domain ?? ''),
      description: [a.domain, a.sourcecountry].filter(Boolean).join(' · '),
      category: 'news',
      source: 'gdelt',
      sourceName: String(a.domain ?? 'GDELT'),
      publisher: a.domain,
      thumbnailUrl: a.socialimage || undefined,
      imageUrl: a.socialimage || undefined,
      publishedAt: parseSeen(a.seendate),
      favicon: `https://www.google.com/s2/favicons?domain=${a.domain}&sz=32`,
      relevanceScore: 0.66 - i * 0.015,
      qualityScore: 0.5,
      isLocal: false,
      isSponsored: false,
    })).filter((r: NewsResult) => r.url && r.title);
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://api.gdeltproject.org/api/v2/doc/doc?query=test&mode=artlist&maxrecords=1&format=json', undefined, 5000)) !== null;
  }
}
