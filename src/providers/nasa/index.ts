import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult, VideoResult } from '../../types/search';
import { getJson, stripHtml } from '../base/http';

export class NasaProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'nasa',
    name: 'NASA Image & Video Library',
    enabled: true,
    baseUrl: 'https://images-api.nasa.gov',
    timeout: 7000,
    categories: ['images', 'videos'],
  };

  async search({ query, category, page, pageSize, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const isVideo = category === 'videos';
    const size = Math.min(Math.max(pageSize, 4), 12);
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=${isVideo ? 'video' : 'image'}&page=${page}&page_size=${size}`;
    const data = await getJson(url, signal, this.config.timeout);
    const items: Array<Record<string, any>> = data?.collection?.items ?? [];

    const results = items.map((item, i) => {
      const d = item.data?.[0] ?? {};
      const thumb: string | undefined = item.links?.find((l: any) => l.render === 'image')?.href ?? item.links?.[0]?.href;
      if (!thumb) return null;
      const base = {
        id: `nasa-${d.nasa_id ?? `${page}-${i}`}`,
        title: String(d.title ?? 'NASA'),
        url: `https://images.nasa.gov/details/${encodeURIComponent(String(d.nasa_id ?? ''))}`,
        displayUrl: 'images.nasa.gov',
        description: stripHtml(String(d.description ?? '')).slice(0, 220),
        source: 'nasa',
        sourceName: 'NASA',
        thumbnailUrl: thumb,
        publishedAt: d.date_created ? String(d.date_created) : undefined,
        relevanceScore: 0.7 - i * 0.015,
        qualityScore: 0.7,
        isLocal: false,
        isSponsored: false,
      };
      return isVideo
        ? ({ ...base, category: 'videos', platform: 'nasa', channelName: String(d.center ?? 'NASA') } as VideoResult)
        : ({ ...base, category: 'images', imageUrl: thumb, creator: d.photographer ?? d.secondary_creator ?? undefined, license: 'Public domain (NASA)' } as ImageResult);
    }).filter(<T,>(r: T | null): r is T => r !== null);

    return { results, totalResults: data?.collection?.metadata?.total_hits ?? results.length, hasMore: !!data?.collection?.links?.some((l: any) => l.rel === 'next') };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://images-api.nasa.gov/search?q=moon&page_size=1', undefined, 4000)) !== null;
  }
}
